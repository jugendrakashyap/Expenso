'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

import SkillChapters from '../../../components/study/SkillChapters';
import PageHeader from '@/components/PageHeader';
import { StudySkeleton } from '@/components/Skeleton';

const Progress = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);

  const [sidebarWidth, setSidebarWidth] = useState(240);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartWidth = useRef(0);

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
      const next = Math.min(480, Math.max(160, dragStartWidth.current + delta));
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

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await axios.get('http://localhost:4000/learnings');
        setSkills(res.data);
        setSelectedSkill(res.data[0]);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  if (loading) return <StudySkeleton />;

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <PageHeader title="My Learnings" />

      {/* Skills */}
      <ul className="flex flex-row py-3 px-4 gap-2 border-b overflow-x-auto" style={{ borderColor: 'var(--border)' }}>
        {skills.length === 0 ? (
          <li
            className="w-full border rounded-full px-3 py-2 text-xs text-center bg-black/10 dark:bg-white/20 cursor-pointer transition-colors"
            style={{ borderColor: 'var(--border)' }}
          >
            No skills found
          </li>
        ) : (
          skills.map(skill => {
            const isActive = selectedSkill?.name === skill.name;
            return (
              <li
                key={skill._id}
                className={`border rounded-full px-3 py-2 text-xs text-center cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-black/10 dark:bg-white/20'
                    : 'hover:bg-black/10 dark:hover:bg-white/10'
                }`}
                style={{ borderColor: 'var(--border)' }}
                onClick={() => !isActive && setSelectedSkill(skill)}
              >
                {skill.name}
              </li>
            );
          })
        )}
      </ul>

      <div className="flex-1 flex flex-row overflow-hidden">
        <div 
          className="flex flex-row border-r shrink-0" 
          style={{ borderColor: 'var(--border)', width: sidebarVisible ? sidebarWidth : 0 }}
        >
          <div className="flex-1 overflow-hidden">
            <SkillChapters skill={selectedSkill} />
          </div>

          {/* Drag handle */}
          {sidebarVisible && (
            <div
              onMouseDown={onDragStart}
              className="w-1 shrink-0 cursor-col-resize hover:bg-blue-500 transition-colors"
              style={{ background: 'var(--border)' }}
            />
          )}
        </div>

        <div className="flex-1 flex flex-col">
          <div className="flex-1">
            <textarea className="w-full h-full px-2 py-1 outline-none resize-none bg-transparent" placeholder="Note here..." />
          </div>

          <div className="flex-1 border-t" style={{ borderColor: 'var(--border)' }}>
            <textarea className="w-full h-full px-2 py-1 outline-none resize-none bg-transparent" placeholder="Code here..." />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Progress;
