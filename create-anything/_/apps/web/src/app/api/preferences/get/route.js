import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return Response.json({ error: 'Missing required field: userId' }, { status: 400 });
    }

    const [preferences] = await sql`
      SELECT * FROM user_preferences WHERE user_id = ${userId}
    `;

    if (!preferences) {
      // Create default preferences
      const [newPrefs] = await sql`
        INSERT INTO user_preferences (user_id)
        VALUES (${userId})
        RETURNING *
      `;
      return Response.json({ preferences: newPrefs });
    }

    return Response.json({ preferences });
  } catch (error) {
    console.error('Error getting preferences:', error);
    return Response.json({ error: 'Failed to get preferences' }, { status: 500 });
  }
}
