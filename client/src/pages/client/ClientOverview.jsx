import { useSelector } from 'react-redux';
import TrendingSkills from '../../components/common/TrendingSkills';
const ClientOverview = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-2">
        Welcome, {user.name}
      </h2>
      <div className="mt-6">
        <TrendingSkills />
      </div>
      <p className="text-gray-500">Here's what's happening with your gigs.</p>
    </div>
  );
};

export default ClientOverview;