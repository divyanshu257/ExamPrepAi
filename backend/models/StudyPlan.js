const mongoose = require('mongoose');

/**
 * Topic Schema within a Subject
 */
const TopicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Topic name is required'],
    trim: true
  },
  difficulty: {
    type: Number,
    min: [1, 'Difficulty cannot be less than 1'],
    max: [5, 'Difficulty cannot exceed 5'],
    default: 3
  },
  previousScore: {
    type: Number,
    min: [0, 'Previous score cannot be less than 0'],
    max: [100, 'Previous score cannot exceed 100'],
    default: 50
  }
}, { _id: false });

/**
 * Subject Schema containing an array of topics
 */
const SubjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Subject name is required'],
    trim: true
  },
  topics: {
    type: [TopicSchema],
    default: []
  }
}, { _id: false });

/**
 * Main StudyPlan Schema
 */
const StudyPlanSchema = new mongoose.Schema({
  examName: {
    type: String,
    required: [true, 'Exam name is required'],
    trim: true
  },
  examDate: {
    type: Date,
    required: [true, 'Exam date is required']
  },
  subjects: {
    type: [SubjectSchema],
    default: []
  },
  dailyHours: {
    type: Number,
    required: [true, 'Daily study hours is required'],
    default: 4,
    min: [1, 'Daily study hours must be at least 1']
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

module.exports = mongoose.model('StudyPlan', StudyPlanSchema);
