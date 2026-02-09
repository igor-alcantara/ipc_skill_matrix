'use client';

import { useState, useEffect } from 'react';
import styles from '../categories/categories.module.css'; // Reuse styles

export default function OfficesPage() {
    const [offices, setOffices] = useState([]);
    const [newName, setNewName] = useState('');
    const [newLocation, setNewLocation] = useState('');
    const [editing, setEditing] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOffices();
    }, []);

    const fetchOffices = async () => {
        try {
            const res = await fetch('/api/offices');
            if (res.ok) {
                const data = await res.json();
                setOffices(data);
            }
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/offices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName, location: newLocation })
            });
            if (res.ok) { setNewName(''); setNewLocation(''); fetchOffices(); }
        } catch (err) { console.error(err); }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/offices/${editing.OFFICE_ID}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: editing.name }) });
            if (res.ok) { setEditing(null); fetchOffices(); }
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete office?')) return;
        try {
            const res = await fetch(`/api/offices/${id}`, { method: 'DELETE' });
            if (res.ok) fetchOffices();
            else alert('Failed to delete (may be in use)');
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className={styles.container}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1>Offices Configuration</h1>
            <form onSubmit={handleCreate} className={styles.createForm}>
                <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="New Office Name" required className={styles.input} />
                <input value={newLocation} onChange={e => setNewLocation(e.target.value)} placeholder="Location (Optional)" className={styles.input} />
                <button type="submit" className={styles.addBtn}>Add</button>
            </form>
            <ul className={styles.list}>
                {offices.map(office => (
                    <li key={office.OFFICE_ID} className={styles.item}>
                        {editing?.OFFICE_ID === office.OFFICE_ID ? (
                            <form onSubmit={handleUpdate} className={styles.editForm}>
                                <input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} className={styles.input} />
                                <button type="submit" className={styles.saveBtn}>Save</button>
                                <button type="button" onClick={() => setEditing(null)} className={styles.cancelBtn}>Cancel</button>
                            </form>
                        ) : (
                            <>
                                <span className={styles.name}>{office.NAME}</span>
                                <div className={styles.actions}>
                                    <button onClick={() => setEditing({ ...office, name: office.NAME })} className={styles.editBtn}>Edit</button>
                                    <button onClick={() => handleDelete(office.OFFICE_ID)} className={styles.deleteBtn}>Delete</button>
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}
