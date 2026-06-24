const express = require('express');
const Room = require('../models/Room');
const Message = require('../models/Message');
const axios = require('axios');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/rooms — all active rooms
router.get('/', protect, async (req, res) => {
    try {
        const rooms = await Room.find({ is_active: true }).sort({ created_at: -1 });
        res.json(rooms);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/rooms/:id — single room
router.get('/:id', protect, async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found.' });
        res.json(room);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/rooms/:id/messages — last 50 messages
router.get('/:id/messages', protect, async (req, res) => {
    try {
        const messages = await Message
            .find({ room_id: req.params.id })
            .sort({ created_at: -1 })
            .limit(50);
        res.json(messages.reverse()); // return in ascending order for display
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/rooms — admin creates room with optional knowledge embedding
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { name, topic, description, blocked_topics, knowledge_content } = req.body;
        if (!name || !topic) {
            return res.status(400).json({ message: 'Room name and topic are required.' });
        }
        const room = await Room.create({
            name,
            topic,
            description: description || '',
            blocked_topics: blocked_topics || [],
            created_by: req.user.user_id
        });

        // If knowledge provided, tell AI Service to embed it
        if (knowledge_content) {
            try {
                await axios.post(`${process.env.AI_SERVICE_URL}/embed-knowledge`, {
                    room_id: room._id.toString(),
                    text: knowledge_content
                });
            } catch (aiErr) {
                console.warn('[SERVER] AI embedding failed during room creation:', aiErr.message);
                // We keep the room but return a warning if needed, or just let it pass
            }
        }

        res.status(201).json(room);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/rooms/:id/knowledge — sync new knowledge for an existing room
router.post('/:id/knowledge', protect, adminOnly, async (req, res) => {
    try {
        const { knowledge_content } = req.body;
        if (!knowledge_content) return res.status(400).json({ message: 'No content provided.' });

        const room = await Room.findById(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found.' });

        await axios.post(`${process.env.AI_SERVICE_URL}/embed-knowledge`, {
            room_id: room._id.toString(),
            text: knowledge_content
        });

        res.json({ message: 'Knowledge embedded successfully!' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PATCH /api/rooms/:id — admin updates room
router.patch('/:id', protect, adminOnly, async (req, res) => {
    try {
        const updated = await Room.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        if (!updated) return res.status(404).json({ message: 'Room not found.' });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
