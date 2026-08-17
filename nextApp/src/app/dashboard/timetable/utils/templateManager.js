import { DEFAULT_TIMETABLE } from '../constants';

export const MASTER_TEMPLATE_KEY = 'expenso_master_timetable_template';
export const TIMETABLE_VERSIONS_KEY = 'expenso_timetable_versions';
export const DAILY_INSTANCES_KEY = 'expenso_daily_schedule_instances';

export const getTodayDateKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Loads the active master weekly template (Mon - Sun)
 */
export const getMasterTemplate = () => {
  try {
    const stored = localStorage.getItem(MASTER_TEMPLATE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch (e) {}

  return DEFAULT_TIMETABLE;
};

/**
 * Saves a new Master Template, saving a historical version and applying to all upcoming schedules
 */
export const saveMasterTemplate = (newTemplate, changeNote = 'Schedule Updated') => {
  try {
    const currentTemplate = getMasterTemplate();
    const todayKey = getTodayDateKey();

    // 1. Load existing versions history
    const rawVersions = localStorage.getItem(TIMETABLE_VERSIONS_KEY);
    const versions = rawVersions ? JSON.parse(rawVersions) : [];

    const newVersionRecord = {
      id: `ver_${Date.now()}`,
      versionNumber: versions.length + 1,
      createdAt: new Date().toISOString(),
      effectiveFromDate: todayKey,
      changeNote: changeNote || `Version ${versions.length + 1}`,
      templateData: currentTemplate, // Archive previous state
    };

    const updatedVersions = [newVersionRecord, ...versions];
    localStorage.setItem(TIMETABLE_VERSIONS_KEY, JSON.stringify(updatedVersions));

    // 2. Save active master template
    localStorage.setItem(MASTER_TEMPLATE_KEY, JSON.stringify(newTemplate));

    // 3. Clear future un-locked instances so all upcoming days automatically inherit new template
    const rawInstances = localStorage.getItem(DAILY_INSTANCES_KEY);
    if (rawInstances) {
      const instances = JSON.parse(rawInstances);
      const cleaned = {};
      Object.keys(instances).forEach((dateKey) => {
        // Keep previous days and today locked as they were
        if (dateKey <= todayKey) {
          cleaned[dateKey] = instances[dateKey];
        }
      });
      localStorage.setItem(DAILY_INSTANCES_KEY, JSON.stringify(cleaned));
    }

    return { masterTemplate: newTemplate, versions: updatedVersions };
  } catch (e) {
    console.error('Error saving master template:', e);
    return { masterTemplate: newTemplate, versions: [] };
  }
};

/**
 * Loads all historical timetable versions
 */
export const getTimetableVersions = () => {
  try {
    const rawVersions = localStorage.getItem(TIMETABLE_VERSIONS_KEY);
    if (rawVersions) {
      const parsed = JSON.parse(rawVersions);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}

  return [];
};

/**
 * Gets the schedule for a specific date and dayId.
 * - For past / today: Returns the locked daily snapshot instance.
 * - For upcoming days: Generates directly from the current Master Template.
 */
export const getScheduleForDate = (dateKey, dayId) => {
  const todayKey = getTodayDateKey();

  try {
    const rawInstances = localStorage.getItem(DAILY_INSTANCES_KEY);
    const instances = rawInstances ? JSON.parse(rawInstances) : {};

    // If an instance is already recorded for this date, return it
    if (instances[dateKey]) {
      return {
        tasks: instances[dateKey],
        isLocked: dateKey < todayKey,
        isSnapshot: true,
      };
    }
  } catch (e) {}

  // Otherwise generate from master template
  const master = getMasterTemplate();
  const templateTasks = master[dayId] || [];

  return {
    tasks: templateTasks,
    isLocked: dateKey < todayKey,
    isSnapshot: false,
  };
};

/**
 * Updates task completion for a specific calendar date (only if today or future)
 */
export const updateDailyTaskInstance = (dateKey, dayId, taskId) => {
  const todayKey = getTodayDateKey();
  if (dateKey < todayKey) {
    // Locked past day, do not modify
    return null;
  }

  try {
    const rawInstances = localStorage.getItem(DAILY_INSTANCES_KEY);
    const instances = rawInstances ? JSON.parse(rawInstances) : {};

    let currentTasks = instances[dateKey];
    if (!currentTasks) {
      const master = getMasterTemplate();
      currentTasks = JSON.parse(JSON.stringify(master[dayId] || []));
    }

    const updatedTasks = currentTasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );

    instances[dateKey] = updatedTasks;
    localStorage.setItem(DAILY_INSTANCES_KEY, JSON.stringify(instances));

    return updatedTasks;
  } catch (e) {
    console.error('Error updating task instance:', e);
    return null;
  }
};
