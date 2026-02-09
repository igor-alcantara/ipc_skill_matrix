import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
// Wait, in Next.js app directory imports can use alias `@/lib/db` if configured.
// I accepted default alias `@/*` -> `./*`. So it should work.
// Let's use relative path just in case: lib is at root. app/api/auth/login is 4 levels deep from root?
// app/api/auth/login/route.js -> ../../../../lib/db 
// Let's check: root/app/api/auth/login/route.js. So yes, 4 levels up to root.
// Or use @/lib/db.
import { comparePassword, generateToken } from '@/lib/auth';
import { serialize } from 'cookie';

export async function POST(request) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        // Query user from DB and join with Employees to get details
        const query = `
            SELECT u.*, e.first_name, e.last_name, e.title 
            FROM Users u
            LEFT JOIN Employees e ON u.email = e.email
            WHERE u.email = ? 
            LIMIT 1
        `;
        const users = await execute(query, [email]);

        if (!users || users.length === 0) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const user = users[0];

        // Verify password
        const isValid = await comparePassword(password, user.PASSWORD_HASH);

        if (!isValid) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        // Generate token
        const token = generateToken(user);

        // Set cookie
        const cookie = serialize('auth_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 8, // 8 hours
            path: '/',
            sameSite: 'strict'
        });

        const userData = {
            email: user.EMAIL,
            role: user.ROLE,
            name: user.FIRST_NAME ? `${user.FIRST_NAME} ${user.LAST_NAME}` : user.EMAIL,
            title: user.TITLE || 'User'
        };

        const response = NextResponse.json({ success: true, user: userData });
        response.headers.set('Set-Cookie', cookie);

        return response;

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
