// src/app.js
require('dotenv').config()

const express    = require('express')
const cors       = require('cors')
const syncRoutes = require('./routes/sync.routes')

const app = express()

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' })) // keep payloads small for 2G connections

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'edubridge-server' }))

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/v1/sync', syncRoutes)
// app.use('/api/v1/courses', courseRoutes)  // Milestone 2
// app.use('/api/v1/lessons', lessonRoutes)  // Milestone 2

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.stack)
  res.status(500).json({ error: 'Internal server error' })
})

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`[EduBridge] Server running on http://localhost:${PORT}`)
  console.log(`[EduBridge] Supabase connected ✓`)
})

module.exports = app
