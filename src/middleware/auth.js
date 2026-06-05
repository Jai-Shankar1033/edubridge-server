// src/middleware/auth.js
// Replaces the old JWT manual verify — Supabase handles everything now

const { supabase } = require('../config/supabase')

async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.split(' ')[1]

  // Supabase verifies the JWT and returns the user — no manual secret needed
  const { data: { user }, error } = await supabase.auth.getUser(token)

  if (error || !user) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }

  // Attach user to request — same shape your controllers expect
  req.user = {
    id:    user.id,
    email: user.email,
    role:  user.user_metadata?.role || 'student',
  }

  next()
}

module.exports = { verifyToken }
