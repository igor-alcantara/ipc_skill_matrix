import { execute } from '@/lib/db';
import styles from './employee-detail.module.css';
import Link from 'next/link';
import SkillsManager from './skills-manager';

async function getEmployee(id) {
    const query = `
    SELECT e.*, t.name as team_name, o.name as office_name
    FROM Employees e
    LEFT JOIN Teams t ON e.team_id = t.team_id
    LEFT JOIN Offices o ON e.office_id = o.office_id
    WHERE e.employee_id = ?
  `;
    const rows = await execute(query, [id]);
    return rows[0];
}

async function getAssignments(employeeId) {
    const query = `
    SELECT sa.*, s.name as skill_name, s.description
    FROM Skill_Assignments sa
    JOIN Skills s ON sa.skill_id = s.skill_id
    WHERE sa.employee_id = ?
    ORDER BY s.name
  `;
    return await execute(query, [employeeId]);
}

async function getAllSkills() {
    return await execute('SELECT * FROM Skills ORDER BY name');
}

export default async function EmployeeDetailPage({ params }) {
    const { id } = await params;
    const employee = await getEmployee(id);
    const assignments = await getAssignments(id);
    const allSkills = await getAllSkills();

    if (!employee) {
        return <div className={styles.container}>Employee not found</div>;
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.titleGroup}>
                    <h1>{employee.FIRST_NAME} {employee.LAST_NAME}</h1>
                    <Link href={`/employees/${id}/edit`} className={styles.editLink}>Edit</Link>
                </div>
                <Link href="/employees" className={styles.backLink}>Back to List</Link>
            </header>

            <div className={styles.details}>
                <div className={styles.infoCard}>
                    <h3>Details</h3>
                    <p><strong>Email:</strong> {employee.EMAIL}</p>
                    <p><strong>Title:</strong> {employee.TITLE}</p>
                    <p><strong>Team:</strong> {employee.TEAM_NAME || '-'}</p>
                    <p><strong>Office:</strong> {employee.OFFICE_NAME || '-'}</p>
                </div>

                <div className={styles.skillsCard}>
                    <h3>Skills</h3>
                    <SkillsManager
                        employeeId={employee.EMPLOYEE_ID}
                        initialAssignments={assignments}
                        allSkills={allSkills}
                    />
                </div>
            </div>
        </div>
    );
}
