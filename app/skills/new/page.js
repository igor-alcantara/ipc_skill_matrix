'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './new-skill.module.css';

export default function NewSkillPage() {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [categories, setCategories] = useState([]);
    const router = useRouter();

    useEffect(() => {
        fetch('/api/categories').then(res => res.json()).then(setCategories).catch(console.error);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/skills', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, category_id: categoryId }),
            });

            if (res.ok) {
                router.push('/skills');
            } else {
                alert('Failed to create skill');
            }
        } catch (err) {
            console.error(err);
            alert('Error creating skill');
        }
    };

    return (
        <div className={styles.container}>
            <h1>Add New Skill</h1>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                    <label>Skill Name</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className={styles.field}>
                    <label>Category</label>
                    <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                        <option value="">Select Category...</option>
                        {categories.map(c => <option key={c.CATEGORY_ID} value={c.CATEGORY_ID}>{c.NAME}</option>)}
                    </select>
                </div>
                <div className={styles.field}>
                    <label>Description</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="3" />
                </div>
                <div className={styles.actions}>
                    <button type="submit" className={styles.saveBtn}>Save</button>
                    <button type="button" onClick={() => router.back()} className={styles.cancelBtn}>Cancel</button>
                </div>
            </form>
        </div>
    );
}
