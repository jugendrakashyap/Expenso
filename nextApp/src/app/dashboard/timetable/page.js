'use client';

import React, { useState, useEffect } from 'react';
import PageHeader from '@/components/PageHeader';
import { DEFAULT_TIMETABLE, TIMETABLE_STORAGE_KEY, WEEKDAYS } from './constants';
import {
  getMasterTemplate,
  saveMasterTemplate,
  getTimetableVersions,
  getScheduleForDate,
  updateDailyTaskInstance,
  getTodayDateKey
} from './utils/templateManager';
import { loadConsistencyHistory, recordDailyConsistency } from './utils/consistencyUtils';
import TimetableHeaderActions from './components/TimetableHeaderActions';
import WeekdayPills from './components/WeekdayPills';
import DailyRoutineView from './components/DailyRoutineView';
import WeeklyGridView from './components/WeeklyGridView';
import MasterTemplateView from './components/MasterTemplateView';
import MonthlyStreakView from './components/MonthlyStreakView';
import AddRoutineModal from './modals/AddRoutineModal';
import TemplateHistoryModal from './modals/TemplateHistoryModal';

export default function TimetablePage() {
  const getTodayId = () => {
    const dayIndex = new Date().getDay();
    const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return map[dayIndex] || 'Mon';
  };

  const [masterTemplate, setMasterTemplate] = useState(DEFAULT_TIMETABLE);
  const [timetableVersions, setTimetableVersions] = useState([]);
  const [consistencyHistory, setConsistencyHistory] = useState({});
  const [selectedDay, setSelectedDay] = useState(getTodayId());
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'weekly' | 'template' | 'monthly'

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [targetDayForModal, setTargetDayForModal] = useState(selectedDay);
  const [editingTask, setEditingTask] = useState(null);
  const [isEditingMasterTemplate, setIsEditingMasterTemplate] = useState(false);

  // 1. Initial Load: Master Template, Versions, and Consistency
  useEffect(() => {
    const master = getMasterTemplate();
    setMasterTemplate(master);

    const versions = getTimetableVersions();
    setTimetableVersions(versions);

    const history = loadConsistencyHistory();
    setConsistencyHistory(history);
  }, []);

  // Save Master Template (creates a new historical version and applies to upcoming schedules)
  const handleSaveMaster = (newTemplate, changeNote = 'Schedule Updated') => {
    const { masterTemplate: savedMaster, versions: updatedVersions } = saveMasterTemplate(newTemplate, changeNote);
    setMasterTemplate(savedMaster);
    setTimetableVersions(updatedVersions);
  };

  // Restore previous version
  const handleRestoreVersion = (restoredTemplate, note) => {
    handleSaveMaster(restoredTemplate, note);
  };

  // Reset to Default College Timetable
  const handleResetSchedule = () => {
    if (window.confirm('Reset Master Timetable to official B.Tech 5 CSE Div A college schedule? Upcoming schedules will adopt it.')) {
      handleSaveMaster(DEFAULT_TIMETABLE, 'Reset to official B.Tech 5 CSE Schedule');
    }
  };

  // Toggle Task Completion on Daily Schedule (locked for past days)
  const handleToggleTask = (dayId, taskId) => {
    const todayKey = getTodayDateKey();
    const updated = updateDailyTaskInstance(todayKey, dayId, taskId);
    if (!updated) return;

    // Refresh state by updating master template or instance
    const currentDayTasks = masterTemplate[dayId] || [];
    const updatedDayTasks = currentDayTasks.map(t =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    const newMaster = { ...masterTemplate, [dayId]: updatedDayTasks };
    setMasterTemplate(newMaster);

    // Update daily consistency
    const completed = updated.filter(t => t.completed).length;
    const total = updated.length;
    const updatedHistory = recordDailyConsistency(todayKey, completed, total);
    setConsistencyHistory(updatedHistory);
  };

  // Consistency Manual Update
  const handleUpdateConsistency = (dateKey, completed, total, isReset = false) => {
    if (isReset) {
      setConsistencyHistory({});
      return;
    }
    const updatedHistory = recordDailyConsistency(dateKey, completed, total);
    setConsistencyHistory(updatedHistory);
  };

  // Save Task (Add or Edit) either in Master Template or Daily Schedule
  const handleSaveTask = (dayId, taskPayload, isEditing) => {
    const currentTasks = masterTemplate[dayId] || [];
    let updatedTasks;

    if (isEditing) {
      updatedTasks = currentTasks.map(t => (t.id === taskPayload.id ? taskPayload : t));
    } else {
      updatedTasks = [...currentTasks, taskPayload];
    }

    const newTemplate = { ...masterTemplate, [dayId]: updatedTasks };
    handleSaveMaster(newTemplate, `Updated ${dayId} task: ${taskPayload.title}`);
  };

  // Delete Task from Master Template
  const handleDeleteTask = (dayId, taskId) => {
    const currentTasks = masterTemplate[dayId] || [];
    const updatedTasks = currentTasks.filter(t => t.id !== taskId);
    const newTemplate = { ...masterTemplate, [dayId]: updatedTasks };
    handleSaveMaster(newTemplate, `Removed task from ${dayId}`);
  };

  // Modal Open Handlers
  const handleOpenAddModal = (dayId = selectedDay, isMaster = false) => {
    setTargetDayForModal(dayId);
    setIsEditingMasterTemplate(isMaster);
    setEditingTask(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (dayId, task, isMaster = false) => {
    setTargetDayForModal(dayId);
    setIsEditingMasterTemplate(isMaster);
    setEditingTask(task);
    setIsAddModalOpen(true);
  };

  const todayTasks = masterTemplate[getTodayId()] || [];
  const completedToday = todayTasks.filter(t => t.completed).length;

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto" style={{ background: 'var(--bg)' }}>
      {/* Top Header */}
      <PageHeader title="Timetable & Routine">
        <TimetableHeaderActions
          viewMode={viewMode}
          setViewMode={setViewMode}
          onOpenAddModal={() => handleOpenAddModal(selectedDay, viewMode === 'template')}
          onResetSchedule={handleResetSchedule}
          onOpenVersionHistory={() => setIsHistoryModalOpen(true)}
          completedCount={completedToday}
          totalCount={todayTasks.length}
        />
      </PageHeader>

      {/* Weekday Switcher (Visible in Daily View) */}
      {viewMode === 'daily' && (
        <WeekdayPills
          selectedDay={selectedDay}
          onSelectDay={(dayId) => setSelectedDay(dayId)}
          timetableData={masterTemplate}
          todayId={getTodayId()}
        />
      )}

      {/* Main View Switching */}
      <div className="flex-1 flex flex-col">
        {viewMode === 'daily' && (
          <DailyRoutineView
            selectedDay={selectedDay}
            tasks={masterTemplate[selectedDay] || []}
            todayId={getTodayId()}
            onToggleTask={handleToggleTask}
            onOpenAddModal={(d) => handleOpenAddModal(d, false)}
            onOpenEditModal={(d, t) => handleOpenEditModal(d, t, false)}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {viewMode === 'weekly' && (
          <WeeklyGridView
            timetableData={masterTemplate}
            onSelectDay={(dayId) => {
              setSelectedDay(dayId);
              setViewMode('daily');
            }}
            onOpenAddModal={(d) => handleOpenAddModal(d, true)}
            onOpenEditModal={(d, t) => handleOpenEditModal(d, t, true)}
            todayId={getTodayId()}
          />
        )}

        {viewMode === 'template' && (
          <MasterTemplateView
            masterTemplate={masterTemplate}
            onSaveMasterTemplate={handleSaveMaster}
            onOpenAddModal={(d) => handleOpenAddModal(d, true)}
            onOpenEditModal={(d, t) => handleOpenEditModal(d, t, true)}
            onDeleteTemplateTask={handleDeleteTask}
            onOpenVersionHistory={() => setIsHistoryModalOpen(true)}
          />
        )}

        {viewMode === 'monthly' && (
          <MonthlyStreakView
            consistencyHistory={consistencyHistory}
            onUpdateConsistency={handleUpdateConsistency}
          />
        )}
      </div>

      {/* Add / Edit Task Modal */}
      <AddRoutineModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSaveTask={handleSaveTask}
        targetDay={targetDayForModal}
        editingTask={editingTask}
      />

      {/* Version History Modal */}
      <TemplateHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        versions={timetableVersions}
        onRestoreVersion={handleRestoreVersion}
      />
    </div>
  );
}
