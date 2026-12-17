import Habit from '../models/Habit.js';
import { analyzeHabit, getLocalDateString, getDateRange } from '../utils/habitAnalytics.js';

const HABIT_SUGGESTIONS = [
  {
    title: 'Coding 2 Hours',
    category: 'Coding',
    what: 'Solve DSA problems or build full-stack project features for 2 focused hours without distractions.',
    why: 'Builds strong problem-solving intuition and shipping consistency.',
    goal: 'Complete 60 hours of deep coding this month.',
  },
  {
    title: 'Morning Running 3 km',
    category: 'Fitness',
    what: 'Go for a steady 3 km outdoor or treadmill run every morning.',
    why: 'Boosts cardiovascular stamina, mood, and daily energy levels.',
    goal: 'Run 45 km in 30 days.',
  },
  {
    title: 'Read 20 Pages',
    category: 'Learning',
    what: 'Read 20 pages of a technical or non-fiction book before sleeping.',
    why: 'Replaces late-night screen scrolling with compounding knowledge.',
    goal: 'Finish 2 books per month.',
  },
  {
    title: 'Drink 3L Water',
    category: 'Health',
    what: 'Track and finish 3 liters of water spread across morning, afternoon, and evening.',
    why: 'Prevents fatigue and keeps focus sharp during long study or work sessions.',
    goal: 'Hit 100% hydration for 21 consecutive days.',
  },
];

// @desc    Create a new habit with What, Why, Goal
// @route   POST /api/habits
// @access  Private
export const createHabit = async (req, res, next) => {
  try {
    const { title, what, why, goal, category } = req.body;

    if (!title || !what || !why || !goal) {
      return res.status(400).json({
        success: false,
        message: 'Title, What, Why, and Goal are all required',
      });
    }

    const timezone = req.user.timezone || 'Asia/Kolkata';
    const startDate = getLocalDateString(timezone);

    const habit = await Habit.create({
      user: req.user._id,
      title,
      what,
      why,
      goal,
      category: category || 'Other',
      startDate,
    });

    res.status(201).json({
      success: true,
      habit,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all habits for logged-in user (active + history)
// @route   GET /api/habits
// @access  Private
export const getHabits = async (req, res, next) => {
  try {
    const timezone = req.user.timezone || 'Asia/Kolkata';
    const habits = await Habit.find({ user: req.user._id }).sort({ createdAt: -1 });

    const enriched = habits.map((habit) => {
      const stats = analyzeHabit(habit, timezone);
      return {
        ...habit.toObject(),
        stats: {
          completionPercentage: stats.completionPercentage,
          currentStreak: stats.currentStreak,
          maxStreak: stats.maxStreak,
          doneToday: stats.doneToday,
          completedCount: stats.completedCount,
          totalDays: stats.totalDays,
        },
      };
    });

    res.status(200).json({
      success: true,
      activeHabits: enriched.filter((h) => h.status === 'active'),
      historyHabits: enriched.filter((h) => h.status !== 'active'),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle completion for a specific date (defaults to today)
// @route   POST /api/habits/:id/toggle
// @access  Private
export const toggleHabitCheckin = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) {
      return res.status(404).json({ success: false, message: 'Habit not found' });
    }

    const timezone = req.user.timezone || 'Asia/Kolkata';
    const targetDate = req.body.date || getLocalDateString(timezone);

    const index = habit.completedDates.indexOf(targetDate);
    if (index > -1) {
      habit.completedDates.splice(index, 1);
    } else {
      habit.completedDates.push(targetDate);
      habit.completedDates.sort();
    }

    await habit.save();
    const stats = analyzeHabit(habit, timezone);

    res.status(200).json({
      success: true,
      habit,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change habit status (active, paused, archived) - soft delete from active
// @route   PATCH /api/habits/:id/status
// @access  Private
export const updateHabitStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'paused', 'archived'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active, paused, or archived',
      });
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status },
      { new: true }
    );

    if (!habit) {
      return res.status(404).json({ success: false, message: 'Habit not found' });
    }

    res.status(200).json({
      success: true,
      message:
        status === 'active'
          ? 'Habit resumed in active list'
          : `Habit moved to ${status} history`,
      habit,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get full detail report for one habit (streaks, day-wise grid, patterns, chart)
// @route   GET /api/habits/:id/report
// @access  Private
export const getHabitReport = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) {
      return res.status(404).json({ success: false, message: 'Habit not found' });
    }

    const timezone = req.user.timezone || 'Asia/Kolkata';
    const report = analyzeHabit(habit, timezone);

    res.status(200).json({
      success: true,
      habit,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Home page dashboard data (overall graph + active progress lines + suggestions)
// @route   GET /api/habits/dashboard
// @access  Private
export const getDashboardSummary = async (req, res, next) => {
  try {
    const timezone = req.user.timezone || 'Asia/Kolkata';
    const todayStr = getLocalDateString(timezone);

    const habits = await Habit.find({ user: req.user._id }).sort({ createdAt: 1 });
    const activeHabits = habits.filter((h) => h.status === 'active');

    // Progress bars for each active habit since chosen
    const habitProgressList = activeHabits.map((habit) => {
      const stats = analyzeHabit(habit, timezone);
      return {
        id: habit._id,
        title: habit.title,
        category: habit.category,
        goal: habit.goal,
        completionPercentage: stats.completionPercentage,
        currentStreak: stats.currentStreak,
        doneToday: stats.doneToday,
        completedCount: stats.completedCount,
        totalDays: stats.totalDays,
      };
    });

    // Overall past fulfillment graph (last 14 days)
    const start14 = new Date(`${todayStr}T00:00:00Z`);
    start14.setUTCDate(start14.getUTCDate() - 13);
    const last14Days = getDateRange(start14.toISOString().split('T')[0], todayStr);

    const fulfillmentGraph = last14Days.map((dateStr) => {
      const eligibleHabits = habits.filter(
        (h) => h.startDate <= dateStr && h.status !== 'archived'
      );
      const total = eligibleHabits.length;
      const completed = eligibleHabits.filter((h) =>
        h.completedDates.includes(dateStr)
      ).length;

      return {
        date: dateStr,
        label: dateStr.slice(5), // 'MM-DD' for clean mobile/desktop chart labels
        completed,
        total,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });

    // Filter out suggestions the user already has active
    const existingTitles = new Set(habits.map((h) => h.title.toLowerCase()));
    const suggestions = HABIT_SUGGESTIONS.filter(
      (s) => !existingTitles.has(s.title.toLowerCase())
    );

    res.status(200).json({
      success: true,
      todayStr,
      fulfillmentGraph,
      habitProgressList,
      suggestions,
    });
  } catch (error) {
    next(error);
  }
};
