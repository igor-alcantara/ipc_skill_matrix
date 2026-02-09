'use client';

import { useState, useEffect } from 'react';
import styles from './categories.module.css';

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [newName, setNewName] = useState('');
    const [editing, setEditing] = useState(null); // { id, name }
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/categories');
            if (res.ok) {
                const data = await res.json();
                setCategories(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName })
            });
            if (res.ok) {
                setNewName('');
                fetchCategories();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/categories/${editing.CATEGORY_ID}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: editing.name })
            }); // Note: editing.name uses lowercase key in state, but ID uses DB key
            if (res.ok) {
                setEditing(null);
                fetchCategories();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure? This might fail if skills are assigned to this category.')) return;
        try {
            const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchCategories();
            } else {
                alert('Failed to delete category (it might be in use)');
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className={styles.container}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1>Skill Categories</h1>

            <form onSubmit={handleCreate} className={styles.createForm}>
                <input
                    type="text"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="New Category Name"
                    required
                    className={styles.input}
                />
                <button type="submit" className={styles.addBtn}>Add</button>
            </form>

            <ul className={styles.list}>
                {categories.map(cat => (
                    <li key={cat.CATEGORY_ID} className={styles.item}>
                        {editing?.CATEGORY_ID === cat.CATEGORY_ID ? (
                            <form onSubmit={handleUpdate} className={styles.editForm}>
                                <input
                                    value={editing.name}
                                    onChange={e => setEditing({ ...editing, name: e.target.value })}
                                    className={styles.input}
                                />
                                <button type="submit" className={styles.saveBtn}>Save</button>
                                <button type="button" onClick={() => setEditing(null)} className={styles.cancelBtn}>Cancel</button>
                            </form>
                        ) : (
                            <>
                                <span className={styles.name}>{cat.NAME}</span>
                                <div className={styles.actions}>
                                    <button onClick={() => setEditing({ ...cat, name: cat.NAME })} className={styles.editBtn}>Edit</button>
                                    <button onClick={() => handleDelete(cat.CATEGORY_ID)} className={styles.deleteBtn}>Delete</button>
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}
