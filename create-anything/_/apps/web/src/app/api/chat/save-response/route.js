import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { userId, content, reportId } = await request.json();

    if (!userId || !content) {
      return Response.json(
        { error: 'Missing required fields: userId, content' },
        { status: 400 }
      );
    }

    // Save assistant response
    await sql`
      INSERT INTO chat_messages (user_id, role, content, report_id)
      VALUES (${userId}, 'assistant', ${content}, ${reportId || null})
    `;

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error saving chat response:', error);
    return Response.json({ error: 'Failed to save response' }, { status: 500 });
  }
}
