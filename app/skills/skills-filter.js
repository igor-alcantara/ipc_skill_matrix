'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import styles from './skills.module.css';

export default function SkillsFilter({ categories, value, onChange }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Controlled vs Uncontrolled
    const isControlled = value !== undefined && onChange !== undefined;
    const currentCategory = isControlled ? value : (searchParams.get('category') || '');

    const handleFilterChange = (e) => {
        const category = e.target.value;

        if (isControlled) {
            onChange(category);
            return;
        }

        // Uncontrolled Logic
        const params = new URLSearchParams(searchParams);
        if (category) {
            params.set('category', category);
        } else {
            params.delete('category');
        }
        router.push(`/skills?${params.toString()}`);
    };

    return (
        <div className={styles.filterContainer}>
            <select
                value={currentCategory}
                onChange={handleFilterChange}
                className={styles.filterSelect}
            >
                <option value="">All Categories</option>
                {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                ))}
            </select>
        </div>
    );
}
