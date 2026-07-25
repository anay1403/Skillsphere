import { useState } from 'react';

const StarRating = ({ value, onChange }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
          className="text-2xl transition"
        >
          <span className={(hovered || value) >= star ? 'text-[#C9A24B]' : 'text-gray-300'}>
            ★
          </span>
        </button>
      ))}
    </div>
  );
};

export default StarRating;