'use client';

import { useState } from 'react';
import styles from './skills-manager.module.css';

export default function SkillsManager({ employeeId, initialAssignments, allSkills }) {
    const [assignments, setAssignments] = useState(initialAssignments);
    const [selectedSkillId, setSelectedSkillId] = useState('');
    const [proficiency, setProficiency] = useState('1');
    const [loading, setLoading] = useState(false);

    const availableSkills = allSkills.filter(
        s => !assignments.some(a => a.SKILL_ID === s.SKILL_ID)
    );

    const handleAddSkill = async (e) => {
        e.preventDefault();
        if (!selectedSkillId) return;
        setLoading(true);

        try {
            const res = await fetch('/api/assignments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employee_id: employeeId,
                    skill_id: selectedSkillId,
                    proficiency_level: proficiency
                }),
            });

            if (res.ok) {
                const newAssignment = await res.json();
                const skillDetails = allSkills.find(s => s.SKILL_ID == selectedSkillId); // Use loose eq
                setAssignments([...assignments, {
                    ...newAssignment,
                    SKILL_NAME: skillDetails.NAME,
                    DESCRIPTION: skillDetails.DESCRIPTION
                }]);
                setSelectedSkillId('');
                setProficiency('1');
            } else {
                alert('Failed to add skill');
            }
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const handleRemoveSkill = async (assignmentId) => {
        if (!confirm('Are you sure?')) return;
        try {
            const res = await fetch(`/api/assignments/${assignmentId}`, { method: 'DELETE' });
            if (res.ok) {
                setAssignments(assignments.filter(a => a.ASSIGNMENT_ID !== assignmentId));
            } else {
                alert('Failed to remove skill');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdateProficiency = async (assignmentId, level) => {
        try {
            const res = await fetch(`/api/assignments/${assignmentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ proficiency_level: level })
            });
            if (res.ok) {
                setAssignments(assignments.map(a =>
                    a.ASSIGNMENT_ID === assignmentId ? { ...a, PROFICIENCY_LEVEL: level } : a
                ));
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div>
            <ul className={styles.list}>
                {assignments.map(a => (
                    <li key={a.ASSIGNMENT_ID} className={styles.item}>
                        <div>
                            <strong>{a.SKILL_NAME}</strong>
                            <span className={styles.desc}>{a.DESCRIPTION}</span>
                        </div>
                        <div className={styles.actions}>
                            <select
                                value={a.PROFICIENCY_LEVEL}
                                onChange={(e) => handleUpdateProficiency(a.ASSIGNMENT_ID, e.target.value)}
                                className={styles.select}
                            >
                                {[1, 2, 3, 4, 5].map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                            <button onClick={() => handleRemoveSkill(a.ASSIGNMENT_ID)} className={styles.removeBtn}>Remove</button>
                        </div>
                    </li>
                ))}
                {assignments.length === 0 && <p>No skills assigned.</p>}
            </ul>

            <form onSubmit={handleAddSkill} className={styles.form}>
                <select
                    value={selectedSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    required
                    className={styles.mainSelect}
                >
                    <option value="">Select a skill to assign...</option>
                    {availableSkills.map(s => (
                        <option key={s.SKILL_ID} value={s.SKILL_ID}>{s.NAME}</option>
                    ))}
                </select>
                <select
                    value={proficiency}
                    onChange={(e) => setProficiency(e.target.value)}
                    className={styles.profSelect}
                >
                    {[1, 2, 3, 4, 5].map(l => <option key={l} value={l}>Level {l}</option>)}
                </select>
                <button type="submit" disabled={loading} className={styles.addBtn}>Add Skill</button>
            </form>
        </div>
    );
}
