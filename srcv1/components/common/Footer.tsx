// CAMINHO: frontend/src/components/common/Footer.tsx
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="py-6 text-center text-sm text-gray-600 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
      <p>© {new Date().getFullYear()} Mudondice • Moçambique</p>
    </footer>
  );
};

export default Footer;