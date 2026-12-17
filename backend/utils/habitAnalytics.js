const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Returns 'YYYY-MM-DD' in the user's local timezone
export const getLocalDateString = (timezone = 'Asia/Kolkata', dateObj = new Date()) => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dateObj);
};

// Enumerate all 'YYYY-MM-DD' strings from startDateStr to endDateStr inclusive
export const getDateRange = (startDateStr, endDateStr) => {
  const dates = [];
  const current = new Date(`${startDateStr}T00:00:00Z`);
  const end = new Date(`${endDateStr}T00:00:00Z`);

  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return dates;
};

// Calculate streaks, completion %, day-wise log, and weekday patterns
export const analyzeHabit = (habit, timezone = 'Asia/Kolkata') => {
  const todayStr = getLocalDateString(timezone);
  const startStr = habit.startDate <= todayStr ? habit.startDate : todayStr;
  const completedSet = new Set(habit.completedDates || []);

  const allDays = getDateRange(startStr, todayStr);
  const totalDays = Math.max(allDays.length, 1);

  let maxStreak = 0;
  let runningStreak = 0;
  let completedCount = 0;

  // Track day-of-week performance (0 = Sun ... 6 = Sat)
  const weekdayStats = Array.from({ length: 7 }, (_, idx) => ({
    dayIndex: idx,
    dayName: DAY_NAMES[idx],
    total: 0,
    completed: 0,
    missed: 0,
  }));

  const dayWiseHistory = allDays.map((dateStr) => {
    const done = completedSet.has(dateStr);
    const dayIdx = new Date(`${dateStr}T00:00:00Z`).getUTCDay();

    weekdayStats[dayIdx].total += 1;
    if (done) {
      completedCount += 1;
      runningStreak += 1;
      if (runningStreak > maxStreak) maxStreak = runningStreak;
      weekdayStats[dayIdx].completed += 1;
    } else {
      runningStreak = 0;
      weekdayStats[dayIdx].missed += 1;
    }

    return {
      date: dateStr,
      dayName: DAY_NAMES[dayIdx],
      completed: done,
    };
  });

  // Current streak (allows today to still be pending if yesterday was done)
  let currentStreak = 0;
  for (let i = allDays.length - 1; i >= 0; i--) {
    const d = allDays[i];
    if (completedSet.has(d)) {
      currentStreak += 1;
    } else if (d === todayStr) {
      continue;
    } else {
      break;
    }
  }

  const completionPercentage = Math.round((completedCount / totalDays) * 100);

  // Pattern detection: Best day vs Most Missed day
  const activeWeekdays = weekdayStats.filter((w) => w.total > 0);
  let bestDay = null;
  let mostMissedDay = null;

  if (activeWeekdays.length > 0) {
    const sortedByRate = [...activeWeekdays].sort(
      (a, b) => b.completed / b.total - a.completed / a.total
    );
    bestDay = {
      dayName: sortedByRate[0].dayName,
      rate: Math.round((sortedByRate[0].completed / sortedByRate[0].total) * 100),
      completed: sortedByRate[0].completed,
      total: sortedByRate[0].total,
    };

    const sortedByMisses = [...activeWeekdays].sort(
      (a, b) => b.missed / b.total - a.missed / a.total
    );
    if (sortedByMisses[0].missed > 0) {
      mostMissedDay = {
        dayName: sortedByMisses[0].dayName,
        missRate: Math.round((sortedByMisses[0].missed / sortedByMisses[0].total) * 100),
        missed: sortedByMisses[0].missed,
        total: sortedByMisses[0].total,
      };
    }
  }

  const insights = [];
  if (bestDay && bestDay.completed > 0) {
    insights.push(
      `Your strongest day is ${bestDay.dayName} (${bestDay.rate}% completion across ${bestDay.total} ${bestDay.dayName}s).`
    );
  }
  if (mostMissedDay) {
    insights.push(
      `You miss this habit most often on ${mostMissedDay.dayName}s (${mostMissedDay.missRate}% missed). Consider setting a reminder on ${mostMissedDay.dayName}.`
    );
  }
  if (currentStreak >= 3) {
    insights.push(`Momentum alert: You are on a ${currentStreak}-day active streak!`);
  }
  if (insights.length === 0) {
    insights.push('Complete a few more days to unlock personalized weekday consistency insights.');
  }

  return {
    todayStr,
    totalDays,
    completedCount,
    missedCount: totalDays - completedCount,
    completionPercentage,
    currentStreak,
    maxStreak,
    doneToday: completedSet.has(todayStr),
    bestDay,
    mostMissedDay,
    insights,
    weekdayBreakdown: weekdayStats.map((w) => ({
      day: w.dayName.slice(0, 3),
      completed: w.completed,
      missed: w.missed,
      rate: w.total > 0 ? Math.round((w.completed / w.total) * 100) : 0,
    })),
    dayWiseHistory,
  };
};
