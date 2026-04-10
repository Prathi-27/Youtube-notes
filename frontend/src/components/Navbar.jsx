import { Link, useNavigate } from 'react-router-dom';
import { LogOut, PlaySquare } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
    window.location.reload();
  };

  return (
    <nav className="bg-white shadow">
      <div className="container mx-auto px-4 max-w-4xl flex justify-between h-16 items-center">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-800 dark:text-white">
          <PlaySquare className="text-red-500" />
          YT Notes
        </Link>
        <div className="flex gap-4 items-center">
          <ThemeToggle />
          {token && (
            <>
              <Link to="/notes" className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 px-3 py-1 rounded transition-colors text-sm font-medium">My Notes</Link>
              <button onClick={handleLogout} className="text-red-600 hover:text-red-700 dark:text-red-400 flex items-center gap-1.5 font-medium transition-colors text-sm">
                <LogOut size={16} /> Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
