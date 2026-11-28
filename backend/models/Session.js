const mongoose = require('mongoose');

/**
 * Session Schema representing an individual scheduled study block
 */
const SessionSchema = new mongoose.Schema({
  studyPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudyPlan',
    required: [true, 'Study plan reference is required']
  },
  date: {
    type: Date,
    required: [true, 'Session date is required']
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  topic: {
    type: String,
    required: [true, 'Topic is required'],
    trim: true
  },
  difficulty: {
    type: Number,
    min: 1,
    max: 5
  },
  durationMinutes: {
    type: Number,
    required: [true, 'Duration in minutes is required'],
    min: [5, 'Duration must be at least 5 minutes']
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'paused', 'completed', 'missed'],
    default: 'pending'
  },
  timeSpentSeconds: {
    type: Number,
    default: 0,
    min: 0
  },
  lastStartedAt: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  rescheduledFrom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    default: null
  },
  studyMaterial: {
    type: Object,
    default: null
  },
  practiceQuestions: {
    type: Array,
    default: []
  },
  studentNotes: {
    type: String,
    default: ''
  },
  // Owner of this document (null for data created before accounts existed / Demo Mode)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Session', SessionSchema);
