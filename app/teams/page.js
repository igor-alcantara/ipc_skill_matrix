'use client';

import { useState, useEffect } from 'react';
import styles from '../categories/categories.module.css'; // Reuse styles

export default function TeamsPage() {
    const [teams, setTeams] = useState([]);
    const [newName, setNewName] = useState('');
    const [editing, setEditing] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTeams();
    }, []);

    const fetchTeams = async () => {
        try {
            const res = await fetch('/api/teams');
            if (res.ok) {
                const data = await res.json();
                setTeams(data);
            }
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/teams', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName }) });
            if (res.ok) { setNewName(''); fetchTeams(); }
        } catch (err) { console.error(err); }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/teams/${editing.TEAM_ID}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: editing.name }) });
            if (res.ok) { setEditing(null); fetchTeams(); }
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete team?')) return;
        try {
            const res = await fetch(`/api/teams/${id}`, { method: 'DELETE' });
            if (res.ok) fetchTeams();
            else alert('Failed to delete (may be in use)');
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className={styles.container}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1>Teams Configuration</h1>
            <form onSubmit={handleCreate} className={styles.createForm}>
                <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="New Team Name" required className={styles.input} />
                <button type="submit" className={styles.addBtn}>Add</button>
            </form>
            <ul className={styles.list}>
                {teams.map(team => (
                    <li key={team.TEAM_ID} className={styles.item}>
                        {editing?.TEAM_ID === team.TEAM_ID ? (
                            <form onSubmit={handleUpdate} className={styles.editForm}>
                                <input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} className={styles.input} />
                                <button type="submit" className={styles.saveBtn}>Save</button>
                                <button type="button" onClick={() => setEditing(null)} className={styles.cancelBtn}>Cancel</button>
                            </form>
                        ) : (
                            <>
                                <span className={styles.name}>{team.NAME}</span>
                                <div className={styles.actions}>
                                    <button onClick={() => setEditing({ ...team, name: team.NAME })} className={styles.editBtn}>Edit</button>
                                    <button onClick={() => handleDelete(team.TEAM_ID)} className={styles.deleteBtn}>Delete</button>
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}
