import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { reportId, rawText } = await request.json();

    if (!reportId || !rawText) {
      return Response.json(
        { error: 'Missing required fields: reportId, rawText' },
        { status: 400 }
      );
    }

    // Get report details
    const [report] = await sql`
      SELECT * FROM reports WHERE id = ${reportId}
    `;

    if (!report) {
      return Response.json({ error: 'Report not found' }, { status: 404 });
    }

    // Call AI to simplify the medical report
    const aiResponse = await fetch(`${process.env.EXPO_PUBLIC_PROXY_BASE_URL}/integrations/chat-gpt/conversationgpt4`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: `You are a medical AI assistant that simplifies complex medical reports for patients. 
            Convert medical jargon into simple, plain language that anyone can understand.
            Focus on: ${report.specialty || 'general medical reports'}.
            Provide explanations in ${report.language}.
            Format your response as JSON with: summary, keyFindings (array), criticalValues (array), and recommendations (array).`
          },
          {
            role: 'user',
            content: `Please simplify this medical report:\n\n${rawText}`
          }
        ],
        json_schema: {
          name: 'simplified_report',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              keyFindings: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    finding: { type: 'string' },
                    explanation: { type: 'string' },
                    normal: { type: 'boolean' }
                  },
                  required: ['finding', 'explanation', 'normal'],
                  additionalProperties: false
                }
              },
              criticalValues: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    value: { type: 'string' },
                    normalRange: { type: 'string' },
                    severity: { type: 'string' }
                  },
                  required: ['name', 'value', 'normalRange', 'severity'],
                  additionalProperties: false
                }
              },
              recommendations: {
                type: 'array',
                items: { type: 'string' }
              }
            },
            required: ['summary', 'keyFindings', 'criticalValues', 'recommendations'],
            additionalProperties: false
          }
        }
      })
    });

    if (!aiResponse.ok) {
      throw new Error('AI processing failed');
    }

    const aiData = await aiResponse.json();
    const simplifiedData = JSON.parse(aiData.choices[0].message.content);

    // Update report with simplified data
    const [updatedReport] = await sql`
      UPDATE reports 
      SET 
        raw_text = ${rawText},
        simplified_summary = ${simplifiedData.summary},
        key_findings = ${JSON.stringify(simplifiedData.keyFindings)},
        critical_values = ${JSON.stringify(simplifiedData.criticalValues)},
        status = 'completed'
      WHERE id = ${reportId}
      RETURNING *
    `;

    return Response.json({ 
      report: updatedReport,
      simplified: simplifiedData
    });
  } catch (error) {
    console.error('Error processing report:', error);
    
    // Update report status to error
    if (request.reportId) {
      await sql`
        UPDATE reports SET status = 'error' WHERE id = ${request.reportId}
      `;
    }
    
    return Response.json({ error: 'Failed to process report' }, { status: 500 });
  }
}
