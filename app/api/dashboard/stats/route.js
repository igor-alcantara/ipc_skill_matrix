import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(request) {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    if (!token || !verifyToken(token.value)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // 1. Counts
        const countsQuery = `
            SELECT 
                (SELECT COUNT(*) FROM Employees) as total_employees,
                (SELECT COUNT(*) FROM Skills) as total_skills,
                (SELECT COUNT(*) FROM Offices) as total_offices,
                (SELECT COUNT(*) FROM Teams) as total_teams
        `;
        const counts = await execute(countsQuery);

        // 2. Top Skills (by assignment count)
        const topSkillsQuery = `
            SELECT s.name, COUNT(sa.employee_id) as count
            FROM Skill_Assignments sa
            JOIN Skills s ON sa.skill_id = s.skill_id
            GROUP BY s.name
            ORDER BY count DESC
            LIMIT 5
        `;
        const topSkills = await execute(topSkillsQuery);

        // 3. Team Coverage (assignments per team)
        const teamCoverageQuery = `
            SELECT t.name, COUNT(sa.assignment_id) as value
            FROM Teams t
            JOIN Employees e ON t.team_id = e.team_id
            JOIN Skill_Assignments sa ON e.employee_id = sa.employee_id
            GROUP BY t.name
        `;
        const teamCoverage = await execute(teamCoverageQuery);

        return NextResponse.json({
            counts: counts[0],
            topSkills,
            teamCoverage
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
