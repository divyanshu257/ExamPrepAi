const mongoose = require('mongoose');

/**
 * Quiz Answer Schema
 */
const QuizAnswerSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question text is required']
  },
  selectedAnswer: {
    type: String,
    required: [true, 'Selected answer is required']
  },
  correctAnswer: {
    type: String,
    required: [true, 'Correct answer is required']
  },
  isCorrect: {
    type: Boolean,
    required: [true, 'isCorrect flag is required']
  }
}, { _id: false });

/**
 * QuizResult Schema for tracking user test submissions and performance
 */
const QuizResultSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  topic: {
    type: String,
    trim: true,
    default: 'General'
  },
  studyPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudyPlan',
    default: null
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    default: null
  },
  source: {
    type: String,
    enum: ['ai', 'question-bank'],
    default: 'question-bank'
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: 0
  },
  totalQuestions: {
    type: Number,
    required: [true, 'Total questions count is required'],
    min: 1
  },
  answers: {
    type: [QuizAnswerSchema],
    default: []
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

module.exports = mongoose.model('QuizResult', QuizResultSchema);
