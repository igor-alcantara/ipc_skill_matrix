'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../../new/new-employee.module.css'; // Reuse existing form styles

export default function EditEmployeePage({ params }) {
    // Unwrap params using React.use() for Next.js 15+
    const { id } = use(params);
    const router = useRouter();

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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                // Fetch dictionary data first
                const [teamsRes, officesRes, employeesRes] = await Promise.all([
                    fetch('/api/teams'),
                    fetch('/api/offices'),
                    fetch('/api/employees')
                ]);

                if (teamsRes.ok) setTeams(await teamsRes.json());
                if (officesRes.ok) setOffices(await officesRes.json());

                let allEmployees = [];
                if (employeesRes.ok) allEmployees = await employeesRes.json();

                // Fetch employee data
                const empRes = await fetch(`/api/employees/${id}`);
                if (empRes.ok) {
                    const emp = await empRes.json();

                    // Filter out current employee from managers list
                    const potentialManagers = allEmployees.filter(e => e.EMPLOYEE_ID !== emp.EMPLOYEE_ID);
                    setManagers(potentialManagers);

                    setFormData({
                        first_name: emp.FIRST_NAME || '',
                        last_name: emp.LAST_NAME || '',
                        email: emp.EMAIL || '',
                        title: emp.TITLE || '',
                        team_id: emp.TEAM_ID || '',
                        office_id: emp.OFFICE_ID || '',
                        manager_id: emp.MANAGER_ID || ''
                    });
                } else {
                    alert('Employee not found');
                    router.push('/employees');
                }
            } catch (err) {
                console.error(err);
                alert('Error loading data');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadData();
        }
    }, [id, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/employees/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                router.push(`/employees/${id}`);
                router.refresh();
            } else {
                const errorData = await res.json();
                alert(`Failed to update employee: ${errorData.error || res.statusText}`);
            }
        } catch (err) {
            console.error(err);
            alert('Error updating employee');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (loading) return <div className={styles.container}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1>Edit Employee</h1>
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
                    <button type="submit" className={styles.saveBtn}>Save Changes</button>
                    <button type="button" onClick={() => router.back()} className={styles.cancelBtn}>Cancel</button>
                </div>
            </form>
        </div>
    );
}
