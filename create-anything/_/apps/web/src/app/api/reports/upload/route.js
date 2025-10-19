import { upload } from '@/app/api/utils/upload';
import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { fileUrl, userId, title, reportType, specialty, language = 'en' } = await request.json();

    if (!fileUrl || !userId || !title || !reportType) {
      return Response.json(
        { error: 'Missing required fields: fileUrl, userId, title, reportType' },
        { status: 400 }
      );
    }

    // Upload the file
    const { url, error: uploadError } = await upload({ url: fileUrl });
    
    if (uploadError) {
      return Response.json({ error: uploadError }, { status: 500 });
    }

    // Create report record
    const [report] = await sql`
      INSERT INTO reports (user_id, title, report_type, specialty, file_url, language, status)
      VALUES (${userId}, ${title}, ${reportType}, ${specialty || null}, ${url}, ${language}, 'processing')
      RETURNING *
    `;

    // Return the created report
    return Response.json({ report });
  } catch (error) {
    console.error('Error uploading report:', error);
    return Response.json({ error: 'Failed to upload report' }, { status: 500 });
  }
}
