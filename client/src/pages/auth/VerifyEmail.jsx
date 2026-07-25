import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { verifyEmail } from '../../features/auth/authAPI';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0]">
      <div className="bg-white p-10 rounded-lg shadow-sm border border-gray-100 max-w-md text-center">
        {status === 'verifying' && <p className="text-gray-500">Verifying your email...</p>}
        {status === 'success' && (
          <>
            <h2 className="font-heading text-2xl text-[#0B1F3A] mb-3">Email Verified!</h2>
            <p className="text-gray-500 text-sm mb-6">Your account is now verified.</p>
            <Link to="/login" className="text-[#0B1F3A] font-semibold hover:text-[#C9A24B] transition underline">
              Go to Login
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <h2 className="font-heading text-2xl text-red-600 mb-3">Verification Failed</h2>
            <p className="text-gray-500 text-sm">This link is invalid or has expired.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;