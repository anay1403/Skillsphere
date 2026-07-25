import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { submitReviewThunk, clearReviewMessages } from '../../features/reviews/reviewSlice';
import StarRating from '../../components/common/StarRating';

const LeaveReview = () => {
  const { gigId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const { isLoading, error, successMessage } = useSelector((state) => state.reviews);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) return;

    const result = await dispatch(
      submitReviewThunk({ gigId, reviewData: { rating, comment } })
    );

    if (submitReviewThunk.fulfilled.match(result)) {
      setTimeout(() => {
        dispatch(clearReviewMessages());
        navigate(-1);
      }, 1200);
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Leave a Review</h2>
      <p className="text-gray-500 text-sm mb-8">Share your experience with this gig</p>

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
          {error}
        </p>
      )}
      {successMessage && (
        <p className="bg-green-50 text-green-700 border border-green-200 p-3 rounded-md mb-5 text-sm">
          {successMessage}
        </p>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <label className="block text-xs font-medium text-gray-600 mb-2 tracking-wide uppercase">
          Rating
        </label>
        <div className="mb-6">
          <StarRating value={rating} onChange={setRating} />
        </div>

        <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
          Comment
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="How was your experience?"
          className="w-full border border-gray-300 p-3 rounded-md mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          required
        />

        <button
          type="submit"
          disabled={isLoading || rating === 0}
          className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium tracking-wide hover:bg-[#132B4D] transition disabled:opacity-50"
        >
          {isLoading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default LeaveReview;