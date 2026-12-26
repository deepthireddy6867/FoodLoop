
import { useNavigate } from 'react-router-dom';

function LogoutButton({ className = 'logout-button' }) {
  const navigate = useNavigate();

  function handleLogout() {
    sessionStorage.removeItem('foodloop_token');
    sessionStorage.removeItem('foodloop_user');
    navigate('/login', { replace: true });
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={className}
    >
      ↗ Log out
    </button>
  );
}

export default LogoutButton;
