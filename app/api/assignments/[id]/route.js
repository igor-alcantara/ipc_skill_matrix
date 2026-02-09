import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function PUT(request, { params }) {
    const { id } = await params;
    try {
        const body = await request.json();
        const { proficiency_level } = body;

        const query = `
      UPDATE Skill_Assignments
      SET proficiency_level = ?, updated_at = CURRENT_TIMESTAMP()
      WHERE assignment_id = ?
    `;

        await execute(query, [proficiency_level, id]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating assignment:', error);
        return NextResponse.json({ error: 'Failed to update assignment' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    const { id } = await params;
    try {
        const query = `DELETE FROM Skill_Assignments WHERE assignment_id = ?`;
        await execute(query, [id]);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting assignment:', error);
        return NextResponse.json({ error: 'Failed to delete assignment' }, { status: 500 });
    }
}
