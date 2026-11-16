const mongoose = require('mongoose');

// GameScore Schema with 7-Day TTL (Time-To-Live) auto-expiration
const GameScoreSchema = new mongoose.Schema({
  gameId: {
    type: String,
    required: true,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  username: {
    type: String,
    default: 'Player'
  },
  profilePic: {
    type: String,
    default: ''
  },
  score: {
    type: Number,
    required: true,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 604800 // 7 days in seconds (7 * 24 * 60 * 60 = 604800s) - MongoDB TTL auto-deletion
  }
}, {
  timestamps: true
});

// Compound index for querying and leaderboard ranking
GameScoreSchema.index({ gameId: 1, score: -1, createdAt: -1 });
GameScoreSchema.index({ gameId: 1, userId: 1 });

module.exports = mongoose.model('GameScore', GameScoreSchema);
