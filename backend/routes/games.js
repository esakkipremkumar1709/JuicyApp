const express = require('express');
const router = express.Router();
const GameScore = require('../models/GameScore');

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

// ================= POST /api/games/score =================
// Submit / Record game score (saves to database with 7-day TTL expiration)
router.post('/score', async (req, res) => {
  try {
    const { gameId, userId, username, profilePic, score } = req.body;

    if (!gameId || !userId || typeof score !== 'number') {
      return res.status(400).json({ success: false, message: 'gameId, userId, and numeric score are required' });
    }

    const cutoff = new Date(Date.now() - SEVEN_DAYS_MS);

    // Find any existing score for this user & game in the active 7-day window
    let existing = await GameScore.findOne({
      gameId,
      userId,
      createdAt: { $gte: cutoff }
    });

    if (existing) {
      if (score > existing.score) {
        existing.score = score;
        existing.username = username || existing.username;
        existing.profilePic = profilePic || existing.profilePic;
        existing.createdAt = new Date(); // Reset 7-day TTL clock on new high score
        await existing.save();
      }
    } else {
      existing = new GameScore({
        gameId,
        userId,
        username: username || 'Player',
        profilePic: profilePic || '',
        score,
        createdAt: new Date()
      });
      await existing.save();
    }

    // Proactively clean up expired scores (> 7 days) from database
    await GameScore.deleteMany({ createdAt: { $lt: cutoff } }).catch(() => {});

    return res.json({
      success: true,
      bestScore: existing.score,
      timestamp: existing.createdAt ? existing.createdAt.getTime() : Date.now(),
      expiresAt: new Date(existing.createdAt.getTime() + SEVEN_DAYS_MS)
    });
  } catch (err) {
    console.error('❌ Error saving game score:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ================= DELETE /api/games/score =================
// Synchronous score deletion from database (e.g. user reset or manual delete)
router.delete('/score', async (req, res) => {
  try {
    const { gameId, userId } = req.body;
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required' });
    }

    const query = { userId };
    if (gameId && gameId !== 'all') {
      query.gameId = gameId;
    }

    await GameScore.deleteMany(query);
    return res.json({ success: true, message: 'Scores deleted successfully from database' });
  } catch (err) {
    console.error('❌ Error deleting game scores:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ================= GET /api/games/leaderboard & /api/games/leaderboard/:gameId =================
// Get global leaderboard filtered by 7-day active scores
const handleGetLeaderboard = async (req, res) => {
  try {
    const gameId = req.params.gameId || req.query.gameId;
    const cutoff = new Date(Date.now() - SEVEN_DAYS_MS);

    // Proactively purge any expired scores from DB at query time
    await GameScore.deleteMany({ createdAt: { $lt: cutoff } }).catch(() => {});

    const query = { createdAt: { $gte: cutoff } };
    if (gameId && gameId !== 'all') {
      query.gameId = gameId;
    }

    const scores = await GameScore.find(query)
      .sort({ score: -1 })
      .limit(100)
      .lean();

    // Group by gameId
    const leaderboard = {};
    scores.forEach(s => {
      if (!leaderboard[s.gameId]) leaderboard[s.gameId] = [];
      if (leaderboard[s.gameId].length < 50) {
        leaderboard[s.gameId].push({
          userId: s.userId,
          username: s.username,
          profilePic: s.profilePic,
          score: s.score,
          timestamp: s.createdAt ? new Date(s.createdAt).getTime() : Date.now()
        });
      }
    });

    return res.json({
      success: true,
      leaderboard,
      serverTime: Date.now(),
      ttlMs: SEVEN_DAYS_MS
    });
  } catch (err) {
    console.error('❌ Error fetching leaderboard:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

router.get('/leaderboard', handleGetLeaderboard);
router.get('/leaderboard/:gameId', handleGetLeaderboard);


module.exports = router;

