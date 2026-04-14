'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';

import SkillList from '../../../components/SkillList';
import SkillChapters from '../../../components/SkillChapters';
import PageHeader from '@/components/PageHeader';
import { StudySkeleton } from '@/components/Skeleton';

const Progress = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('skills');
  const [selectedSkill, setSelectedSkill] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      await axios.get('http://localhost:4000/learnings')
        .then(res => {
          setSkills(res.data);
          setSelectedSkill(res.data[0]);
        })
        .catch(err => {
          console.error('Error fetching data:', err);
        })
        .finally(p => {
          setLoading(false);
        })
    };
    fetchUsers();
  }, []);


  console.log(skills)

  useEffect(() => {

  }, [skills])

  if (loading) return <StudySkeleton />;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b px-4 md:px-8 py-4 flex items-center" style={{ borderColor: 'var(--border)' }}>
        <PageHeader title="My Learnings" />
      </div>

      <ul className='flex flex-row py-3 px-4 gap-2 border-b' style={{ borderColor: 'var(--border)' }}>
        {
          skills.map(skill =>
          (selectedSkill?.name === skill.name ?
            <li
              className='border rounded-full px-3 py-2 text-xs text-center bg-black/10 dark:bg-white/20 cursor-pointer transition-colors'
              style={{ borderColor: 'var(--border)' }}
              key={skill._id}
            >
              {skill.name}
            </li>
            : <li
              className='border rounded-full px-3 py-2 text-xs text-center hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors'
              onClick={() => setSelectedSkill(skill)}
              style={{ borderColor: 'var(--border)' }} key={skill._id}
            >
              {skill.name}
            </li>
          )
          )
        }
      </ul>

      <div className="px-8 py-4">

        {/* {activeTab === 'skills' && ( */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
          <div className="xl:col-span-1">
            <SkillChapters skill={selectedSkill} />
          </div>
          <div className="xl:col-span-2 h-full">
            {/* <SkillList skills={skills} selectedSkill={selectedSkill} setSelectedSkill={setSelectedSkill} /> */}
            <textarea className='w-full h-full px-2 py-1' placeholder='Note here...'></textarea>
          </div>
          <div className="xl:col-span-2 h-full">
            {/* <SkillChapters skill={selectedSkill} /> */}
            <textarea className='w-full h-full px-2 py-1' placeholder='Code here...'></textarea>
          </div>
        </div>
        {/*  )} */}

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
