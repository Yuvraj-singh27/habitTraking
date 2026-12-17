import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Habit title is required'],
      trim: true,
      maxlength: [80, 'Title cannot exceed 80 characters'],
    },
    // Structured description: What, Why, and Goal
    what: {
      type: String,
      required: [true, 'Please describe what this habit involves'],
      trim: true,
      maxlength: [300, 'What field cannot exceed 300 characters'],
    },
    why: {
      type: String,
      required: [true, 'Please describe why this habit matters to you'],
      trim: true,
      maxlength: [300, 'Why field cannot exceed 300 characters'],
    },
    goal: {
      type: String,
      required: [true, 'Please set a clear goal for this habit'],
      trim: true,
      maxlength: [200, 'Goal cannot exceed 200 characters'],
    },
    category: {
      type: String,
      enum: ['Coding', 'Fitness', 'Health', 'Learning', 'Mindfulness', 'Productivity', 'Other'],
      default: 'Other',
    },
    // 'active' = shown on Home & active Habits list
    // 'paused' = temporarily stopped, can be resumed anytime
    // 'archived' = removed from active list, kept forever in history
    status: {
      type: String,
      enum: ['active', 'paused', 'archived'],
      default: 'active',
    },
    // Stores local dates as 'YYYY-MM-DD' strings (prevents UTC midnight bugs)
    completedDates: {
      type: [String],
      default: [],
    },
    startDate: {
      type: String, // 'YYYY-MM-DD' when the user chose/started this habit
      required: true,
    },
  },
  { timestamps: true }
);

const Habit = mongoose.model('Habit', habitSchema);
export default Habit;
