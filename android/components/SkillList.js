'use client';
import Image from "next/image";

const SkillList = ({ skills, selectedSkill, setSelectedSkill }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'Verified': return 'bg-emerald-500 text-white';
      case 'Pending': return 'bg-amber-400 text-amber-900';
      case 'Rejected': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getAvatarColor = (name) => {
    const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-orange-500'];
    return colors[name.length % colors.length];
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="p-4 border-b border-gray-100">
        <h3 className="font-bold text-gray-900 text-lg">Skills</h3>
        <p className="text-sm text-gray-500">Select a skill to view chapters</p>
      </div>
      <div className="overflow-y-auto max-h-[700px]">
        {skills.map((skill) => (
          <div
            key={skill.id}
            onClick={() => setSelectedSkill(skill)}
            className={`p-5 border-b border-gray-50 cursor-pointer transition-all duration-300 ${selectedSkill?.id === skill.id
              ? 'bg-blue-50 border-l-4 border-l-blue-600 shadow-sm'
              : 'hover:bg-gray-50 hover:shadow-sm'
              }`}
          >
            <div className="flex items-center space-x-4">
              <Image className="rounded-full" src={"/skills/JavaScript.png"} width={60} height={60} alt="img" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-gray-900 text-base">{skill.name}</h4>
                  <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${getStatusColor(skill.status)} shadow-sm`}>
                    {skill.status}
                  </span>
                  <h2 className="text-xl text-green-600 font-medium">{skill.progress}%</h2>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillList;