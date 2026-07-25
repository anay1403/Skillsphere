import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalyticsThunk } from '../../features/admin/adminSlice';

const AdminOverview = () => {
  const dispatch = useDispatch();
  const { analytics, isLoading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAnalyticsThunk());
  }, [dispatch]);

  if (isLoading || !analytics) return <p className="text-gray-500 text-sm">Loading analytics...</p>;

  const stats = [
    { label: 'Total Users', value: analytics.totalUsers, icon: '👥' },
    { label: 'Clients', value: analytics.totalClients, icon: '🧑‍💼' },
    { label: 'Freelancers', value: analytics.totalFreelancers, icon: '🛠️' },
    { label: 'Active Freelancers', value: analytics.activeFreelancers, icon: '✅' },
    { label: 'Total Gigs', value: analytics.totalGigs, icon: '📋' },
    { label: 'Open Gigs', value: analytics.openGigs, icon: '🟢' },
    { label: 'In Progress', value: analytics.inProgressGigs, icon: '🔄' },
    { label: 'Completed', value: analytics.completedGigs, icon: '🏁' },
    { label: 'Job Success Rate', value: `${analytics.jobSuccessRate}%`, icon: '📈' },
    { label: 'Platform Revenue', value: `₹${analytics.platformRevenue?.toLocaleString('en-IN') || 0}`, icon: '💰' },
  ];

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Admin Panel</h2>
      <p className="text-gray-500 text-sm mb-8">Platform overview</p>

      <div className="grid grid-cols-5 gap-4 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-gray-100 rounded-lg p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-400 text-xs uppercase tracking-wide">{stat.label}</p>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <p className="font-heading text-2xl text-[#0B1F3A]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
        <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Top Categories</h3>
        {analytics.topCategories.length === 0 ? (
          <p className="text-gray-400 text-sm">No gigs posted yet.</p>
        ) : (
          <div className="space-y-2">
            {analytics.topCategories.map((cat) => (
              <div key={cat._id} className="flex justify-between items-center text-sm">
                <span className="text-gray-700">{cat._id}</span>
                <span className="text-gray-400">{cat.count} gigs</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;