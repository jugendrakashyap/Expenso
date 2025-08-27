'use client';
import { useState, useEffect } from 'react';
import SkillList from '../../components/SkillList';
import SkillChapters from '../../components/SkillChapters';

const Progress = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('skills');
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("https://expenso-zvdm.onrender.com/learnings");
        const data = await res.json();
        setSkills(data);
        setSelectedSkill(data[0])
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setTimeout(() => setLoading(false), 200);
      }
    };
    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <h1 className="text-4xl font-bold text-gray-900">Pad le</h1>
        <p className="text-gray-600 mt-2 font-medium">Track your learnings and view your projects</p>
      </div>

      <div className="p-8">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            onClick={() => setActiveTab('skills')}
            className={`px-8 py-4 font-bold text-base border-b-3 transition-all duration-200 ${activeTab === 'skills'
              ? 'border-blue-600 text-blue-600 bg-blue-50'
              : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
          >
            Skills
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-8 py-4 font-bold text-base border-b-3 transition-all duration-200 ${activeTab === 'projects'
              ? 'border-blue-600 text-blue-600 bg-blue-50'
              : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
          >
            Projects
          </button>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
          {/* Skill List */}
          <div className="xl:col-span-2">
            <SkillList
              skills={skills}
              selectedSkill={selectedSkill}
              setSelectedSkill={setSelectedSkill}
            />
          </div>

          {/* Skill Details */}
          <div className="xl:col-span-3">
            <SkillChapters
              skill={selectedSkill}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Progress;