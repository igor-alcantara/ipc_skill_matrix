'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './new-employee.module.css';

export default function NewEmployeePage() {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        title: '',
        team_id: '',
        office_id: '',
        manager_id: ''
    });
    const [teams, setTeams] = useState([]);
    const [offices, setOffices] = useState([]);
    const [managers, setManagers] = useState([]);
    const router = useRouter();

    useEffect(() => {
        // Fetch teams, offices, and employees (for manager dropdown)
        fetch('/api/teams').then(res => res.json()).then(setTeams).catch(console.error);
        fetch('/api/offices').then(res => res.json()).then(setOffices).catch(console.error);
        fetch('/api/employees').then(res => res.json()).then(setManagers).catch(console.error);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                router.push('/employees');
            } else {
                const errorData = await res.json();
                alert(`Failed to create employee: ${errorData.error || res.statusText}`);
            }
        } catch (err) {
            console.error(err);
            alert('Error creating employee');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className={styles.container}>
            <h1>Add New Employee</h1>
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                    <label>First Name</label>
                    <input name="first_name" value={formData.first_name} onChange={handleChange} required />
                </div>
                <div className={styles.field}>
                    <label>Last Name</label>
                    <input name="last_name" value={formData.last_name} onChange={handleChange} required />
                </div>
                <div className={styles.field}>
                    <label>Email</label>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} required />
                </div>
                <div className={styles.field}>
                    <label>Title</label>
                    <input name="title" value={formData.title} onChange={handleChange} />
                </div>
                <div className={styles.field}>
                    <label>Team</label>
                    <select name="team_id" value={formData.team_id} onChange={handleChange}>
                        <option value="">Select Team...</option>
                        {teams.map(t => <option key={t.TEAM_ID} value={t.TEAM_ID}>{t.NAME}</option>)}
                    </select>
                </div>
                <div className={styles.field}>
                    <label>Office</label>
                    <select name="office_id" value={formData.office_id} onChange={handleChange}>
                        <option value="">Select Office...</option>
                        {offices.map(o => <option key={o.OFFICE_ID} value={o.OFFICE_ID}>{o.NAME}</option>)}
                    </select>
                </div>
                <div className={styles.field}>
                    <label>Manager</label>
                    <select name="manager_id" value={formData.manager_id} onChange={handleChange}>
                        <option value="">Select Manager...</option>
                        {managers.map(m => (
                            <option key={m.EMPLOYEE_ID} value={m.EMPLOYEE_ID}>
                                {m.FIRST_NAME} {m.LAST_NAME}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={styles.actions}>
                    <button type="submit" className={styles.saveBtn}>Save</button>
                    <button type="button" onClick={() => router.back()} className={styles.cancelBtn}>Cancel</button>
                </div>
            </form>
        </div>
    );
}
