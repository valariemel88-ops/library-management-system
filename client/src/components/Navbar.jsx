import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function Navbar() {
  const { readingList } = useReadingList();

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    window.dispatchEvent(
      new Event('readingListAccountChanged'),
    );

    window.location.href = '/login';
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">📚</span>
        My Library
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>

        <Link to="/reading-list">
          Reading List
          <span className="reading-list-count">{readingList.length}</span>
        </Link>

        <Link to="/space-booking">Book a Space</Link>

        {user?.role === 'LIBRARIAN' && (
          <Link to="/admin">Dashboard</Link>
        )}

        {user ? (
          <>
            <span className="navbar-user">
              Hello, {user.name}
            </span>

            <button
              type="button"
              className="navbar-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="navbar-register">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;