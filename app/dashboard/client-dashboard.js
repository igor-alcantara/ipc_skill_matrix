'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import styles from './dashboard.module.css';
import Link from 'next/link';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function DashboardClient() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/dashboard/stats')
            .then(res => res.json())
            .then(data => {
                setStats(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div>Loading dashboard stats...</div>;
    if (!stats) return <div>Error loading stats.</div>;

    const { counts, topSkills, teamCoverage } = stats;

    return (
        <div className={styles.dashboardGrid}>
            {/* Summary Cards */}
            <div className={styles.summaryRow}>
                <div className={styles.statCard}>
                    <h3>Total Employees</h3>
                    <div className={styles.statValue}>{counts.TOTAL_EMPLOYEES}</div>
                    <div className={styles.statIcon}>👥</div>
                </div>
                <div className={styles.statCard}>
                    <h3>Skill Library</h3>
                    <div className={styles.statValue}>{counts.TOTAL_SKILLS}</div>
                    <div className={styles.statIcon}>📚</div>
                </div>
                <div className={styles.statCard}>
                    <h3>Global Offices</h3>
                    <div className={styles.statValue}>{counts.TOTAL_OFFICES}</div>
                    <div className={styles.statIcon}>🏢</div>
                </div>
                <div className={styles.statCard}>
                    <h3>Active Teams</h3>
                    <div className={styles.statValue}>{counts.TOTAL_TEAMS}</div>
                    <div className={styles.statIcon}>🛡️</div>
                </div>
            </div>

            {/* Charts Row */}
            <div className={styles.chartsRow}>
                <div className={styles.chartCard}>
                    <h3>Top Organizational Skills</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={topSkills}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="NAME" tick={{ fontSize: 12 }} interval={0} />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar dataKey="COUNT" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className={styles.chartCard} style={{ display: 'flex', flexDirection: 'column' }}>
                    <h3>Skill Mapping Coverage by Team</h3>
                    <div style={{ width: '100%', height: 300, flex: 1 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={teamCoverage}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="VALUE"
                                    nameKey="NAME"
                                >
                                    {teamCoverage.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend
                                    layout="horizontal"
                                    verticalAlign="bottom"
                                    align="center"
                                    formatter={(value, entry) => {
                                        const total = teamCoverage.reduce((acc, curr) => acc + curr.VALUE, 0);
                                        const percent = total > 0 ? ((entry.payload.VALUE / total) * 100).toFixed(0) : 0;
                                        return `${value} (${percent}%)`;
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Quick Actions (Existing Cards) */}
            <div className={styles.quickActions}>
                <h3>Quick Actions</h3>
                <div className={styles.actionGrid}>
                    <Link href="/employees" className={styles.actionCard}>Manage Employees</Link>
                    <Link href="/skills" className={styles.actionCard}>Manage Skills</Link>
                    <Link href="/matrix" className={styles.actionCard}>View Matrix</Link>
                </div>
            </div>
        </div>
    );
}
