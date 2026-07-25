const Avatar = ({ name, avatar, size = 'w-9 h-9' }) => {
  return (
    <div className={`${size} rounded-full bg-[#F7F5F0] border border-gray-200 overflow-hidden flex items-center justify-center flex-shrink-0`}>
      {avatar ? (
        <img src={avatar} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span className="text-[#0B1F3A] font-heading text-sm">
          {name?.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
};

export default Avatar;