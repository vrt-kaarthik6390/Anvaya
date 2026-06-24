import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

export default function Register() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '', isTeacher: false });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        setError('');
        if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }

        setLoading(true);
        try {
            const { data } = await API.post('/api/auth/register', form);
            login(data.token, data.user);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="logo-mark">
                        WeLe <span className="v-badge">v1.0</span>
                    </div>
                </div>

                <div className="auth-tabs">
                    <div className="auth-tab" onClick={() => navigate('/login')}>Sign In</div>
                    <div className="auth-tab active">Create Account</div>
                </div>

                <div style={{ marginBottom: 32 }}>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>Create account</h1>
                    <p style={{ color: '#64748b', marginTop: 4 }}>Join focused learning communities</p>
                </div>

                {error && <div className="error-msg" style={{ marginBottom: 20 }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="firstName">👤 First name</label>
                            <input id="firstName" name="firstName" type="text" className="input"
                                placeholder="John" value={form.firstName}
                                onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="lastName">👤 Last name</label>
                            <input id="lastName" name="lastName" type="text" className="input"
                                placeholder="Doe" value={form.lastName}
                                onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">📧 Email</label>
                        <input id="email" name="email" type="email" className="input"
                            placeholder="john@example.com" value={form.email}
                            onChange={handleChange} required />
                    </div>

                    <div className="form-grid">
                        <div className="form-group" style={{ position: 'relative' }}>
                            <label htmlFor="password">🔒 Password</label>
                            <input id="password" name="password" type="password" className="input"
                                placeholder="••••••••" value={form.password}
                                onChange={handleChange} required minLength={6} />
                        </div>
                        <div className="form-group" style={{ position: 'relative' }}>
                            <label htmlFor="confirmPassword">🔒 Confirm</label>
                            <input id="confirmPassword" name="confirmPassword" type="password" className="input"
                                placeholder="••••••••" value={form.confirmPassword}
                                onChange={handleChange} required minLength={6} />
                        </div>
                    </div>

                    <div className="teacher-apply-box">
                        <input type="checkbox" id="teacher-toggle"
                            checked={form.isTeacher}
                            onChange={e => setForm(f => ({ ...f, isTeacher: e.target.checked }))} />
                        <label htmlFor="teacher-toggle">Apply as verified teacher</label>
                    </div>

                    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 24 }}>
                        <input type="checkbox" required style={{ marginTop: 4, width: 16, height: 16, accentColor: 'var(--primary)' }} />
                        <label style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.4 }}>
                            I agree to the <Link to="#" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Terms</Link> and <Link to="#" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</Link>
                        </label>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem' }} disabled={loading}>
                        {loading ? 'Creating account...' : 'Create account →'}
                    </button>
                </form>

                <div className="auth-footer">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
                        <span style={{ fontSize: '1.2rem' }}>📚</span>
                        <span>Want to teach? <Link to="#" style={{ textDecoration: 'none' }}>Apply as verified teacher ↗</Link></span>
                    </div>
                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
                        Already applied? <Link to="#" style={{ textDecoration: 'none' }}>Check application status →</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
