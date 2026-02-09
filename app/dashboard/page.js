import { cookies } from 'next/headers';
import Link from 'next/link';
import styles from './dashboard.module.css';
import DashboardClient from './client-dashboard';

export default async function Dashboard() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token');

    if (!token) {
        // Ideally redirect using middleware or here
        return (
            <div className={styles.container}>
                <h1>Access Denied</h1>
                <p>Please <Link href="/login">login</Link> to view this page.</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>Skills Matrix Dashboard</h1>
            </header>

            <DashboardClient />
        </div>
    );
}
