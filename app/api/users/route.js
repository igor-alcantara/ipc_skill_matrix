import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import { hashPassword, verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

async function requireAdmin() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');
    if (!token) return false;

    const user = verifyToken(token.value);
    return user && user.role === 'Admin';
}

export async function GET(request) {
    if (!await requireAdmin()) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        // Return sensitive info? Only admin should see. 
        // For now return basic info. created_at might be returned by Snowflake as CREATED_AT
        const query = `SELECT user_id, email, role, created_at FROM Users ORDER BY email`;
        const users = await execute(query);
        return NextResponse.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}

export async function POST(request) {
    if (!await requireAdmin()) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const body = await request.json();
        const { email, password, role } = body;

        if (!email || !password || !role) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const hashedPassword = await hashPassword(password);

        const query = `
            INSERT INTO Users (email, password_hash, role)
            VALUES (?, ?, ?)
        `;

        await execute(query, [email, hashedPassword, role]);

        return NextResponse.json({ success: true }, { status: 201 });
    } catch (error) {
        console.error('Error creating user:', error);
        if (error.message && error.message.includes('unique constraint')) { // Adjust based on DB response
            return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }
}
