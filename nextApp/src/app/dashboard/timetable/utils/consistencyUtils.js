export const CONSISTENCY_STORAGE_KEY = 'expenso_timetable_consistency_v2';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Loads real consistency records from localStorage
 */
export const loadConsistencyHistory = () => {
  try {
    // Purge old legacy simulated storage key if present
    localStorage.removeItem('expenso_timetable_consistency');

    const raw = localStorage.getItem(CONSISTENCY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (e) {}

  return {};
};

/**
 * Updates consistency record for a specific date
 */
export const recordDailyConsistency = (dateKey, completedCount, totalCount) => {
  try {
    const history = loadConsistencyHistory();
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    
    if (completedCount === 0) {
      // If 0 tasks completed, mark clean or delete
      delete history[dateKey];
    } else {
      history[dateKey] = {
        completedCount,
        totalCount,
        percentage: percent,
        status: percent >= 70 ? 'completed' : 'partial',
        lastUpdated: new Date().toISOString(),
      };
    }
    
    localStorage.setItem(CONSISTENCY_STORAGE_KEY, JSON.stringify(history));
    return history;
  } catch (e) {
    return {};
  }
};

/**
 * Calculates monthly analytics for all 12 months based purely on real completed tasks
 */
export const calculateYearlyConsistency = (history = {}, year = new Date().getFullYear()) => {
  const effectiveYear = Math.max(2026, Number(year) || 2026);
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentDay = new Date().getDate();

  return MONTH_NAMES.map((name, monthIndex) => {
    const daysInMonth = new Date(effectiveYear, monthIndex + 1, 0).getDate();
    let totalCompletedDays = 0;
    let totalActiveDays = 0;
    let totalTasksCompleted = 0;
    let totalTasksPlanned = 0;
    let currentStreak = 0;
    let maxStreak = 0;

    const days = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${effectiveYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const record = history[dateKey];
      const isPast = effectiveYear < currentYear || (effectiveYear === currentYear && (monthIndex < currentMonth || (monthIndex === currentMonth && d <= currentDay)));
      const isToday = effectiveYear === currentYear && monthIndex === currentMonth && d === currentDay;

      const hasRealCompletions = record && record.completedCount > 0;
      const isCompleted = hasRealCompletions && record.percentage >= 70;
      const isPartial = hasRealCompletions && record.percentage < 70;

      if (hasRealCompletions) {
        totalActiveDays++;
        if (isCompleted || isPartial) {
          totalCompletedDays++;
          currentStreak++;
          if (currentStreak > maxStreak) maxStreak = currentStreak;
        }
        totalTasksCompleted += record.completedCount || 0;
        totalTasksPlanned += record.totalCount || 0;
      } else if (isPast) {
        currentStreak = 0;
      }

      days.push({
        dayNum: d,
        dateKey,
        isPast,
        isToday,
        hasRecord: hasRealCompletions,
        isCompleted,
        isPartial,
        percentage: record?.percentage || 0,
        completedCount: record?.completedCount || 0,
        totalCount: record?.totalCount || 0,
      });
    }

    const consistencyRate = totalActiveDays > 0
      ? Math.round((totalCompletedDays / totalActiveDays) * 100)
      : 0;

    return {
      monthIndex,
      monthName: name,
      year: effectiveYear,
      consistencyRate,
      totalCompletedDays,
      totalActiveDays,
      totalTasksCompleted,
      totalTasksPlanned,
      maxStreak,
      days,
    };
  });
};
