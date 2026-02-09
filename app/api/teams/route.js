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

export async function GET(request) {
    try {
        const query = `
      SELECT t.*, o.name as office_name 
      FROM Teams t
      LEFT JOIN Offices o ON t.office_id = o.office_id
      ORDER BY t.name
    `;
        const teams = await execute(query);
        return NextResponse.json(teams);
    } catch (error) {
        console.error('Error fetching teams:', error);
        return NextResponse.json({ error: 'Failed to fetch teams' }, { status: 500 });
    }
}

export async function POST(request) {
    if (!await requireAdmin()) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const body = await request.json();
        const { name, office_id } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const query = `
      INSERT INTO Teams (name, office_id)
      VALUES (?, ?)
    `;

        await execute(query, [name, office_id || null]);
        const newTeam = await execute(`SELECT * FROM Teams WHERE name = ?`, [name]);

        return NextResponse.json(newTeam[0], { status: 201 });
    } catch (error) {
        console.error('Error creating team:', error);
        return NextResponse.json({ error: 'Failed to create team' }, { status: 500 });
    }
}
