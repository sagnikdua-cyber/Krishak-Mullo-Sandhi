import React from 'react';

const LanguageToggle = ({ lang, setLang }) => {
  return (
    <div className="flex bg-black/20 backdrop-blur-sm rounded-full p-1 shadow-inner border border-white/10">
      <button 
        onClick={() => setLang('bn')}
        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all duration-300 ease-in-out ${lang === 'bn' ? 'bg-white text-primary shadow-sm scale-100' : 'text-white/80 hover:text-white hover:bg-white/10 scale-95 hover:scale-100'}`}
      >
        বাংলা
      </button>
      <button 
        onClick={() => setLang('en')}
        className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all duration-300 ease-in-out ${lang === 'en' ? 'bg-white text-primary shadow-sm scale-100' : 'text-white/80 hover:text-white hover:bg-white/10 scale-95 hover:scale-100'}`}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageToggle;
