'use client';

import { useState, useEffect } from 'react';
import SortSelect from '../components/SortSelect';
import styles from './matrix.module.css';

export default function MatrixPage() {
    const [data, setData] = useState({ skills: [], employees: [], assignments: {} });
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('all');
    const [filters, setFilters] = useState({
        team: '',
        office: '',
        category: ''
    });
    const [sort, setSort] = useState('first_name_asc'); // Default Sort

    const sortOptions = [
        { label: 'First Name (A-Z)', value: 'first_name_asc' },
        { label: 'First Name (Z-A)', value: 'first_name_desc' },
        { label: 'Last Name (A-Z)', value: 'last_name_asc' },
        { label: 'Last Name (Z-A)', value: 'last_name_desc' },
        { label: 'Title (A-Z)', value: 'title_asc' },
        { label: 'Title (Z-A)', value: 'title_desc' },
    ];

    useEffect(() => {
        fetchMatrixData();
    }, []);

    const fetchMatrixData = async () => {
        try {
            const res = await fetch('/api/matrix');
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const toggleProficiency = async (employeeId, skillId, currentLevel) => {
        // Cycle: 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 0
        const newLevel = currentLevel >= 5 ? 0 : (currentLevel || 0) + 1;

        // Optimistic update
        const newAssignments = { ...data.assignments };
        if (!newAssignments[employeeId]) newAssignments[employeeId] = {};

        if (newLevel === 0) {
            // If 0, we can effectively remove it or set to 0. 
            // API should handle 0 as delete or update to 0.
            delete newAssignments[employeeId][skillId];
        } else {
            newAssignments[employeeId][skillId] = newLevel;
        }
        setData({ ...data, assignments: newAssignments });

        // API Call
        try {
            // Check if it exists to decide POST/PUT vs DELETE? 
            // Or just a single UPSERT endpoint for assignment would be nice.
            // Re-using existing PUT/POST/DELETE logic might be chatted.
            // Let's create a dedicated matrix update endpoint or use assignments API.
            // Simple: POST to /api/assignments will upsert (delete if 0) if we modify logic?
            // Actually, let's use a specific endpoint for matrix cell update or just generally use:

            const method = newLevel === 0 ? 'DELETE' : 'POST';
            // If POST (Create/Update), we might need to know if it exists.
            // Best to use a smart endpoint. Let's use /api/assignments
            // But standard assignments POST creates new, might fail unique constraint?
            // Need "UPSERT" logic.

            // Simplest: 
            const res = await fetch('/api/assignments', {
                method: 'POST', // We need to update POST logic to handle "Upsert"
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employee_id: employeeId, skill_id: skillId, proficiency_level: newLevel })
            });

            if (!res.ok) {
                // Revert on failure
                fetchMatrixData();
            }
        } catch (err) {
            console.error(err);
            fetchMatrixData();
        }
    };


    if (loading) return <div className={styles.loading}>Loading Matrix...</div>;

    const uniqueTeams = [...new Set(data.employees.map(e => e.TEAM_NAME).filter(Boolean))].sort();
    const uniqueOffices = [...new Set(data.employees.map(e => e.OFFICE_NAME).filter(Boolean))].sort();
    const uniqueCategories = [...new Set(data.skills.map(s => s.CATEGORY_NAME || 'Uncategorized'))].sort();

    const filteredEmployees = data.employees.filter(emp => {
        if (filters.team && emp.TEAM_NAME !== filters.team) return false;
        if (filters.office && emp.OFFICE_NAME !== filters.office) return false;
        return true;
    }).sort((a, b) => {
        switch (sort) {
            case 'first_name_desc':
                return b.FIRST_NAME.localeCompare(a.FIRST_NAME);
            case 'last_name_asc':
                return a.LAST_NAME.localeCompare(b.LAST_NAME);
            case 'last_name_desc':
                return b.LAST_NAME.localeCompare(a.LAST_NAME);
            case 'title_asc':
                return (a.TITLE || '').localeCompare(b.TITLE || '');
            case 'title_desc':
                return (b.TITLE || '').localeCompare(a.TITLE || '');
            case 'first_name_asc':
            default:
                return a.FIRST_NAME.localeCompare(b.FIRST_NAME);
        }
    });

    // Group skills by category (filtered)
    const skillsByCategory = {};
    data.skills.forEach(skill => {
        const cat = skill.CATEGORY_NAME || 'Uncategorized';
        if (filters.category && cat !== filters.category) return;

        if (!skillsByCategory[cat]) skillsByCategory[cat] = [];
        skillsByCategory[cat].push(skill);
    });

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1>Skills Matrix</h1>
                    <p className={styles.hint}>To see all skills available, filter by Category</p>
                </div>

                <div className={styles.controls}>
                    <select onChange={e => setFilters({ ...filters, team: e.target.value })} className={styles.filter}>
                        <option value="">All Teams</option>
                        {uniqueTeams.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select onChange={e => setFilters({ ...filters, office: e.target.value })} className={styles.filter}>
                        <option value="">All Offices</option>
                        {uniqueOffices.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <select onChange={e => setFilters({ ...filters, category: e.target.value })} className={styles.filter}>
                        <option value="">All Categories</option>
                        {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <SortSelect options={sortOptions} value={sort} onChange={setSort} />
                </div>

                <div className={styles.legend}>
                    <div className={`${styles.cell} ${styles.level1}`}>1: Novice</div>
                    <div className={`${styles.cell} ${styles.level2}`}>2: Beginner</div>
                    <div className={`${styles.cell} ${styles.level3}`}>3: Int.</div>
                    <div className={`${styles.cell} ${styles.level4}`}>4: Adv.</div>
                    <div className={`${styles.cell} ${styles.level5}`}>5: Expert</div>
                </div>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.matrixTable}>
                    <thead>
                        <tr>
                            <th className={styles.stickyCol}>Employee</th>
                            {Object.keys(skillsByCategory).map(cat => (
                                <th key={cat} colSpan={skillsByCategory[cat].length} className={styles.categoryHeader}>
                                    {cat}
                                </th>
                            ))}
                        </tr>
                        <tr>
                            <th className={styles.stickyCol}></th>
                            {Object.keys(skillsByCategory).flatMap(cat =>
                                skillsByCategory[cat].map(skill => (
                                    <th key={skill.SKILL_ID} className={styles.skillHeader} title={skill.DESCRIPTION}>
                                        <div className={styles.verticalText}>{skill.NAME}</div>
                                    </th>
                                ))
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEmployees.map(emp => (
                            <tr key={emp.EMPLOYEE_ID}>
                                <td className={styles.stickyCol}>
                                    <div className={styles.empName}>{emp.FIRST_NAME} {emp.LAST_NAME}</div>
                                    <div className={styles.empRole}>{emp.TITLE}</div>
                                </td>
                                {Object.keys(skillsByCategory).flatMap(cat =>
                                    skillsByCategory[cat].map(skill => {
                                        // Case insensitive key match check if needed, but snowflake returns UPPER keys.
                                        // data.assignments is Map<EmpID, Map<SkillID, Level>>
                                        // keys in JSON from snowflake are likely UPPERCASE.
                                        const assignments = data.assignments[emp.EMPLOYEE_ID];
                                        const level = assignments ? assignments[skill.SKILL_ID] : 0;

                                        return (
                                            <td
                                                key={`${emp.EMPLOYEE_ID}-${skill.SKILL_ID}`}
                                                className={`${styles.cell} ${styles['level' + level]}`}
                                                onClick={() => toggleProficiency(emp.EMPLOYEE_ID, skill.SKILL_ID, level)}
                                                title={`${emp.FIRST_NAME} - ${skill.NAME}: ${level}`}
                                            >
                                                {level > 0 ? level : ''}
                                            </td>
                                        );
                                    })
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
