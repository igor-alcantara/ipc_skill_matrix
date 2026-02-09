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
        const query = `SELECT * FROM Offices ORDER BY name`;
        const offices = await execute(query);
        return NextResponse.json(offices);
    } catch (error) {
        console.error('Error fetching offices:', error);
        return NextResponse.json({ error: 'Failed to fetch offices' }, { status: 500 });
    }
}

export async function POST(request) {
    if (!await requireAdmin()) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const body = await request.json();
        const { name, location } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const query = `
      INSERT INTO Offices (name, location)
      VALUES (?, ?)
    `;

        await execute(query, [name, location || '']);
        const newOffice = await execute(`SELECT * FROM Offices WHERE name = ?`, [name]);

        return NextResponse.json(newOffice[0], { status: 201 });
    } catch (error) {
        console.error('Error creating office:', error);
        return NextResponse.json({ error: 'Failed to create office' }, { status: 500 });
    }
}
