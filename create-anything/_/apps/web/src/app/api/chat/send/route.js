import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { userId, message, reportId } = await request.json();

    if (!userId || !message) {
      return Response.json(
        { error: 'Missing required fields: userId, message' },
        { status: 400 }
      );
    }

    // Save user message
    await sql`
      INSERT INTO chat_messages (user_id, role, content, report_id)
      VALUES (${userId}, 'user', ${message}, ${reportId || null})
    `;

    // Get user's health context
    const reports = await sql`
      SELECT id, title, specialty, simplified_summary, key_findings, critical_values
      FROM reports 
      WHERE user_id = ${userId} AND status = 'completed'
      ORDER BY upload_date DESC
      LIMIT 10
    `;

    const healthData = await sql`
      SELECT data_type, value, unit, recorded_at
      FROM health_data
      WHERE user_id = ${userId}
      ORDER BY recorded_at DESC
      LIMIT 50
    `;

    // Get recent chat history
    const chatHistory = await sql`
      SELECT role, content
      FROM chat_messages
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 20
    `;

    // Build context for AI
    const context = {
      reports: reports.map(r => ({
        title: r.title,
        specialty: r.specialty,
        summary: r.simplified_summary,
        findings: r.key_findings
      })),
      healthData: healthData.map(h => ({
        type: h.data_type,
        value: h.value,
        unit: h.unit,
        date: h.recorded_at
      }))
    };

    const systemPrompt = `You are a compassionate AI health companion. You have access to the user's complete health history including:
    
Medical Reports: ${JSON.stringify(context.reports, null, 2)}

Recent Health Data: ${JSON.stringify(context.healthData, null, 2)}

Your role:
- Answer health questions in simple, compassionate language
- Reference specific reports and data when relevant
- Always remind users to consult healthcare professionals for medical decisions
- Be encouraging and supportive
- Explain medical terms in plain language
- If you don't know something, be honest about it`;

    // Prepare messages for AI
    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatHistory.reverse().map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message }
    ];

    // Return streaming response configuration
    return Response.json({
      messages,
      userId,
      reportId: reportId || null
    });

  } catch (error) {
    console.error('Error sending chat message:', error);
    return Response.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
