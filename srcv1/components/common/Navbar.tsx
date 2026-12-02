// CAMINHO: frontend/src/components/common/Navbar.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from './ThemeToggle';
import GlassCard from '../layout/GlassCard';
import logoGif from '../../assets/logona.png';
import { ArrowRightOnRectangleIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import avatarImg from '../../assets/avatar.jpg';

const Navbar: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  // Fecha o dropdown se clicar fora dele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="sticky top-0 z-70 p-4">
      <GlassCard className="flex items-center justify-between px-6 py-3">
        <Link to="/" className="flex items-center gap-2">
          <img
            src={logoGif}
            alt="Logo Mudondice"
            className="w-25 h-10 object-contain rounded-full"
          />
        </Link>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          {user ? (
            <div className="relative" ref={dropdownRef}>
              {/* Botão com o ícone do Avatar redondinho */}
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center focus:outline-none transition-transform active:scale-95"
                title="Perfil do Utilizador"
              >
                <img
                  src={avatarImg}
                  alt="Avatar"
                  className="w-10 h-10 rounded-full object-cover border-2 border-blue-500/50 shadow-md hover:border-blue-600 transition"
                />
              </button>

              {/* Caixinha com efeito premium (Dropdown) */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white/80 dark:bg-gray-900/90 backdrop-blur-xl border border-white/20 dark:border-gray-800 rounded-2xl shadow-2xl py-4 px-5 z-50 transform origin-top-right transition-all animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                    <img
                      src={avatarImg}
                      alt="Avatar"
                      className="w-12 h-12 rounded-full object-cover border border-blue-500/40"
                    />
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {profile?.full_name || 'Utilizador'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  
                  <div className="pt-3">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all duration-200 font-medium"
                    >
                      <ArrowRightOnRectangleIcon className="w-4 h-4" />
                      Terminar Sessão
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="text-blue-900 dark:text-blue-300 hover:underline">
                Entrar
              </Link>
              <Link to="/register" className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                Registar
              </Link>
            </>
          )}
        </div>
      </GlassCard>
    </nav>
  );
};

export default Navbar;