import { execute } from '@/lib/db';
import styles from './employees.module.css';
import Link from 'next/link';
import { cookies } from 'next/headers';
import EmployeesToolbar from './employees-toolbar';

async function getEmployees(searchParams) {
    let query = `
    SELECT e.*, t.name as team_name, o.name as office_name, m.first_name || ' ' || m.last_name as manager_name
    FROM Employees e
    LEFT JOIN Teams t ON e.team_id = t.team_id
    LEFT JOIN Offices o ON e.office_id = o.office_id
    LEFT JOIN Employees m ON e.manager_id = m.employee_id
  `;

    const params = [];
    const conditions = [];

    // Filters
    if (searchParams?.team) {
        conditions.push(`e.team_id = ?`);
        params.push(searchParams.team);
    }

    if (searchParams?.office) {
        conditions.push(`e.office_id = ?`);
        params.push(searchParams.office);
    }

    // Search
    if (searchParams?.search) {
        conditions.push(`(e.first_name ILIKE ? OR e.last_name ILIKE ? OR e.title ILIKE ?)`);
        const term = `%${searchParams.search}%`;
        params.push(term);
        params.push(term);
        params.push(term);
    }

    if (conditions.length > 0) {
        query += ` WHERE ${conditions.join(' AND ')}`;
    }

    // Sort
    const sortMap = {
        'last_name_asc': 'e.last_name ASC, e.first_name ASC',
        'last_name_desc': 'e.last_name DESC, e.first_name DESC',
        'first_name_asc': 'e.first_name ASC, e.last_name ASC',
        'first_name_desc': 'e.first_name DESC, e.last_name DESC',
        'title_asc': 'e.title ASC, e.last_name ASC',
        'title_desc': 'e.title DESC, e.last_name ASC',
    };

    const sortClause = sortMap[searchParams?.sort] || 'e.last_name ASC, e.first_name ASC';
    query += ` ORDER BY ${sortClause}`;

    try {
        return await execute(query, params);
    } catch (error) {
        console.error('Failed to fetch employees:', error);
        return [];
    }
}

async function getTeams() {
    try {
        return await execute('SELECT * FROM Teams ORDER BY name');
    } catch (error) {
        return [];
    }
}

async function getOffices() {
    try {
        return await execute('SELECT * FROM Offices ORDER BY name');
    } catch (error) {
        return [];
    }
}

export default async function EmployeesPage({ searchParams }) {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    if (!token) {
        return <div className={styles.container}>Please login.</div>;
    }

    const resolvedSearchParams = await searchParams;
    const employees = await getEmployees(resolvedSearchParams);
    const teams = await getTeams();
    const offices = await getOffices();

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>Employees</h1>
                <Link href="/employees/new" className={styles.addButton}>Add Employee</Link>
            </header>

            <EmployeesToolbar teams={teams} offices={offices} />

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Title</th>
                        <th>Team</th>
                        <th>Office</th>
                        <th>Manager</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map((emp) => (
                        <tr key={emp.EMPLOYEE_ID}>
                            <td>{emp.FIRST_NAME} {emp.LAST_NAME}</td>
                            <td>{emp.EMAIL}</td>
                            <td>{emp.TITLE}</td>
                            <td>{emp.TEAM_NAME || '-'}</td>
                            <td>{emp.OFFICE_NAME || '-'}</td>
                            <td>{emp.MANAGER_NAME || '-'}</td>
                            <td>
                                <Link href={`/employees/${emp.EMPLOYEE_ID}`} className={styles.actionLink}>View</Link>
                            </td>
                        </tr>
                    ))}
                    {employees.length === 0 && (
                        <tr>
                            <td colSpan="7" style={{ textAlign: 'center' }}>No employees found.</td>
                        </tr>
                    )}
                </tbody>
            </table>

            <div className={styles.footer}>
                <Link href="/dashboard">Back to Dashboard</Link>
            </div>
        </div>
    );
}
