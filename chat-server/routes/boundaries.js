const express = require('express');
const Boundary = require('../models/Boundary');
const axios = require('axios');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Helper: invalidate AI service boundary cache
async function invalidateCache() {
    try {
        await axios.get(`${process.env.AI_SERVICE_URL}/invalidate-cache`, { timeout: 3000 });
        console.log('[CACHE] Boundary cache invalidated');
    } catch (err) {
        console.warn('[CACHE] Could not invalidate cache:', err.message);
    }
}

// GET /api/boundaries — all boundaries
router.get('/', protect, async (req, res) => {
    try {
        const boundaries = await Boundary.find({}).sort({ category: 1 });
        res.json(boundaries);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/boundaries — admin creates new boundary
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { category, keywords, patterns, is_enabled, feedback_msg } = req.body;
        if (!category) return res.status(400).json({ message: 'Category is required.' });
        const boundary = await Boundary.create({ category, keywords, patterns, is_enabled, feedback_msg });
        await invalidateCache();
        res.status(201).json(boundary);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: `Boundary category "${req.body.category}" already exists.` });
        }
        res.status(500).json({ message: err.message });
    }
});

// PATCH /api/boundaries/:id — admin updates boundary
router.patch('/:id', protect, adminOnly, async (req, res) => {
    try {
        const updated = await Boundary.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: 'Boundary not found.' });
        await invalidateCache();
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/boundaries/:id — admin removes boundary
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const deleted = await Boundary.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'Boundary not found.' });
        await invalidateCache();
        res.json({ message: 'Boundary deleted.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
