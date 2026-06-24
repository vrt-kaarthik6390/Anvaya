const express = require('express');
const User = require('../models/User');
const Room = require('../models/Room');
const ViolationLog = require('../models/ViolationLog');
const RoomRequest = require('../models/RoomRequest');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/stats — aggregated dashboard data
router.get('/stats', protect, adminOnly, async (req, res) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const [
            total_rooms,
            total_users,
            violations_today,
            pending_requests,
            violations_by_category,
            recent_violations
        ] = await Promise.all([
            Room.countDocuments({ is_active: true }),
            User.countDocuments({ role: 'learner' }),
            ViolationLog.countDocuments({ created_at: { $gte: startOfToday } }),
            RoomRequest.countDocuments({ status: 'pending' }),
            ViolationLog.aggregate([
                { $group: { _id: '$violation_category', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            ViolationLog.find({})
                .sort({ created_at: -1 })
                .limit(10)
                .populate('user_id', 'name email')
                .populate('room_id', 'name')
        ]);

        res.json({
            total_rooms,
            total_users,
            violations_today,
            pending_requests,
            violations_by_category,
            recent_violations
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/admin/violation-logs — detailed violation logs
router.get('/violation-logs', protect, adminOnly, async (req, res) => {
    try {
        const logs = await ViolationLog.find({})
            .sort({ created_at: -1 })
            .limit(50)
            .populate('user_id', 'name email')
            .populate('room_id', 'name');
        res.json(logs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/admin/users — list all learners (admin only)
router.get('/users', protect, adminOnly, async (req, res) => {
    try {
        const users = await User.find({})
            .select('-password')
            .sort({ created_at: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/admin/grant-access — admin promotes a user to admin by email
// Only an existing admin can call this route (adminOnly middleware)
router.post('/grant-access', protect, adminOnly, async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required.' });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ message: `No user found with email: ${email}` });
        }

        if (user.role === 'admin') {
            return res.status(200).json({ message: `${email} is already an admin.` });
        }

        await User.findByIdAndUpdate(user._id, { role: 'admin' });

        console.log(`[ADMIN] Granted admin access to ${email} by ${req.user.email}`);
        res.json({ message: `✅ Admin access granted to ${email}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/admin/revoke-access — admin strips admin role from a user
router.delete('/revoke-access', protect, adminOnly, async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required.' });

        // Prevent revoking the primary admin
        if (email.toLowerCase() === 'vrtkaarthik6@gmail.com') {
            return res.status(403).json({ message: 'Cannot revoke access from the primary admin.' });
        }

        const user = await User.findOneAndUpdate(
            { email: email.toLowerCase() },
            { role: 'learner' },
            { new: true }
        );
        if (!user) return res.status(404).json({ message: `No user found with email: ${email}` });

        res.json({ message: `Admin access revoked from ${email}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
