'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import styles from './layout-client.module.css';

export default function LayoutClient({ children, user }) {
    const pathname = usePathname();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);

    // If on login page, render children only
    if (pathname === '/login') {
        return children;
    }

    const handleLogout = async () => {
        // Implement logout logic (clear cookie)
        // For now just redirect to login which should handle it or we need an API
        // Better to have an API route to clear cookie.
        document.cookie = 'auth_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        router.push('/login');
        router.refresh();
    };

    const navItems = [
        { name: 'Dashboard', href: '/dashboard', icon: '📊' },
        { name: 'Skills Matrix', href: '/matrix', icon: '▦' },
        { name: 'Employees', href: '/employees', icon: '👥' },
        { name: 'Skills Library', href: '/skills', icon: '📚' },
        { name: 'Categories', href: '/categories', icon: '🏷️' },
        { name: 'Teams', href: '/teams', icon: '🛡️' },
        { name: 'Offices', href: '/offices', icon: '🏢' },
        { name: 'User Registry', href: '/users', icon: '🔐' },
        { name: 'Profile', href: '/profile', icon: '👤' },
    ];

    return (
        <div className={styles.layout}>
            <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
                <div className={styles.logoArea}>
                    <div className={styles.logoContainer}>
                        <Image src="/logo.png" alt="Logo" width={40} height={40} className={styles.logo} />
                        {!collapsed && <span className={styles.brandName}>IPC Global <br /><small>Skills Matrix</small></span>}
                    </div>
                </div>

                <nav className={styles.nav}>
                    {navItems.filter(item => {
                        const adminOnly = ['/users', '/categories', '/teams', '/offices'];
                        if (adminOnly.includes(item.href) && user?.role !== 'Admin') return false;
                        return true;
                    }).map((item) => {
                        const isActive = pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                            >
                                <span className={styles.icon}>{item.icon}</span>
                                {!collapsed && <span className={styles.label}>{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className={styles.userArea}>
                    {!collapsed && (
                        <div className={styles.userInfo}>
                            <div className={styles.userName}>{user?.name || 'User'}</div>
                            <div className={styles.userRole}>{user?.title || user?.role || 'Member'}</div>
                        </div>
                    )}
                    <button onClick={handleLogout} className={styles.logoutBtn} title="Sign Out">
                        <span className={styles.icon}>↪</span>
                        {!collapsed && <span>Sign Out</span>}
                    </button>
                </div>
            </aside>

            <main className={styles.main}>
                {children}
            </main>
        </div>
    );
}
