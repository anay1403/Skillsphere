import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllUsersThunk, toggleSuspendUserThunk, verifyFreelancerThunk } from '../../features/admin/adminSlice';

const ManageUsers = () => {
  const dispatch = useDispatch();
  const { users, isLoading, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAllUsersThunk());
  }, [dispatch]);

  const handleToggleSuspend = (id) => dispatch(toggleSuspendUserThunk(id));
  const handleVerify = (userId) => dispatch(verifyFreelancerThunk(userId));

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Manage Users</h2>
      <p className="text-gray-500 text-sm mb-8">View, suspend, and verify platform users</p>

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
          {error}
        </p>
      )}

      <div className="bg-white border border-gray-100 rounded-lg shadow-sm overflow-hidden">
        {isLoading ? (
          <p className="text-gray-500 text-sm p-6">Loading...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F7F5F0] text-left text-xs text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3">Verification</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t border-gray-100 hover:bg-gray-50/60 transition-colors">
                  {/* User */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#F7F5F0] border border-gray-200 flex items-center justify-center flex-shrink-0">
                        <span className="text-[#0B1F3A] font-heading text-sm">
                          {user.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-[#0B1F3A] font-medium leading-tight">{user.name}</p>
                        <p className="text-gray-400 text-xs">{user.email}</p>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="px-5 py-4">
                    <span className="text-xs bg-[#F7F5F0] text-[#0B1F3A] px-2.5 py-1 rounded-full border border-gray-200 capitalize">
                      {user.role}
                    </span>
                  </td>

                  {/* Account status */}
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full border ${
                        user.isSuspended
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-green-50 text-green-700 border-green-200'
                      }`}
                    >
                      {user.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>

                  {/* Verification status */}
                  <td className="px-5 py-4">
                    {user.role === 'freelancer' ? (
                      user.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-xs bg-[#C9A24B]/10 text-[#C9A24B] px-2.5 py-1 rounded-full border border-[#C9A24B]/30 font-medium">
                          ✓ Verified
                        </span>
                      ) : user.verificationStatus === 'pending' ? (
                        <span className="text-xs bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full border border-amber-200">
                          Pending review
                        </span>
                      ) : (
                        <span className="text-xs bg-gray-50 text-gray-400 px-2.5 py-1 rounded-full border border-gray-200">
                          Not verified
                        </span>
                      )
                    ) : (
                      <span className="text-gray-300 text-xs">—</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {user.role === 'freelancer' && (
                        <button
                          onClick={() => handleVerify(user._id)}
                          className={`text-xs px-3 py-1.5 rounded-md font-medium transition ${
                            user.isVerified
                              ? 'border border-gray-200 text-gray-500 hover:bg-gray-50'
                              : 'bg-[#0B1F3A] text-white hover:bg-[#132B4D]'
                          }`}
                        >
                          {user.isVerified ? 'Unverify' : 'Verify'}
                        </button>
                      )}
                      <button
                        onClick={() => handleToggleSuspend(user._id)}
                        className={`text-xs px-3 py-1.5 rounded-md font-medium border transition ${
                          user.isSuspended
                            ? 'border-green-200 text-green-700 hover:bg-green-50'
                            : 'border-red-200 text-red-600 hover:bg-red-50'
                        }`}
                      >
                        {user.isSuspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!isLoading && users.length === 0 && (
          <p className="text-gray-400 text-sm p-6 text-center">No users found.</p>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;