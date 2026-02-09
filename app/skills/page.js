import { execute } from '@/lib/db';
import styles from './skills.module.css';
import { cookies } from 'next/headers';
import SkillsManager from './skills-manager';

async function getAllSkills() {
    const query = `
    SELECT s.*, c.name as category_name
    FROM Skills s
    LEFT JOIN Skill_Categories c ON s.category_id = c.category_id
    ORDER BY s.name
  `;
    try {
        return await execute(query);
    } catch (error) {
        console.error('Failed to fetch skills:', error);
        return [];
    }
}

async function getCategories() {
    try {
        const result = await execute('SELECT DISTINCT name FROM Skill_Categories ORDER BY name');
        return result.map(r => r.NAME);
    } catch (e) {
        return [];
    }
}

export default async function SkillsPage() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    if (!token) {
        return <div className={styles.container}>Please login.</div>;
    }

    const skills = await getAllSkills();
    const categories = await getCategories();

    return <SkillsManager initialSkills={skills} categories={categories} />;
}
