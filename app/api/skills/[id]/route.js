import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function GET(request, { params }) {
    const { id } = await params;
    try {
        const query = `
      SELECT s.*, c.name as category_name
      FROM Skills s
      LEFT JOIN Skill_Categories c ON s.category_id = c.category_id
      WHERE s.skill_id = ?
    `;
        const skills = await execute(query, [id]);

        if (skills.length === 0) {
            return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
        }

        return NextResponse.json(skills[0]);
    } catch (error) {
        console.error('Error fetching skill:', error);
        return NextResponse.json({ error: 'Failed to fetch skill' }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    const { id } = await params;
    try {
        const body = await request.json();
        const { name, category_id, description } = body;

        const query = `
      UPDATE Skills
      SET name = ?, category_id = ?, description = ?
      WHERE skill_id = ?
    `;

        await execute(query, [name, category_id, description, id]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating skill:', error);
        return NextResponse.json({ error: 'Failed to update skill' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    const { id } = await params;
    try {
        const query = `DELETE FROM Skills WHERE skill_id = ?`;
        await execute(query, [id]);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting skill:', error);
        return NextResponse.json({ error: 'Failed to delete skill' }, { status: 500 });
    }
}
