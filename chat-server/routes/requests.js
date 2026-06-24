const express = require('express');
const RoomRequest = require('../models/RoomRequest');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/requests — learner submits a room request
router.post('/', protect, async (req, res) => {
    try {
        const { topic_name, reason } = req.body;
        if (!topic_name) {
            return res.status(400).json({ message: 'Topic name is required.' });
        }
        // Fetch user name (denormalized)
        const user = await User.findById(req.user.user_id).select('name');
        const request = await RoomRequest.create({
            user_id: req.user.user_id,
            user_name: user ? user.name : 'Unknown',
            topic_name,
            reason: reason || ''
        });
        res.status(201).json(request);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/requests — admin views all requests (filter by ?status=pending etc.)
router.get('/', protect, adminOnly, async (req, res) => {
    try {
        const filter = req.query.status ? { status: req.query.status } : {};
        const requests = await RoomRequest.find(filter).sort({ created_at: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/requests/:id — admin approves or rejects
router.put('/:id', protect, adminOnly, async (req, res) => {
    try {
        const { status, admin_comment } = req.body;
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Status must be "approved" or "rejected".' });
        }
        const updated = await RoomRequest.findByIdAndUpdate(
            req.params.id,
            { status, admin_note: admin_comment || null }, // mapping admin_comment to admin_note model field
            { new: true }
        );
        if (!updated) return res.status(404).json({ message: 'Request not found.' });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
