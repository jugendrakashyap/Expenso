'use client';
import { useState, useEffect } from 'react';
import SkillList from '../../../components/SkillList';
import SkillChapters from '../../../components/SkillChapters';

const Progress = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('skills');
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('http://localhost:4000/learnings');
        const data = await res.json();
        setSkills(data);
        setSelectedSkill(data[0]);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setTimeout(() => setLoading(false), 200);
      }
    };
    fetchUsers();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
        <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b h-24 px-8 py-6 flex items-center" style={{ borderColor: 'var(--border)' }}>
        <h1 className="text-4xl font-bold">Pad le 📚</h1>
      </div>

      <div className="p-8">
        {/* Tabs */}
        <div className="flex border-b mb-8" style={{ borderColor: 'var(--border)' }}>
          {['skills', 'projects'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-8 py-4 font-bold text-base border-b-2 transition-all duration-200 capitalize"
              style={{
                borderBottomColor: activeTab === tab ? '#2563eb' : 'transparent',
                color: activeTab === tab ? '#2563eb' : 'var(--text-muted)',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'skills' && (
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
            <div className="xl:col-span-2">
              <SkillList skills={skills} selectedSkill={selectedSkill} setSelectedSkill={setSelectedSkill} />
            </div>
            <div className="xl:col-span-3">
              <SkillChapters skill={selectedSkill} />
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="flex items-center justify-center h-64 rounded-xl border" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            No projects yet
          </div>
        )}
      </div>
    </div>
  );
};

export default Progress;
