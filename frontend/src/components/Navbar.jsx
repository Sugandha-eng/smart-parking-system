import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav>
      <Link style={{ textDecoration: 'none' }} to="/">
        <h1>Smart Park</h1>
      </Link>
      <div className="nav-links">
        <Link to="/" className={isActive('/')}>Dashboard</Link>
        <Link to="/book" className={isActive('/book')}>Book Slot</Link>
        <Link to="/logs" className={isActive('/logs')}>Entry/Exit</Link>
        <Link to="/billing" className={isActive('/billing')}>Billing</Link>
      </div>
    </nav>
  );
};

export default Navbar;
