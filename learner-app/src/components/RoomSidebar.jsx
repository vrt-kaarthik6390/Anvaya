import { useState } from 'react';
import API from '../utils/api';

const ROOM_EMOJIS = ['💻', '🐍', '🌐', '📱', '🔐', '🤖', '☁️', '📊', '🎮', '⚙️'];

export default function RoomSidebar({ rooms, activeRoom, onSelectRoom, user, onLogout, sidebarOpen, onCloseSidebar }) {
    const [showRequest, setShowRequest] = useState(false);
    const [reqForm, setReqForm] = useState({ topic_name: '', reason: '' });
    const [reqLoading, setReqLoading] = useState(false);
    const [reqSuccess, setReqSuccess] = useState(false);

    const submitRequest = async e => {
        e.preventDefault();
        setReqLoading(true);
        try {
            await API.post('/api/requests', reqForm);
            setReqSuccess(true);
            setTimeout(() => { setShowRequest(false); setReqSuccess(false); setReqForm({ topic_name: '', reason: '' }); }, 2000);
        } catch { /* silent */ } finally { setReqLoading(false); }
    };

    return (
        <>
            {/* Mobile overlay */}
            <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={onCloseSidebar} />

            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <div className="logo-sm" style={{
                            background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
                            boxShadow: '0 4px 12px var(--primary-glow)',
                            borderRadius: '10px'
                        }}>W</div>
                        <span style={{ fontWeight: 800, background: 'linear-gradient(135deg, var(--primary), var(--primary-light))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>WeLe</span>
                    </div>
                </div>

                <div className="sidebar-section-title">Learning Rooms</div>

                <div className="room-list">
                    {rooms.map((room, i) => (
                        <div key={room._id}
                            className={`room-item ${activeRoom?._id === room._id ? 'active' : ''}`}
                            onClick={() => { onSelectRoom(room); onCloseSidebar(); }}>
                            <div className="room-icon">
                                {ROOM_EMOJIS[i % ROOM_EMOJIS.length]}
                            </div>
                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                <div className="room-name">{room.name}</div>
                                <div className="room-topic">{room.topic}</div>
                            </div>
                        </div>
                    ))}

                    {rooms.length === 0 && (
                        <div style={{ padding: '16px 12px', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
                            No rooms yet. Ask your admin to create one! 🏫
                        </div>
                    )}
                </div>

                {/* Request Room button */}
                <div style={{ padding: '8px' }}>
                    <button className="btn btn-ghost" style={{ width: '100%', fontSize: '0.82rem', gap: 6 }}
                        onClick={() => setShowRequest(true)}>
                        + Request a Room
                    </button>
                </div>

                <div className="sidebar-bottom">
                    <div className="user-chip">
                        <div className="user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
                        <div className="user-info">
                            <div className="name">{user?.name}</div>
                            <div className="role">{user?.role}</div>
                        </div>
                    </div>
                    <button className="btn btn-ghost" style={{ width: '100%', fontSize: '0.82rem' }}
                        onClick={onLogout}>
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Request Room Modal */}
            {showRequest && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowRequest(false)}>
                    <div className="modal-card">
                        <div className="modal-header">
                            <h3>📬 Request a Room</h3>
                            <button className="modal-close" onClick={() => setShowRequest(false)}>✕</button>
                        </div>

                        {reqSuccess ? (
                            <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--success)', fontSize: '0.95rem' }}>
                                ✅ Request submitted! Admin will review it soon.
                            </div>
                        ) : (
                            <form onSubmit={submitRequest} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                <div className="form-group">
                                    <label>Topic Name *</label>
                                    <input className="input" placeholder="e.g. React Native Development"
                                        value={reqForm.topic_name} required
                                        onChange={e => setReqForm(f => ({ ...f, topic_name: e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label>Why is this needed?</label>
                                    <textarea className="input" rows={3} style={{ resize: 'vertical' }}
                                        placeholder="Briefly explain why this community would benefit from this room..."
                                        value={reqForm.reason}
                                        onChange={e => setReqForm(f => ({ ...f, reason: e.target.value }))} />
                                </div>
                                <button type="submit" className="btn btn-primary" disabled={reqLoading}>
                                    {reqLoading ? <span className="spinner" /> : 'Submit Request'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
