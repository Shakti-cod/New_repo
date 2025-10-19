import sql from '@/app/api/utils/sql';

export async function POST(request) {
  try {
    const { userId, language, wearableConnected, wearableType, notificationEnabled } = await request.json();

    if (!userId) {
      return Response.json({ error: 'Missing required field: userId' }, { status: 400 });
    }

    // Build dynamic update
    const updates = [];
    const values = [userId];
    let paramIndex = 2;

    if (language !== undefined) {
      updates.push(`language = $${paramIndex}`);
      values.push(language);
      paramIndex++;
    }

    if (wearableConnected !== undefined) {
      updates.push(`wearable_connected = $${paramIndex}`);
      values.push(wearableConnected);
      paramIndex++;
    }

    if (wearableType !== undefined) {
      updates.push(`wearable_type = $${paramIndex}`);
      values.push(wearableType);
      paramIndex++;
    }

    if (notificationEnabled !== undefined) {
      updates.push(`notification_enabled = $${paramIndex}`);
      values.push(notificationEnabled);
      paramIndex++;
    }

    updates.push(`updated_at = NOW()`);

    if (updates.length === 1) {
      return Response.json({ error: 'No fields to update' }, { status: 400 });
    }

    const query = `
      UPDATE user_preferences 
      SET ${updates.join(', ')}
      WHERE user_id = $1
      RETURNING *
    `;

    const [preferences] = await sql(query, values);

    if (!preferences) {
      return Response.json({ error: 'Preferences not found' }, { status: 404 });
    }

    return Response.json({ preferences });
  } catch (error) {
    console.error('Error updating preferences:', error);
    return Response.json({ error: 'Failed to update preferences' }, { status: 500 });
  }
}
