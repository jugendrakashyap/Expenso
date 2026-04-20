'use client';
import Image from 'next/image';

const getStatusColor = (status) => {
  switch (status) {
    case 'Verified': return 'bg-emerald-500 text-white';
    case 'Pending': return 'bg-amber-400 text-amber-900';
    case 'Rejected': return 'bg-red-500 text-white';
    default: return 'bg-gray-500 text-white';
  }
};

const SkillList = ({ skills, selectedSkill, setSelectedSkill }) => (
  <div className="rounded-xl shadow-sm border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
    <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
      <h3 className="font-bold text-lg">Skills</h3>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Select a skill to view chapters</p>
    </div>
    <div className="overflow-y-auto max-h-[700px]">
      {skills.map((skill) => (
        <div
          key={skill.id}
          onClick={() => setSelectedSkill(skill)}
          className="p-4 border-b cursor-pointer transition-all duration-200"
          style={{
            borderColor: 'var(--border)',
            background: selectedSkill?.id === skill.id ? 'rgba(37,99,235,0.08)' : 'transparent',
            borderLeft: selectedSkill?.id === skill.id ? '4px solid #2563eb' : '4px solid transparent',
          }}
          onMouseEnter={e => { if (selectedSkill?.id !== skill.id) e.currentTarget.style.background = 'var(--surface-muted)'; }}
          onMouseLeave={e => { if (selectedSkill?.id !== skill.id) e.currentTarget.style.background = 'transparent'; }}
        >
          <div className="flex items-center gap-4">
            <Image className="rounded-full" src="/skills/JavaScript.png" width={52} height={52} alt="skill" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-base">{skill.name}</h4>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(skill.status)}`}>{skill.status}</span>
                <span className="text-green-600 font-semibold">{skill.progress}%</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default SkillList;
