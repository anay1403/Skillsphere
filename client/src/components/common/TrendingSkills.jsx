import { useEffect, useState } from 'react';
import { fetchTrendingSkills } from '../../features/ai/aiAPI';

const TrendingSkills = () => {
  const [skills, setSkills] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTrendingSkills()
      .then(setSkills)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return null;
  if (skills.length === 0) return null;

  const maxCount = skills[0]?.count || 1;

  return (
    <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
      <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Trending Skills</h3>
      <div className="space-y-2.5">
        {skills.map((item) => (
          <div key={item.skill} className="flex items-center gap-3">
            <span className="text-xs text-gray-600 w-24 capitalize truncate">{item.skill}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-2">
              <div
                className="bg-[#C9A24B] h-2 rounded-full"
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-400 w-6 text-right">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrendingSkills;