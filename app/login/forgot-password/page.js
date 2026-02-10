'use client';

import { useState } from 'react';
import styles from '../login.module.css';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (res.ok) {
                setMessage(data.message);
                // Redirect user to reset page maybe? Or tell them to click link in email.
                // Our plan said verify code page.
                // Let's redirect to reset page with email pre-filled?
                // Or just show message "Check your email for the code" and a link to enter it.
                window.location.href = `/login/reset-password?email=${encodeURIComponent(email)}`;
            } else {
                setError(data.error || 'Failed to request reset');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1>Forgot Password</h1>
                <p style={{ marginBottom: '1rem', color: '#666', fontSize: '0.9rem' }}>
                    Enter your email address to receive a verification code.
                </p>
                {error && <p className={styles.error}>{error}</p>}
                {message && <p className={styles.success} style={{ color: 'green' }}>{message}</p>}

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.field}>
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className={styles.button} disabled={loading}>
                        {loading ? 'Sending...' : 'Send Code'}
                    </button>
                    <div className={styles.links}>
                        <a href="/login" className={styles.link}>Back to Login</a>
                    </div>
                </form>
            </div>
        </div>
    );
}
