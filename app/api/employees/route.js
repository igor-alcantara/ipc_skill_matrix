import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function GET(request) {
    try {
        const query = `
      SELECT e.*, t.name as team_name, o.name as office_name, m.first_name || ' ' || m.last_name as manager_name
      FROM Employees e
      LEFT JOIN Teams t ON e.team_id = t.team_id
      LEFT JOIN Offices o ON e.office_id = o.office_id
      LEFT JOIN Employees m ON e.manager_id = m.employee_id
      ORDER BY e.last_name, e.first_name
    `;
        const employees = await execute(query);
        return NextResponse.json(employees);
    } catch (error) {
        console.error('Error fetching employees:', error);
        return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { first_name, last_name, email, title, team_id, office_id, manager_id } = body;

        if (!first_name || !last_name || !email) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const query = `
      INSERT INTO Employees (first_name, last_name, email, title, team_id, office_id, manager_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

        // Note: Snowflake execute usually doesn't return inserted ID easily unless using RETURNING clause if supported or separate query.
        // Let's assume standard INSERT.
        // To return the new employee we might need to query it back or use RETURNING.
        // Does Snowflake support RETURNING? Yes, usually. "RETURNING employee_id"

        // Let's try to use RETURNING or just fetch by email (unique).
        // For now fetch by email.

        // Default optional fields to null/empty
        const safeTitle = title || '';
        const safeTeam = team_id || null;
        const safeOffice = office_id || null;
        const safeManager = manager_id || null;

        await execute(query, [first_name, last_name, email, safeTitle, safeTeam, safeOffice, safeManager]);

        // Fetch the new employee
        const newEmployee = await execute(`SELECT * FROM Employees WHERE email = ?`, [email]);

        return NextResponse.json(newEmployee[0], { status: 201 });

    } catch (error) {
        console.error('Error creating employee:', error);
        return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 });
    }
}
