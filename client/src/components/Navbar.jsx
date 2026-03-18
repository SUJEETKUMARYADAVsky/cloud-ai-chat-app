import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <nav style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
    {isAuthenticated ? (
      <>
        <Link to="/chat">Chat</Link>
        <span> | </span>
        <span>{user?.name}</span>
        <span> | </span>
        <button type="button" onClick={logout} style={{ cursor: 'pointer' }}>
          Logout
        </button>
      </>
    ) : (
      <>
        <Link to="/login">Login</Link>
        <span> | </span>
        <Link to="/register">Register</Link>
      </>
    )}
    </nav>
  );
};

export default Navbar;
