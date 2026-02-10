import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        const { email, code, new_password } = await request.json();

        if (!email || !code || !new_password) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
        }

        // Verify Code
        const resets = await execute(
            `SELECT * FROM PASSWORD_RESETS 
             WHERE EMAIL = ? AND CODE = ? AND USED = FALSE AND EXPIRES_AT > CURRENT_TIMESTAMP()
             ORDER BY CREATED_AT DESC LIMIT 1`,
            [email, code]
        );

        if (resets.length === 0) {
            return NextResponse.json({ error: 'Invalid or expired code' }, { status: 400 });
        }

        const resetRecord = resets[0];

        // Hash new password
        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Update User Password
        await execute(
            `UPDATE Users SET PASSWORD_HASH = ? WHERE EMAIL = ?`,
            [hashedPassword, email]
        );

        // Mark code as used
        await execute(
            `UPDATE PASSWORD_RESETS SET USED = TRUE WHERE ID = ?`,
            [resetRecord.ID]
        );

        return NextResponse.json({ message: 'Password reset successfully' });

    } catch (error) {
        console.error('Reset password error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
