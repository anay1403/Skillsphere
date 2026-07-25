import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../features/auth/authSlice';

const OAuthSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return; // block StrictMode's second invocation
    hasRun.current = true;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const userParam = params.get('user');

    if (token && userParam) {
      try {
        const user = JSON.parse(userParam);

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        dispatch(setCredentials(user));
        navigate('/dashboard', { replace: true });
      } catch (err) {
        console.error('OAuth parsing failed:', err);
        navigate('/login', { replace: true });
      }
    } else {
      navigate('/login', { replace: true });
    }
  }, [dispatch, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0]">
      <p className="text-gray-500 text-sm">Signing you in...</p>
    </div>
  );
};

export default OAuthSuccess;