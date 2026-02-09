import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

async function requireAdmin() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');
    if (!token) return false;
    const user = verifyToken(token.value);
    return user && user.role === 'Admin';
}

export async function PUT(request, { params }) {
    if (!await requireAdmin()) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;
    try {
        const { name } = await request.json();
        if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

        const query = `UPDATE Offices SET name = ? WHERE office_id = ?`;
        await execute(query, [name, id]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating office:', error);
        return NextResponse.json({ error: 'Failed to update office' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    if (!await requireAdmin()) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;
    try {
        const query = `DELETE FROM Offices WHERE office_id = ?`;
        await execute(query, [id]);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting office:', error);
        return NextResponse.json({ error: 'Failed to delete office' }, { status: 500 });
    }
}
