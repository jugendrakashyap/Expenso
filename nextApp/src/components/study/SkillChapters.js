'use client';

const SkillChapters = ({ skill }) => {
  if (!skill) return (
    <div className="h-full shadow-sm border flex items-center justify-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="text-center">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: 'var(--surface-muted)' }}>
          <svg className="w-7 h-7" style={{ color: 'var(--text-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Select a skill to view chapters</p>
      </div>
    </div>
  );

  return (
    <div className="h-full overflow-y-auto shadow-sm border px-8 py-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between px-5 py-3 mb-4 rounded-lg" style={{ background: 'var(--surface-muted)' }}>
        <h2 className="text-xl font-bold">{skill.name}</h2>
        <span className="text-green-600 text-lg font-semibold">{skill.progress}%</span>
      </div>
      <ul className="flex flex-col gap-1">
        {skill.chapters.map((chapter, index) => (
          <li
            key={index}
            className="px-4 py-2.5 rounded-lg text-sm transition-colors"
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-muted)'}
            onMouseLeave={e => e.currentTarget.style.background = ''}
          >
            {index + 1}. {chapter}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SkillChapters;
