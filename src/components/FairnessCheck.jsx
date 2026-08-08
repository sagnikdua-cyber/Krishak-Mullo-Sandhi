import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Calculator } from 'lucide-react';
import { translations } from '../utils/translations';

const FairnessCheck = ({ lang, marketPrice }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [offer, setOffer] = useState('');
  const [verdict, setVerdict] = useState(null);
  
  const t = translations[lang];

  // Local translations for missing keys
  const localT = {
    bn: { 
      placeholder: 'যেমন: 1050', 
      more: 'বেশি',
      less: 'কম',
      same: 'বাজার দরের সমান'
    },
    en: { 
      placeholder: 'e.g. 1050', 
      more: 'more',
      less: 'less',
      same: 'Exactly the market price'
    }
  };
  const lt = localT[lang];

  const handleCheck = (e) => {
    e.preventDefault();
    if (!offer || !marketPrice) return;
    
    const offeredPrice = parseFloat(offer);
    const diffValue = offeredPrice - marketPrice;
    const diffPercent = (diffValue / marketPrice) * 100;
    
    let type = 'green';
    let msg = '';

    if (diffPercent > -5) {
      type = 'green';
      msg = t.verdictFair;
    } else if (diffPercent <= -5 && diffPercent >= -15) {
      type = 'amber';
      msg = t.verdictSlightlyLow;
    } else {
      type = 'red';
      msg = t.verdictVeryLow;
    }

    setVerdict({
      type,
      msg,
      diffValue: Math.abs(diffValue),
      isMore: diffValue > 0,
      isSame: diffValue === 0
    });
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-md">
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-5 md:p-6 flex items-center justify-between bg-gray-50/50 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 text-primary p-2 rounded-xl">
            <Calculator size={22} />
          </div>
          <h3 className="text-lg font-bold text-gray-800 text-left">{t.fairnessToggle}</h3>
        </div>
        <ChevronDown className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      <div 
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="p-5 md:p-6 border-t border-gray-100 bg-white">
            <form onSubmit={handleCheck} className="flex flex-col md:flex-row gap-4 items-end mb-6">
              <div className="flex-1 w-full">
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t.offerInputLabel}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                  <input 
                    type="number" 
                    value={offer} 
                    onChange={(e) => setOffer(e.target.value)}
                    placeholder={lt.placeholder}
                    className="w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all duration-200"
                  />
                </div>
              </div>
              <button 
                type="submit"
                disabled={!offer}
                className="w-full md:w-auto px-8 py-3 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shadow-sm active:scale-95"
              >
                {t.checkFairness}
              </button>
            </form>

            {verdict && (
              <div className={`p-5 rounded-2xl border ${
                verdict.type === 'green' ? 'bg-green-50 border-green-200 text-green-800' :
                verdict.type === 'amber' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                'bg-red-50 border-red-200 text-red-800'
              } animate-fade-in`}>
                <div className="font-bold text-lg mb-1">
                  {verdict.msg}
                </div>
                <div className="text-sm opacity-90 font-medium flex items-center gap-1 mt-2">
                  {verdict.isSame ? (
                    <span>{lt.same}</span>
                  ) : (
                    <span>
                      {t.priceDifference} <strong className="font-extrabold bg-white/50 px-2 py-0.5 rounded-md mx-1">₹{verdict.diffValue.toFixed(0)}</strong> {verdict.isMore ? lt.more : lt.less}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FairnessCheck;
