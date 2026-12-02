import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from './ThemeToggle';
import logo from '../../assets/logona.png';
import avatarImg from '../../assets/avatar.jpg';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-xs font-bold uppercase tracking-widest transition ${
    isActive ? 'bg-fg text-bg' : 'opacity-60 hover:opacity-100'
  }`;

const Navbar = () => {
  const { user, profile, isTeacher, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = async () => {
    await signOut();
    setOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-3 z-40 mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-6xl rounded-full border border-line bg-[var(--nav-bg)] shadow-lg backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center">
            <img src={logo} alt="Mudondice" className="h-9 w-auto object-contain" />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={linkClass}>Início</NavLink>
            <NavLink to="/about" className={linkClass}>Sobre</NavLink>
            {user && <NavLink to="/dashboard" className={linkClass}>Painel</NavLink>}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen((v) => !v)}
                className="flex items-center rounded-full ring-2 ring-transparent transition hover:ring-brand-500/40"
                aria-label="Menu do utilizador"
                aria-expanded={open}
              >
                <img src={avatarImg} alt="" className="h-9 w-9 rounded-full object-cover" />
              </button>

              {open && (
                <div className="animate-in absolute right-0 mt-3 w-72 origin-top-right card p-2">
                  <div className="flex items-center gap-3 p-3">
                    <img src={avatarImg} alt="" className="h-11 w-11 rounded-full object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{profile?.full_name || 'Utilizador'}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <span className={`badge mt-1 ${isTeacher ? 'badge-success' : 'badge-brand'}`}>
                        {isTeacher ? 'Professor' : 'Estudante'}
                      </span>
                    </div>
                  </div>
                  <div className="my-1 border-t border-line" />
                  <Link
                    to="/dashboard"
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg md:hidden"
                  >
                    Painel
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                  >
                    <ArrowRightOnRectangleIcon className="h-4 w-4" />
                    Terminar sessão
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Entrar</Link>
              <Link to="/register" className="btn-primary">Registar</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
