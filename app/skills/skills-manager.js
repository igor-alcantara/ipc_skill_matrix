'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SkillsToolbar from './skills-toolbar';
import styles from './skills.module.css';

export default function SkillsManager({ initialSkills, categories }) {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState('name_asc');
    const router = useRouter();

    // Filter and Sort Logic
    const filteredSkills = useMemo(() => {
        let result = [...initialSkills];

        // 1. Filter by Category
        if (filter) {
            result = result.filter(s => s.CATEGORY_NAME === filter);
        }

        // 2. Search (Name or Description)
        if (search) {
            const term = search.toLowerCase();
            result = result.filter(s =>
                s.NAME.toLowerCase().includes(term) ||
                (s.DESCRIPTION && s.DESCRIPTION.toLowerCase().includes(term))
            );
        }

        // 3. Sort
        result.sort((a, b) => {
            switch (sort) {
                case 'name_desc':
                    return b.NAME.localeCompare(a.NAME);
                case 'category_asc':
                    return (a.CATEGORY_NAME || '').localeCompare(b.CATEGORY_NAME || '') || a.NAME.localeCompare(b.NAME);
                case 'category_desc':
                    return (b.CATEGORY_NAME || '').localeCompare(a.CATEGORY_NAME || '') || a.NAME.localeCompare(b.NAME);
                case 'name_asc':
                default:
                    return a.NAME.localeCompare(b.NAME);
            }
        });

        return result;
    }, [initialSkills, search, filter, sort]);

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this skill?')) return;

        try {
            const res = await fetch(`/api/skills/${id}`, { method: 'DELETE' });
            if (res.ok) {
                router.refresh();
            } else {
                alert('Failed to delete skill');
            }
        } catch (error) {
            console.error(error);
            alert('Error deleting skill');
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>Skills Library</h1>
                <Link href="/skills/new" className={styles.addButton}>Add Skill</Link>
            </header>

            <SkillsToolbar
                categories={categories}
                search={search}
                onSearchChange={setSearch}
                filter={filter}
                onFilterChange={setFilter}
                sort={sort}
                onSortChange={setSort}
            />

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Skill Name</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredSkills.map((skill) => (
                        <tr key={skill.SKILL_ID}>
                            <td>{skill.NAME}</td>
                            <td>{skill.CATEGORY_NAME || '-'}</td>
                            <td>{skill.DESCRIPTION}</td>
                            <td className={styles.actionsCell}>
                                <Link href={`/skills/${skill.SKILL_ID}`} className={styles.actionLink}>Edit</Link>
                                <button
                                    onClick={() => handleDelete(skill.SKILL_ID)}
                                    className={styles.deleteButton}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                    {filteredSkills.length === 0 && (
                        <tr>
                            <td colSpan="4" style={{ textAlign: 'center' }}>No skills found.</td>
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
