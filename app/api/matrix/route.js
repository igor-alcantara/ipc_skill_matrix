import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function GET(request) {
    try {
        // 1. Fetch all skills (Columns)
        const skillsQuery = `
            SELECT s.skill_id, s.name, s.description, c.name as category_name, c.category_id
            FROM Skills s
            LEFT JOIN Skill_Categories c ON s.category_id = c.category_id
            ORDER BY c.name, s.name
        `;
        const skills = await execute(skillsQuery);

        // 2. Fetch all employees (Rows)
        const employeesQuery = `
            SELECT e.employee_id, e.first_name, e.last_name, e.title, e.email, e.team_id, t.name as team_name, e.office_id, o.name as office_name
            FROM Employees e
            LEFT JOIN Teams t ON e.team_id = t.team_id
            LEFT JOIN Offices o ON e.office_id = o.office_id
            ORDER BY e.last_name, e.first_name
        `;
        const employees = await execute(employeesQuery);

        // 3. Fetch all assignments
        const assignmentsQuery = `
            SELECT sa.employee_id, sa.skill_id, sa.proficiency_level
            FROM Skill_Assignments sa
        `;
        const assignments = await execute(assignmentsQuery);

        // 4. Transform data for easier consumption
        // Map assignments by employee_id -> skill_id -> proficiency
        const assignmentsMap = {};
        assignments.forEach(a => {
            if (!assignmentsMap[a.EMPLOYEE_ID]) {
                assignmentsMap[a.EMPLOYEE_ID] = {};
            }
            assignmentsMap[a.EMPLOYEE_ID][a.SKILL_ID] = a.PROFICIENCY_LEVEL;
        });

        // 5. Structure response
        return NextResponse.json({
            skills: skills,
            employees: employees,
            assignments: assignmentsMap
        });

    } catch (error) {
        console.error('Error fetching matrix data:', error);
        return NextResponse.json({ error: 'Failed to fetch matrix data' }, { status: 500 });
    }
}
