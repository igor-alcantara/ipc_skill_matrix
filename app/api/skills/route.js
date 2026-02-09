import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function GET(request) {
    try {
        const query = `
      SELECT s.*, c.name as category_name 
      FROM Skills s
      LEFT JOIN Skill_Categories c ON s.category_id = c.category_id
      ORDER BY s.name
    `;
        const skills = await execute(query);
        return NextResponse.json(skills);
    } catch (error) {
        console.error('Error fetching skills:', error);
        return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { name, category_id, description } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const query = `
      INSERT INTO Skills (name, category_id, description)
      VALUES (?, ?, ?)
    `;

        await execute(query, [name, category_id, description]);
        const newSkill = await execute(`SELECT * FROM Skills WHERE name = ?`, [name]);

        return NextResponse.json(newSkill[0], { status: 201 });
    } catch (error) {
        console.error('Error creating skill:', error);
        return NextResponse.json({ error: 'Failed to create skill' }, { status: 500 });
    }
}
