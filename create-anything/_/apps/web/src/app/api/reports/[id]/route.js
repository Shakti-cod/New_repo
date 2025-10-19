import sql from '@/app/api/utils/sql';

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const [report] = await sql`
      SELECT * FROM reports WHERE id = ${id}
    `;

    if (!report) {
      return Response.json({ error: 'Report not found' }, { status: 404 });
    }

    return Response.json({ report });
  } catch (error) {
    console.error('Error getting report:', error);
    return Response.json({ error: 'Failed to get report' }, { status: 500 });
  }
}
