import { useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { uploadAvatarThunk } from '../../features/auth/authSlice';

const AvatarUpload = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      dispatch(uploadAvatarThunk(file));
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="w-16 h-16 rounded-full bg-[#F7F5F0] border border-gray-200 overflow-hidden flex items-center justify-center">
        {user?.avatar ? (
          <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
        ) : (
          <span className="text-[#0B1F3A] font-heading text-xl">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <button
        onClick={() => fileInputRef.current.click()}
        className="text-xs border border-white/30 text-white px-4 py-2 rounded-md font-medium hover:bg-white/10 transition"
      >
        Change Photo
      </button>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
};

export default AvatarUpload;