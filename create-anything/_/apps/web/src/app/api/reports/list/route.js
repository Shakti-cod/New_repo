import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { userId, specialty, status, limit = 50 } = await request.json();

    if (!userId) {
      return Response.json({ error: 'Missing required field: userId' }, { status: 400 });
    }

    let query = 'SELECT * FROM reports WHERE user_id = $1';
    const params = [userId];
    let paramIndex = 2;

    if (specialty) {
      query += ` AND specialty = $${paramIndex}`;
      params.push(specialty);
      paramIndex++;
    }

    if (status) {
      query += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    query += ` ORDER BY upload_date DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const reports = await sql(query, params);

    return Response.json({ reports });
  } catch (error) {
    console.error('Error listing reports:', error);
    return Response.json({ error: 'Failed to list reports' }, { status: 500 });
  }
}
