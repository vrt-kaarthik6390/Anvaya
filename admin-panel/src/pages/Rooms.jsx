import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Rooms() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingRoom, setEditingRoom] = useState(null);
    const [knowledge, setKnowledge] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchRooms(); }, []);

    const fetchRooms = async () => {
        try {
            const { data } = await api.get('/rooms');
            setRooms(data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleOpenKnowledge = (room) => {
        setEditingRoom(room);
        setKnowledge(''); // We don't fetch old knowledge for now, just allow overwriting/appending
    };

    const handleUpdateKnowledge = async () => {
        setSaving(true);
        try {
            await api.post(`/rooms/${editingRoom._id}/knowledge`, {
                knowledge_content: knowledge
            });
            setEditingRoom(null);
            alert('Knowledge base updated and embedded successfully! 📚');
        } catch (err) {
            alert('Error updating knowledge: ' + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2>Active Rooms</h2>
            </div>

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Room Name</th>
                                <th>Topic</th>
                                <th>Created</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rooms.map(room => (
                                <tr key={room._id}>
                                    <td style={{ fontWeight: '600' }}>{room.name}</td>
                                    <td><span className="badge badge-success" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>{room.topic}</span></td>
                                    <td style={{ color: 'var(--text-dim)' }}>{new Date(room.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <button className="btn btn-ghost" onClick={() => handleOpenKnowledge(room)}>
                                            📝 Edit Knowledge
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {editingRoom && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Update Knowledge: {editingRoom.name}</h3>
                        <p style={{ color: 'var(--text-dim)', fontSize: '13px', margin: '8px 0 20px' }}>
                            Updating this content will re-run the AI embedding process for this room alone.
                        </p>

                        <div className="form-group">
                            <label>Knowledge Content</label>
                            <textarea
                                className="input"
                                rows="12"
                                placeholder="Paste the new documentation or notes here..."
                                value={knowledge}
                                onChange={e => setKnowledge(e.target.value)}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setEditingRoom(null)}>Cancel</button>
                            <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleUpdateKnowledge} disabled={saving || !knowledge.trim()}>
                                {saving ? 'Syncing with AI Service...' : 'Update & Embed'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
