import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { query } from './db.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet());
app.use(express.json());

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// General rate limiter for all endpoints (basic security)
const generalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // Limit each IP to 100 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(generalLimiter);

// Specific strict rate limiter for contact form submissions to prevent spam
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 submissions per 15 minutes
  message: {
    error: 'Too many messages sent. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// --- API ENDPOINTS ---

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// GET all projects
app.get('/api/projects', async (req, res) => {
  try {
    const result = await query('SELECT * FROM projects ORDER BY order_index ASC');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching projects:', err.message);
    res.status(500).json({ error: 'Server error while fetching projects' });
  }
});

// GET experience timeline
app.get('/api/experience', async (req, res) => {
  try {
    const result = await query('SELECT * FROM experience ORDER BY id DESC');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching experience:', err.message);
    res.status(500).json({ error: 'Server error while fetching experience' });
  }
});

// POST contact message (with rate-limiting)
app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, message } = req.body;

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Please provide name, email, and message.' });
  }

  // Simple email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    const result = await query(
      'INSERT INTO messages (name, email, message) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
      [name, email, message]
    );
    res.status(201).json({
      success: true,
      message: 'Message sent successfully!',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('Error saving contact message:', err.message);
    res.status(500).json({ error: 'Server error while saving your message' });
  }
});

// Start Server
app.listen(port, () => {
  console.log(`[Express API Server] Running on port ${port}`);
  console.log(`[Express API Server] CORS enabled for ${corsOptions.origin}`);
});
