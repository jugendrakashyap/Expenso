'use client';

const SkillChapters = ({ skill, onDeactivate }) => {
  if (!skill) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 h-80 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">Select a user to view details</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-8 py-6">
      <div className="flex items-start justify-between bg-gray-200 px-6 py-4 mb-4 rounded-lg">
        <h2 className="text-2xl font-bold text-gray-900">{skill.name}</h2>
        <h2 className="text-green-600 text-xl font-medium">{skill.progress}%</h2>
      </div>
      <ul className="flex flex-col gap-1">
        {(skill.chapters).map((chapter, index) => (
          <li className="bg-gray-100 px-4 py-2 rounded-lg" key={index}>{index + 1}. {chapter}</li>
        ))}
      </ul>
    </div>
  );
};

export default SkillChapters;