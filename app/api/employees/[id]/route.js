import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function GET(request, { params }) {
    const { id } = await params;
    try {
        const query = `
      SELECT e.*, t.name as team_name, o.name as office_name, m.first_name || ' ' || m.last_name as manager_name
      FROM Employees e
      LEFT JOIN Teams t ON e.team_id = t.team_id
      LEFT JOIN Offices o ON e.office_id = o.office_id
      LEFT JOIN Employees m ON e.manager_id = m.employee_id
      WHERE e.employee_id = ?
    `;
        const employees = await execute(query, [id]);

        if (employees.length === 0) {
            return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
        }

        return NextResponse.json(employees[0]);
    } catch (error) {
        console.error('Error fetching employee:', error);
        return NextResponse.json({ error: 'Failed to fetch employee' }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    const { id } = await params;
    try {
        const body = await request.json();
        const { first_name, last_name, email, title, team_id, office_id, manager_id } = body;

        const query = `
      UPDATE Employees
      SET first_name = ?, last_name = ?, email = ?, title = ?, team_id = ?, office_id = ?, manager_id = ?
      WHERE employee_id = ?
    `;

        // Default optional fields to null/empty
        const safeTitle = title || '';
        const safeTeam = team_id || null;
        const safeOffice = office_id || null;
        const safeManager = manager_id || null;

        await execute(query, [first_name, last_name, email, safeTitle, safeTeam, safeOffice, safeManager, id]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating employee:', error);
        return NextResponse.json({ error: 'Failed to update employee' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    const { id } = await params;
    try {
        const query = `DELETE FROM Employees WHERE employee_id = ?`;
        await execute(query, [id]);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting employee:', error);
        return NextResponse.json({ error: 'Failed to delete employee' }, { status: 500 });
    }
}
