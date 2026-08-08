import React from 'react';
import LanguageToggle from './LanguageToggle';
import { translations } from '../utils/translations';

const Header = ({ lang, setLang }) => {
  const t = translations[lang];
  return (
    <header className="bg-gradient-to-r from-primary via-green-800 to-primary text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-5 flex justify-between items-center transition-all duration-300">
        <div className="flex flex-col">
          <h1 className="text-3xl font-extrabold tracking-tight drop-shadow-sm">
            {t.appName}
          </h1>
          <p className="text-sm md:text-base opacity-90 text-accent font-semibold mt-1 tracking-wide">
            {t.tagline}
          </p>
        </div>
        <LanguageToggle lang={lang} setLang={setLang} />
      </div>
    </header>
  );
};

export default Header;
