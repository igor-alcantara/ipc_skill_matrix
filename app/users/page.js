'use client';

import { useState, useEffect } from 'react';
import styles from './users.module.css';

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Create Mode
    const [isCreating, setIsCreating] = useState(false);
    const [newUser, setNewUser] = useState({ email: '', password: '', role: 'User' });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            // We need a Users API. It wasn't explicitly created before.
            // But we have create-admin script.
            // Let's create GET /api/users
            const res = await fetch('/api/users');
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            } else {
                setError('Failed to fetch users');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });
            if (res.ok) {
                setNewUser({ email: '', password: '', role: 'User' });
                setIsCreating(false);
                fetchUsers();
            } else {
                const json = await res.json();
                alert(json.error || 'Failed to create user');
            }
        } catch (err) {
            console.error(err);
            alert('Error creating user');
        }
    };

    if (loading) return <div className={styles.container}>Loading Users...</div>;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>User Registry</h1>
                <button onClick={() => setIsCreating(!isCreating)} className={styles.addButton}>
                    {isCreating ? 'Cancel' : 'Add New User'}
                </button>
            </div>

            {isCreating && (
                <form onSubmit={handleCreate} className={styles.form}>
                    <div className={styles.field}>
                        <label>Email</label>
                        <input
                            type="email"
                            value={newUser.email}
                            onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className={styles.field}>
                        <label>Password</label>
                        <input
                            type="password"
                            value={newUser.password}
                            onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                            required
                        />
                    </div>
                    <div className={styles.field}>
                        <label>Role</label>
                        <select
                            value={newUser.role}
                            onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                        >
                            <option value="User">User</option>
                            <option value="Admin">Admin</option>
                            <option value="Manager">Manager</option>
                        </select>
                    </div>
                    <button type="submit" className={styles.saveBtn}>Create User</button>
                </form>
            )}

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Created At</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u.USER_ID}>
                            <td>{u.EMAIL}</td>
                            <td>{u.ROLE}</td>
                            <td>{new Date(u.CREATED_AT).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
