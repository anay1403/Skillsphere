import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import AvatarUpload from '../common/AvatarUpload';
import NotificationBell from '../common/NotificationBell';

const DashboardLayout = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinksByRole = {
    client: [
      { label: 'Overview', path: '/dashboard' },
      { label: 'My Gigs', path: '/dashboard/gigs' },
      { label: 'Messages', path: '/dashboard/messages' },
      { label: 'Payments', path: '/dashboard/payments' },
    ],
    freelancer: [
      { label: 'Overview', path: '/dashboard' },
      { label: 'Find Gigs', path: '/dashboard/browse-gigs' },
      { label: 'Recommended For You', path: '/dashboard/recommended-gigs' },
      { label: 'My Proposals', path: '/dashboard/proposals' },
      { label: 'Invitations', path: '/dashboard/invitations' },
      { label: 'My Profile', path: '/dashboard/my-profile' },
      { label: 'Analytics', path: '/dashboard/analytics' },
      { label: 'Messages', path: '/dashboard/messages' },
      { label: 'Payments', path: '/dashboard/payments' },
    ],
    admin: [
      { label: 'Overview', path: '/dashboard' },
      { label: 'Manage Users', path: '/dashboard/users' },
      { label: 'Manage Gigs', path: '/dashboard/gigs' },
      { label: 'Verification Requests', path: '/dashboard/verifications' },
      { label: 'Payments', path: '/dashboard/admin-payments' },
    ],
  };

  const links = navLinksByRole[user?.role] || [];

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0B1F3A] text-white flex flex-col justify-between p-6">
        <div>
          <h1 className="font-heading text-2xl tracking-wide mb-1">SkillSphere</h1>
          <div className="w-12 h-[2px] bg-[#C9A24B] mb-8"></div>

          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="text-sm text-[#B8C2D6] hover:text-white hover:bg-white/5 rounded-md px-3 py-2.5 transition"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <div className="border-t border-white/10 pt-4 mb-4">
            <AvatarUpload />
            <p className="text-sm font-medium mt-3">{user?.name}</p>
            <p className="text-xs text-[#7C8AA5] capitalize">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left text-sm text-[#B8C2D6] hover:text-[#C9A24B] transition"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        <div className="flex justify-end items-center px-10 py-4 border-b border-gray-100 bg-white">
          <NotificationBell />
        </div>
        <div className="flex-1 p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;