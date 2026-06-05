// src/controllers/sync.controller.js
// Rewritten for Supabase — same logic, zero Mongoose

const { supabase } = require('../config/supabase')

/**
 * POST /api/v1/sync
 * Receives offline action queue from student's device.
 * Processes with last-write-wins conflict resolution.
 */
async function handleSync(req, res) {
  const { actions, sentAt } = req.body
  const userId = req.user.id

  if (!Array.isArray(actions) || actions.length === 0) {
    return res.status(400).json({ error: 'No actions provided' })
  }

  const results = { processed: 0, skipped: 0, errors: [] }

  for (const action of actions) {
    try {
      if      (action.type === 'SYNC_QUIZ')     await processSyncQuiz(userId, action.payload, results)
      else if (action.type === 'SYNC_PROGRESS') await processSyncProgress(userId, action.payload, results)
      else if (action.type === 'SYNC_STREAK')   await processSyncStreak(userId, action.payload, results)
    } catch (err) {
      console.error(`[Sync] Error on ${action.type}:`, err.message)
      results.errors.push({ type: action.type, error: err.message })
    }
  }

  const newLessons  = await getNewLessons(sentAt)
  const leaderboard = await getLeaderboard(userId)

  return res.status(200).json({ success: true, results, newLessons, leaderboard })
}

// ─── Action processors ────────────────────────────────────────────────────────

async function processSyncQuiz(userId, payload, results) {
  const { lessonId, quizId, score, completedAt } = payload

  // Fetch existing record from Supabase
  const { data: existing } = await supabase
    .from('user_progress')
    .select('completed_at')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .single()

  if (existing) {
    const serverTime = new Date(existing.completed_at)
    const clientTime = new Date(completedAt)
    if (serverTime >= clientTime) { results.skipped++; return } // server wins
  }

  // Upsert — client data is newer
  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id:      userId,
      lesson_id:    lessonId,
      quiz_id:      quizId,
      score,
      completed:    score >= 50,
      completed_at: completedAt,
      synced_at:    new Date().toISOString(),
    }, { onConflict: 'user_id,lesson_id' })

  if (error) throw error

  // Update gamification XP
  const xpEarned = score >= 50 ? (score === 100 ? 35 : 20) : 0
  if (xpEarned > 0) {
    await supabase.rpc('increment_xp', { p_user_id: userId, p_amount: xpEarned })
  }

  results.processed++
}

async function processSyncProgress(userId, payload, results) {
  const { lessonId, completed, completedAt } = payload

  const { data: existing } = await supabase
    .from('user_progress')
    .select('completed_at')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .single()

  if (existing) {
    if (new Date(existing.completed_at) >= new Date(completedAt)) {
      results.skipped++; return
    }
  }

  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id:      userId,
      lesson_id:    lessonId,
      completed,
      completed_at: completedAt,
      synced_at:    new Date().toISOString(),
    }, { onConflict: 'user_id,lesson_id' })

  if (error) throw error

  if (completed) {
    await supabase.rpc('increment_xp', { p_user_id: userId, p_amount: 10 })
  }

  results.processed++
}

async function processSyncStreak(userId, payload, results) {
  const { streak, longestStreak, lastActivityDate, badges } = payload

  const { data: profile } = await supabase
    .from('gamification')
    .select('current_streak, longest_streak, badges')
    .eq('user_id', userId)
    .single()

  const serverStreak = profile?.current_streak || 0

  if (streak <= serverStreak) { results.skipped++; return }

  const mergedBadges = Array.from(new Set([...(profile?.badges || []), ...(badges || [])]))

  const { error } = await supabase
    .from('gamification')
    .upsert({
      user_id:            userId,
      current_streak:     streak,
      longest_streak:     Math.max(longestStreak, profile?.longest_streak || 0),
      last_activity_date: lastActivityDate,
      badges:             mergedBadges,
      updated_at:         new Date().toISOString(),
    }, { onConflict: 'user_id' })

  if (error) throw error
  results.processed++
}

// ─── Fetch helpers ────────────────────────────────────────────────────────────

async function getNewLessons(since) {
  const sinceDate = since ? new Date(since).toISOString() : new Date(0).toISOString()
  const { data } = await supabase
    .from('lessons')
    .select('id, course_id, title, content_type, content, duration_minutes, updated_at')
    .gt('updated_at', sinceDate)
    .limit(20)
  return data || []
}

async function getLeaderboard(userId) {
  const { data } = await supabase
    .from('gamification')
    .select('user_id, xp, current_streak, profiles(name)')
    .neq('user_id', userId)
    .order('xp', { ascending: false })
    .limit(10)
  return data || []
}

module.exports = { handleSync }
