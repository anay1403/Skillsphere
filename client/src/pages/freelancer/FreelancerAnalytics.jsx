import { useEffect, useState } from 'react';
import axiosInstance from '../../services/axiosInstance';

const FreelancerAnalytics = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get('/analytics/freelancer')
      .then((res) => setData(res.data))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading || !data) return <p className="text-gray-500 text-sm">Loading analytics...</p>;

  const stats = [
    { label: 'Profile Views', value: data.profileViews },
    { label: 'Total Proposals', value: data.totalProposals },
    { label: 'Accepted', value: data.acceptedProposals },
    { label: 'Success Rate', value: `${data.successRate}%` },
    { label: 'Total Earnings', value: `₹${data.totalEarnings}` },
    { label: 'Avg Rating', value: data.avgRating || 'N/A' },
  ];

  const months = Object.keys(data.monthlyEarnings);
  const maxEarning = Math.max(...Object.values(data.monthlyEarnings), 1);
  const maxRatingCount = Math.max(...Object.values(data.ratingBreakdown), 1);

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">My Analytics</h2>
      <p className="text-gray-500 text-sm mb-8">Track your performance on SkillSphere</p>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">{stat.label}</p>
            <p className="font-heading text-2xl text-[#0B1F3A]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Monthly earnings */}
        <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
          <h3 className="font-heading text-lg text-[#0B1F3A] mb-5">Monthly Earnings</h3>
          {months.length === 0 ? (
            <p className="text-gray-400 text-sm">No earnings yet.</p>
          ) : (
            <div className="flex items-end gap-4 h-40">
              {months.map((month) => (
                <div key={month} className="flex-1 flex flex-col items-center justify-end h-full">
                  <p className="text-xs text-gray-500 mb-1">₹{data.monthlyEarnings[month]}</p>
                  <div
                    className="w-full bg-[#C9A24B] rounded-t-md transition-all"
                    style={{ height: `${(data.monthlyEarnings[month] / maxEarning) * 100}%` }}
                  ></div>
                  <p className="text-xs text-gray-400 mt-2">{month}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rating distribution */}
        <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
          <h3 className="font-heading text-lg text-[#0B1F3A] mb-5">Client Feedback Breakdown</h3>
          {data.totalReviews === 0 ? (
            <p className="text-gray-400 text-sm">No reviews yet.</p>
          ) : (
            <div className="space-y-2.5">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="flex items-center gap-3">
                  <span className="text-xs text-gray-600 w-10">{star} ★</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-[#C9A24B] h-2 rounded-full"
                      style={{ width: `${(data.ratingBreakdown[star] / maxRatingCount) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-400 w-6 text-right">{data.ratingBreakdown[star]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent feedback */}
      <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
        <h3 className="font-heading text-lg text-[#0B1F3A] mb-5">Recent Client Feedback</h3>
        {data.recentReviews.length === 0 ? (
          <p className="text-gray-400 text-sm">No feedback yet.</p>
        ) : (
          <div className="space-y-4">
            {data.recentReviews.map((review) => (
              <div key={review._id} className="border-b border-gray-50 pb-4 last:border-0">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-medium text-[#0B1F3A] text-sm">{review.reviewer?.name}</p>
                  <span className="text-[#C9A24B] text-sm">
                    {'★'.repeat(review.rating)}
                    <span className="text-gray-200">{'★'.repeat(5 - review.rating)}</span>
                  </span>
                </div>
                <p className="text-gray-400 text-xs mb-1">Gig: {review.gig?.title}</p>
                <p className="text-gray-700 text-sm">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FreelancerAnalytics;