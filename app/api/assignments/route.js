import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employee_id');

    try {
        let query = `
      SELECT sa.*, s.name as skill_name, c.name as category_name, e.first_name, e.last_name
      FROM Skill_Assignments sa
      JOIN Skills s ON sa.skill_id = s.skill_id
      LEFT JOIN Skill_Categories c ON s.category_id = c.category_id
      JOIN Employees e ON sa.employee_id = e.employee_id
    `;

        const params = [];
        if (employeeId) {
            query += ` WHERE sa.employee_id = ?`;
            params.push(employeeId);
        }

        query += ` ORDER BY s.name`;

        const assignments = await execute(query, params);
        return NextResponse.json(assignments);
    } catch (error) {
        console.error('Error fetching assignments:', error);
        return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { employee_id, skill_id, proficiency_level } = body;

        if (!employee_id || !skill_id || !proficiency_level) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Check if exists
        const checkQuery = `SELECT * FROM Skill_Assignments WHERE employee_id = ? AND skill_id = ?`;
        const existing = await execute(checkQuery, [employee_id, skill_id]);

        if (existing.length > 0) {
            // Update
            const updateQuery = `
                UPDATE Skill_Assignments 
                SET proficiency_level = ?, updated_at = CURRENT_TIMESTAMP()
                WHERE employee_id = ? AND skill_id = ?
            `;
            await execute(updateQuery, [proficiency_level, employee_id, skill_id]);
            return NextResponse.json({ success: true, message: 'Updated' });
        } else {
            // Insert
            const insertQuery = `
                INSERT INTO Skill_Assignments (employee_id, skill_id, proficiency_level)
                VALUES (?, ?, ?)
            `;
            await execute(insertQuery, [employee_id, skill_id, proficiency_level]);
            return NextResponse.json({ success: true, message: 'Created' }, { status: 201 });
        }

    } catch (error) {
        console.error('Error in assignment operation:', error);
        return NextResponse.json({ error: 'Failed to process assignment' }, { status: 500 });
    }
}
