import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReviewsForUserThunk } from '../../features/reviews/reviewSlice';
import { fetchFreelancerProfile } from '../../features/freelancerProfile/freelancerAPI';

const UserProfile = () => {
  const { userId } = useParams();
  const dispatch = useDispatch();
  const { reviews } = useSelector((state) => state.reviews);

  const [freelancerProfile, setFreelancerProfile] = useState(null);
  const [isFreelancer, setIsFreelancer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchReviewsForUserThunk(userId));

    fetchFreelancerProfile(userId)
      .then((data) => {
        setFreelancerProfile(data);
        setIsFreelancer(true);
      })
      .catch(() => {
        setIsFreelancer(false); // this user is a client, not a freelancer — that's fine
      })
      .finally(() => setIsLoading(false));
  }, [dispatch, userId]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const displayName = freelancerProfile?.user?.name || reviews[0]?.reviewee?.name || 'User Profile';
  const avatar = freelancerProfile?.user?.avatar;

  if (isLoading) return <p className="text-gray-500 text-sm">Loading profile...</p>;

  return (
    <div className="max-w-2xl">
      {/* Header card */}
      <div className="bg-white border border-gray-100 rounded-lg p-8 shadow-sm mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-[#F7F5F0] border border-gray-200 overflow-hidden flex items-center justify-center flex-shrink-0">
            {avatar ? (
              <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-[#0B1F3A] font-heading text-2xl">
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h2 className="font-heading text-3xl text-[#0B1F3A] flex items-center gap-2">
              {displayName}
              {freelancerProfile?.isVerified && (
                <span
                  title="Verified Freelancer"
                  className="text-xs bg-[#C9A24B] text-white px-2.5 py-1 rounded-full flex items-center gap-1"
                >
                  ✓ Verified
                </span>
              )}
            </h2>
            {avgRating ? (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[#C9A24B]">★</span>
                <span className="text-sm font-medium text-[#0B1F3A]">{avgRating}</span>
                <span className="text-gray-400 text-sm">({reviews.length} reviews)</span>
              </div>
            ) : (
              <p className="text-gray-400 text-sm mt-1">No reviews yet</p>
            )}
          </div>
        </div>

        {freelancerProfile?.bio && (
          <p className="text-gray-600 text-sm leading-relaxed mt-4">{freelancerProfile.bio}</p>
        )}

        {freelancerProfile?.hourlyRate > 0 && (
          <p className="text-sm text-gray-500 mt-3">
            <span className="font-medium text-[#0B1F3A]">₹{freelancerProfile.hourlyRate}</span> / hour
          </p>
        )}
      </div>

      {/* Freelancer-specific sections */}
      {isFreelancer && freelancerProfile && (
        <>
          {/* Skills */}
          {freelancerProfile.skills?.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm mb-6">
              <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {freelancerProfile.skills.map((skill, i) => (
                  <span key={i} className="text-xs bg-[#F7F5F0] text-[#0B1F3A] px-3 py-1.5 rounded-full border border-gray-200">
                    {skill.name} · {skill.proficiency}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Resume */}
          {freelancerProfile.resumeUrl && (
            <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm mb-6">
              <h3 className="font-heading text-lg text-[#0B1F3A] mb-3">Resume</h3>
              
                <a href={freelancerProfile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-[#0B1F3A] underline hover:text-[#C9A24B] transition"
              >
                View Resume (PDF)
              </a>
            </div>
          )}

          {/* Work Experience */}
          {freelancerProfile.experience?.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm mb-6">
              <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Work Experience</h3>
              <div className="space-y-4">
                {freelancerProfile.experience.map((exp) => (
                  <div key={exp._id} className="border-l-2 border-[#C9A24B] pl-4">
                    <p className="font-medium text-[#0B1F3A] text-sm">{exp.title} · {exp.company}</p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {new Date(exp.startDate).toLocaleDateString()} — {exp.endDate ? new Date(exp.endDate).toLocaleDateString() : 'Present'}
                    </p>
                    {exp.description && <p className="text-gray-600 text-sm mt-1">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {freelancerProfile.certifications?.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm mb-6">
              <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Certifications</h3>
              <div className="space-y-3">
                {freelancerProfile.certifications.map((cert) => (
                  <div key={cert._id} className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-[#0B1F3A] text-sm">{cert.title}</p>
                      <p className="text-gray-400 text-xs">{cert.issuer} {cert.year ? `· ${cert.year}` : ''}</p>
                    </div>
                    {cert.fileUrl && (
                      
                        <a href={cert.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#0B1F3A] underline hover:text-[#C9A24B] transition"
                      >
                        View
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Portfolio */}
          {freelancerProfile.portfolio?.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm mb-6">
              <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Portfolio</h3>
              <div className="grid grid-cols-2 gap-4">
                {freelancerProfile.portfolio.map((item) => (
                  <div key={item._id} className="border border-gray-100 rounded-md overflow-hidden">
                    <img src={item.imageUrl} alt={item.title} className="w-full h-32 object-cover" />
                    <div className="p-3">
                      <p className="font-medium text-[#0B1F3A] text-sm">{item.title}</p>
                      {item.description && <p className="text-gray-500 text-xs mt-1">{item.description}</p>}
                      {item.projectLink && (
                        
                          <a href={item.projectLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[#0B1F3A] underline hover:text-[#C9A24B] transition mt-1 inline-block"
                        >
                          View Project
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Reviews — shown for everyone (client or freelancer) */}
      <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
        <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Reviews</h3>
        {reviews.length === 0 ? (
          <p className="text-gray-400 text-sm">No reviews yet.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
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

export default UserProfile;