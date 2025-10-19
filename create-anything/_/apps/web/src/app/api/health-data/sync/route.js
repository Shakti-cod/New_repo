import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { userId, healthData } = await request.json();

    if (!userId || !healthData || !Array.isArray(healthData)) {
      return Response.json(
        { error: 'Missing required fields: userId, healthData (array)' },
        { status: 400 }
      );
    }

    // Insert health data in batch
    for (const data of healthData) {
      await sql`
        INSERT INTO health_data (user_id, data_type, value, unit, source, recorded_at)
        VALUES (
          ${userId}, 
          ${data.type}, 
          ${data.value}, 
          ${data.unit || null}, 
          ${data.source || 'manual'}, 
          ${data.recordedAt || new Date().toISOString()}
        )
      `;
    }

    return Response.json({ 
      success: true,
      synced: healthData.length 
    });
  } catch (error) {
    console.error('Error syncing health data:', error);
    return Response.json({ error: 'Failed to sync health data' }, { status: 500 });
  }
}
