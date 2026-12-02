// CAMINHO: frontend/src/components/common/ThemeToggle.tsx
import React from 'react';
import { useTheme } from '../../hooks/useTheme';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full glass hover:bg-white/40 dark:hover:bg-gray-700/40 transition"
      aria-label="Alternar tema"
    >
      {theme === 'light' ? (
        <MoonIcon className="h-5 w-5 text-blue-900" />
      ) : (
        <SunIcon className="h-5 w-5 text-yellow-300" />
      )}
    </button>
  );
};

export default ThemeToggle;