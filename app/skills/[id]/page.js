'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from './skill-edit.module.css';

export default function EditSkillPage({ params }) {
    const { id } = use(params);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Fetch categories and skill details
        Promise.all([
            fetch('/api/categories').then(res => res.json()),
            fetch(`/api/skills/${id}`).then(res => res.json())
        ]).then(([categoriesData, skillData]) => {
            setCategories(categoriesData);
            if (skillData && !skillData.error) {
                setName(skillData.NAME);
                setDescription(skillData.DESCRIPTION || '');
                setCategoryId(skillData.CATEGORY_ID || '');
            } else {
                alert('Skill not found');
                router.push('/skills');
            }
            setLoading(false);
        }).catch(err => {
            console.error(err);
            alert('Error fetching data');
            setLoading(false);
        });
    }, [id, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/skills/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, category_id: categoryId }),
            });

            if (res.ok) {
                router.push('/skills');
                router.refresh(); // Refresh to update the list
            } else {
                alert('Failed to update skill');
            }
        } catch (err) {
            console.error(err);
            alert('Error updating skill');
        }
    };

    if (loading) return <div className={styles.container}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Edit Skill</h1>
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
                    <button type="submit" className={styles.saveBtn}>Save Changes</button>
                    <button type="button" onClick={() => router.back()} className={styles.cancelBtn}>Cancel</button>
                </div>
            </form>
        </div>
    );
}
