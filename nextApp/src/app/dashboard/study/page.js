'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import PageHeader from '@/components/PageHeader';
import { DEFAULT_SUBJECTS, STUDY_STORAGE_KEY } from './constants';
import StudyHeaderActions from './components/StudyHeaderActions';
import SubjectPills from './components/SubjectPills';
import ChapterList from './components/ChapterList';
import NotesEditor from './components/NotesEditor';
import CodePlayground from './components/CodePlayground';
import FlashcardsView from './components/FlashcardsView';
import PomodoroWidget from './components/PomodoroWidget';
import AddSubjectModal from './modals/AddSubjectModal';

export default function StudyPage() {
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);
  const [selectedSubjectId, setSelectedSubjectId] = useState(DEFAULT_SUBJECTS[0]?.id);
  const [selectedChapterId, setSelectedChapterId] = useState(DEFAULT_SUBJECTS[0]?.chapters?.[0]?.id);

  // Tab: 'workspace' | 'flashcards'
  const [activeTab, setActiveTab] = useState('workspace');
  const [showAddModal, setShowAddModal] = useState(false);

  // Resizable Sidebar
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartWidth = useRef(0);

  // Pomodoro Focus Timer State
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState('focus'); // 'focus' | 'break'
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [isPomodoroActive, setIsPomodoroActive] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  // 1. Load Stored Study Data
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STUDY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSubjects(parsed);
          setSelectedSubjectId(parsed[0].id);
          setSelectedChapterId(parsed[0].chapters?.[0]?.id);
        }
      }
    } catch (e) {}
  }, []);

  // 2. Persist Study Data
  const persistSubjects = (updated) => {
    setSubjects(updated);
    try {
      localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  // Drag Resizer Handlers
  const onDragStart = useCallback((e) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    dragStartWidth.current = sidebarWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [sidebarWidth]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!isDragging.current) return;
      const delta = e.clientX - dragStartX.current;
      const next = Math.min(420, Math.max(180, dragStartWidth.current + delta));
      setSidebarWidth(next);
    };
    const onMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  // Pomodoro Interval Tick
  useEffect(() => {
    let interval = null;
    if (isPomodoroActive && pomodoroSeconds > 0) {
      interval = setInterval(() => {
        setPomodoroSeconds((prev) => prev - 1);
      }, 1000);
    } else if (pomodoroSeconds === 0 && isPomodoroActive) {
      if (pomodoroMode === 'focus') {
        setCompletedPomodoros((c) => c + 1);
        setPomodoroMode('break');
        setPomodoroSeconds(5 * 60);
      } else {
        setPomodoroMode('focus');
        setPomodoroSeconds(25 * 60);
      }
      setIsPomodoroActive(false);
    }
    return () => clearInterval(interval);
  }, [isPomodoroActive, pomodoroSeconds, pomodoroMode]);

  // Actions
  const currentSubject = subjects.find(s => s.id === selectedSubjectId) || subjects[0];
  const currentChapter = currentSubject?.chapters?.find(c => c.id === selectedChapterId) || currentSubject?.chapters?.[0];

  const handleSelectSubject = (sub) => {
    setSelectedSubjectId(sub.id);
    setSelectedChapterId(sub.chapters?.[0]?.id || null);
  };

  const handleToggleChapterStatus = (subId, chapterId) => {
    const updated = subjects.map(s => {
      if (s.id !== subId) return s;
      return {
        ...s,
        chapters: (s.chapters || []).map(c => c.id === chapterId ? { ...c, completed: !c.completed } : c)
      };
    });
    persistSubjects(updated);
  };

  const handleSaveNotes = (chapterId, notesText) => {
    const updated = subjects.map(s => {
      if (s.id !== selectedSubjectId) return s;
      return {
        ...s,
        chapters: (s.chapters || []).map(c => c.id === chapterId ? { ...c, notes: notesText } : c)
      };
    });
    persistSubjects(updated);
  };

  const handleAddChapter = (subId, title) => {
    const newChapter = {
      id: `c_${Date.now()}`,
      title,
      completed: false,
      notes: `# ${title}\n- Notes and summaries`,
    };
    const updated = subjects.map(s => {
      if (s.id !== subId) return s;
      return { ...s, chapters: [...(s.chapters || []), newChapter] };
    });
    persistSubjects(updated);
    setSelectedChapterId(newChapter.id);
  };

  const handleDeleteChapter = (subId, chapterId) => {
    const updated = subjects.map(s => {
      if (s.id !== subId) return s;
      const filtered = (s.chapters || []).filter(c => c.id !== chapterId);
      return { ...s, chapters: filtered };
    });
    persistSubjects(updated);
  };

  const handleAddSubject = (newSub) => {
    const updated = [...subjects, newSub];
    persistSubjects(updated);
    setSelectedSubjectId(newSub.id);
    setSelectedChapterId(newSub.chapters?.[0]?.id || null);
  };

  const handleAddFlashcard = (subId, card) => {
    const updated = subjects.map(s => {
      if (s.id !== subId) return s;
      return { ...s, flashcards: [...(s.flashcards || []), card] };
    });
    persistSubjects(updated);
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh)] overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Top Header with Focus timer launcher & Course actions */}
      <PageHeader title="Study">
        <StudyHeaderActions
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenAddModal={() => setShowAddModal(true)}
          onTogglePomodoro={() => setShowPomodoro(!showPomodoro)}
          pomodoroActive={isPomodoroActive}
          pomodoroTimeLeft={pomodoroSeconds}
        />
      </PageHeader>

      {/* Horizontal Course Selection Pills */}
      <SubjectPills
        subjects={subjects}
        selectedSubject={currentSubject}
        onSelectSubject={handleSelectSubject}
        onOpenAddModal={() => setShowAddModal(true)}
      />

      {/* Main Content Area */}
      {activeTab === 'flashcards' ? (
        <div className="flex-1 flex overflow-y-auto" style={{ background: 'var(--bg)' }}>
          <FlashcardsView
            subject={currentSubject}
            onAddFlashcard={handleAddFlashcard}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-row overflow-hidden">
          {/* Syllabus / Chapters Left Column */}
          <div
            className="flex flex-row border-r shrink-0"
            style={{
              borderColor: 'var(--border)',
              width: `${sidebarWidth}px`,
              background: 'var(--surface)'
            }}
          >
            <div className="flex-1 overflow-hidden">
              <ChapterList
                subject={currentSubject}
                selectedChapter={currentChapter}
                onSelectChapter={(c) => setSelectedChapterId(c.id)}
                onToggleChapterStatus={handleToggleChapterStatus}
                onAddChapter={handleAddChapter}
                onDeleteChapter={handleDeleteChapter}
              />
            </div>

            {/* Resize Handle */}
            <div
              onMouseDown={onDragStart}
              className="w-1 shrink-0 cursor-col-resize hover:bg-blue-500 transition-colors select-none"
              style={{ background: 'var(--border)' }}
            />
          </div>

          {/* Right Dual Workspace: Notes Editor & Code Sandbox */}
          <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--surface)' }}>
            {/* Top Half: Smart Study Notes */}
            <div className="flex-1 flex flex-col overflow-hidden min-h-[220px]">
              <NotesEditor
                chapter={currentChapter}
                onSaveNotes={handleSaveNotes}
              />
            </div>

            {/* Bottom Half: Code Playground / Console */}
            <div className="flex-1 flex flex-col overflow-hidden min-h-[220px]">
              <CodePlayground
                subject={currentSubject}
              />
            </div>
          </div>
        </div>
      )}

      {/* Floating Focus Pomodoro Timer */}
      <PomodoroWidget
        isOpen={showPomodoro}
        onClose={() => setShowPomodoro(false)}
        secondsLeft={pomodoroSeconds}
        isActive={isPomodoroActive}
        onToggleTimer={() => setIsPomodoroActive(!isPomodoroActive)}
        onResetTimer={() => {
          setIsPomodoroActive(false);
          setPomodoroSeconds(pomodoroMode === 'focus' ? 25 * 60 : 5 * 60);
        }}
        mode={pomodoroMode}
        onSetMode={(m) => {
          setPomodoroMode(m);
          setIsPomodoroActive(false);
          setPomodoroSeconds(m === 'focus' ? 25 * 60 : 5 * 60);
        }}
        completedSessions={completedPomodoros}
      />

      {/* Add New Course Dialog */}
      <AddSubjectModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAddSubject={handleAddSubject}
      />
    </div>
  );
}
