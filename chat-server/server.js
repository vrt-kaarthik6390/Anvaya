require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const bcrypt = require('bcryptjs');

// ── Models ────────────────────────────────────────────────────────────────────
const User = require('./models/User');
const Boundary = require('./models/Boundary');

// ── Routes ────────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/rooms');
const requestRoutes = require('./routes/requests');
const boundaryRoutes = require('./routes/boundaries');
const adminRoutes = require('./routes/admin');

const app = express();
const server = http.createServer(app);

// ── CORS ──────────────────────────────────────────────────────────────────────
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',  // Vite learner-app
    'http://localhost:5174',  // Vite admin-panel
    process.env.LEARNER_APP_URL,
    process.env.ADMIN_PANEL_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        cb(new Error('Not allowed by CORS'));
    },
    credentials: true
}));

app.use(express.json());

// ── Socket.io ─────────────────────────────────────────────────────────────────
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Store io on app for access inside routes if needed
app.set('io', io);

// ── Attach routes ─────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/boundaries', boundaryRoutes);
app.use('/api/admin', adminRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// ── Socket.io message handling ────────────────────────────────────────────────
// Full Socket.io logic (with AI validation) is wired in Phase 4.
// Phase 1 version: basic join/send so we can verify connection works.
const jwt = require('jsonwebtoken');
const axios = require('axios');
const ViolationLog = require('./models/ViolationLog');
const Message = require('./models/Message');

io.on('connection', (socket) => {
    console.log(`[SOCKET] Connected: ${socket.id}`);

    // Join a room
    socket.on('join_room', ({ room_id }) => {
        socket.join(room_id);
        socket.emit('user_joined', { room_id, message: `Joined room ${room_id}` });
        console.log(`[SOCKET] ${socket.id} joined room ${room_id}`);
    });

    // Send message — validated by AI service before broadcast
    socket.on('send_message', async ({ content, room_id, token }) => {
        try {
            // 1. Verify JWT
            let decoded;
            try {
                decoded = jwt.verify(token, process.env.JWT_SECRET);
            } catch {
                socket.emit('error', { message: 'Invalid session. Please log in again.' });
                return;
            }

            // 2. Lookup user
            const user = await User.findById(decoded.user_id);
            if (!user) {
                socket.emit('error', { message: 'User not found.' });
                return;
            }

            // 3. Check mute
            if (user.muted_until && user.muted_until > new Date()) {
                socket.emit('muted_warning', {
                    until: user.muted_until,
                    message: `You are muted until ${user.muted_until.toLocaleTimeString()}.`
                });
                return;
            }

            // 4. Call AI service to validate
            let aiResult;
            try {
                const aiRes = await axios.post(
                    `${process.env.AI_SERVICE_URL}/validate`,
                    { message: content, room_id, user_id: user._id.toString() },
                    { timeout: 5000 }
                );
                aiResult = aiRes.data;
            } catch (err) {
                // Fail open — if AI service is down, allow message
                console.warn('[SOCKET] AI service unreachable, failing open:', err.message);
                aiResult = { status: 'allowed' };
            }

            // 5. Handle BLOCK
            if (aiResult.status === 'blocked') {
                // Emit only to sender
                socket.emit('message_blocked', {
                    feedback: aiResult.feedback,
                    suggestion: aiResult.suggestion,
                    reason: aiResult.reason,
                    layer_triggered: aiResult.layer_triggered
                });

                // Log violation
                await ViolationLog.create({
                    user_id: user._id,
                    room_id,
                    message_content: content.substring(0, 200),
                    violation_category: aiResult.reason || 'unknown',
                    layer_triggered: aiResult.layer_triggered
                });

                // Increment violation count atomically
                const updatedUser = await User.findByIdAndUpdate(
                    user._id,
                    {
                        $inc: { violation_count: 1 },
                        $push: {
                            violation_history: {
                                $each: [{ reason: aiResult.reason || 'policy_violation', date: new Date() }],
                                $slice: -20
                            }
                        }
                    },
                    { new: true }
                );

                // Escalating mute
                if (updatedUser.violation_count >= 5) {
                    await User.findByIdAndUpdate(user._id, {
                        muted_until: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours
                    });
                } else if (updatedUser.violation_count >= 3) {
                    await User.findByIdAndUpdate(user._id, {
                        muted_until: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
                    });
                }
                return;
            }

            // 6. ALLOWED — save + broadcast
            const msg = await Message.create({
                room_id,
                user_id: user._id,
                username: user.name,
                content,
                topic_tag: aiResult.topic_tag || null
            });

            io.to(room_id).emit('new_message', {
                _id: msg._id,
                content: msg.content,
                username: msg.username,
                user_id: msg.user_id,
                topic_tag: msg.topic_tag,
                created_at: msg.created_at
            });

            socket.emit('message_success', { message: 'Message posted! 🚀' });
        } catch (err) {
            console.error('[SOCKET] send_message error:', err.message);
            socket.emit('error', { message: 'Something went wrong. Please try again.' });
        }
    });

    socket.on('disconnect', () => {
        console.log(`[SOCKET] Disconnected: ${socket.id}`);
    });
});

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('[ERROR]', err.message);
    res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

// ── Seed functions ────────────────────────────────────────────────────────────
async function seedAdmin() {
    const adminEmail = 'vrtkaarthik6@gmail.com';
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
        const hashed = await bcrypt.hash('hello123', 10);
        await User.create({
            name: 'VRT Kaarthik',
            email: adminEmail,
            password: hashed,
            role: 'admin'
        });
        console.log('[SEED] ✅ Admin user created: vrtkaarthik6@gmail.com');
    } else {
        // Ensure role is admin even if account existed
        if (existing.role !== 'admin') {
            await User.findByIdAndUpdate(existing._id, { role: 'admin' });
            console.log('[SEED] ✅ Upgraded existing user to admin: vrtkaarthik6@gmail.com');
        } else {
            console.log('[SEED] Admin user already exists — skipping');
        }
    }
}

async function seedBoundaries() {
    const count = await Boundary.countDocuments();
    if (count > 0) {
        console.log('[SEED] Boundaries already seeded — skipping');
        return;
    }

    const defaults = [
        {
            category: 'abuse',
            keywords: ['idiot', 'stupid', 'hate', 'dumb', 'loser', 'moron', 'retard'],
            patterns: [],
            feedback_msg: "Let's keep this space respectful! 😊 Please rephrase your message in a constructive way."
        },
        {
            category: 'politics',
            keywords: ['election', 'government', 'minister', 'vote', 'party', 'bjp', 'congress', 'politician', 'modi', 'rahul'],
            patterns: [],
            feedback_msg: 'This is a learning community — please keep discussions focused on technical topics. 🎓'
        },
        {
            category: 'pii',
            keywords: [],
            patterns: ['\\b[6-9]\\d{9}\\b', '[\\w\\.-]+@[\\w\\.-]+\\.\\w+', 'https?://\\S+|www\\.\\S+', '\\b\\d{4}\\s?\\d{4}\\s?\\d{4}\\b', '\\b[A-Z]{5}[0-9]{4}[A-Z]\\b'],
            feedback_msg: '🔒 Please do not share personal information like phone numbers, emails, or ID numbers in the chat.'
        },
        {
            category: 'spam',
            keywords: ['buy now', 'click here', 'free money', 'limited offer', 'earn from home', 'whatsapp me'],
            patterns: [],
            feedback_msg: '🚫 Promotional or spam content is not allowed here. Please keep posts relevant to learning.'
        },
        {
            category: 'social_media',
            keywords: ['instagram', 'youtube', 'twitter', 'tiktok', 'facebook', 'snapchat', 'telegram', 'discord link'],
            patterns: [],
            feedback_msg: '📵 Please avoid sharing social media links or handles. Stay focused on the topic!'
        }
    ];

    await Boundary.insertMany(defaults);
    console.log('[SEED] ✅ 5 default boundary rules created');
}

// ── Connect + Boot ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log('[DB] ✅ Connected to MongoDB Atlas');
        await seedAdmin();
        await seedBoundaries();
        server.listen(PORT, () => {
            console.log(`[SERVER] 🚀 WeLe Chat Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('[DB] ❌ MongoDB connection failed:', err.message);
        process.exit(1);
    });
