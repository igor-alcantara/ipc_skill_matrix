import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import crypto from 'crypto';

export async function POST(request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // Check if user exists
        const user = await execute('SELECT * FROM Employees WHERE email = ?', [email]);
        if (user.length === 0) {
            // Rate limiting / Security: Don't reveal user existence
            return NextResponse.json({ message: 'If that email exists, a code has been sent.' });
        }

        // Generate 6-digit code
        const code = crypto.randomInt(100000, 999999).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

        // Save to DB
        // Format date for Snowflake TIMESTAMP_NTZ
        // Or let's just pass JS Date object if driver supports it, or ISO string.
        // Snowflake driver usually handles JS Date objects.

        await execute(
            `INSERT INTO PASSWORD_RESETS (EMAIL, CODE, EXPIRES_AT) VALUES (?, ?, ?)`,
            [email, code, expiresAt]
        );

        // Send Email
        await sendEmail(
            email,
            'Your Password Reset Code',
            `Your password reset code is: ${code}. It expires in 15 minutes.`,
            `<p>Your password reset code is: <strong>${code}</strong></p><p>It expires in 15 minutes.</p>`
        );

        return NextResponse.json({ message: 'If that email exists, a code has been sent.' });
    } catch (error) {
        console.error('Forgot password error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
