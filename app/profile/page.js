import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { execute } from '@/lib/db';
import styles from './profile.module.css';

async function getUserProfile(email) {
    // Fetch full employee details + User role
    const query = `
        SELECT e.*, u.role, t.name as team_name, o.name as office_name, m.first_name as manager_first, m.last_name as manager_last
        FROM Users u
        LEFT JOIN Employees e ON u.email = e.email
        LEFT JOIN Teams t ON e.team_id = t.team_id
        LEFT JOIN Offices o ON e.office_id = o.office_id
        LEFT JOIN Employees m ON e.manager_id = m.employee_id
        WHERE u.email = ?
    `;
    const rows = await execute(query, [email]);
    return rows[0];
}

export default async function ProfilePage() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    if (!token) {
        return <div className={styles.container}>Please login.</div>;
    }

    const decoded = verifyToken(token.value);
    if (!decoded) {
        return <div className={styles.container}>Invalid session.</div>;
    }

    const profile = await getUserProfile(decoded.email);

    if (!profile) {
        return (
            <div className={styles.container}>
                <h1>User Profile</h1>
                <p>User record found in token but not in database? This shouldn't happen.</p>
                <pre>{JSON.stringify(decoded, null, 2)}</pre>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.headerRow}>
                <h1 className={styles.title}>My Profile</h1>
                {profile.EMPLOYEE_ID && (
                    <a href={`/employees/${profile.EMPLOYEE_ID}`} className={styles.editBtn}>
                        Edit Profile
                    </a>
                )}
            </div>

            <div className={styles.card}>
                <div className={styles.header}>
                    <div className={styles.avatar}>
                        {profile.FIRST_NAME ? profile.FIRST_NAME[0] : profile.EMAIL[0]}
                    </div>
                    <div className={styles.identity}>
                        <h2>{profile.FIRST_NAME} {profile.LAST_NAME}</h2>
                        <span className={styles.rollBadge}>{profile.TITLE || 'No Title'}</span>
                    </div>
                </div>

                <div className={styles.grid}>
                    <div className={styles.section}>
                        <h3>Contact Information</h3>
                        <div className={styles.field}>
                            <label>Email</label>
                            <div>{profile.EMAIL}</div>
                        </div>
                        <div className={styles.field}>
                            <label>Office</label>
                            <div>{profile.OFFICE_NAME || '-'}</div>
                        </div>
                    </div>

                    <div className={styles.section}>
                        <h3>Organizational</h3>
                        <div className={styles.field}>
                            <label>Team</label>
                            <div>{profile.TEAM_NAME || '-'}</div>
                        </div>
                        <div className={styles.field}>
                            <label>Manager</label>
                            <div>{profile.MANAGER_FIRST ? `${profile.MANAGER_FIRST} ${profile.MANAGER_LAST}` : '-'}</div>
                        </div>
                        <div className={styles.field}>
                            <label>System Role</label>
                            <div>{profile.ROLE}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
