import React from 'react';
import { MapPin, Calendar, TrendingUp } from 'lucide-react';
import RecommendationBanner from './RecommendationBanner';
import { translations } from '../utils/translations';

const PriceCard = ({ lang, data, apiData }) => {
  const t = translations[lang];

  // Safely extract values with fallbacks
  const price = apiData?.marketPrice || data?.marketPrice || '--';
  const cropName = data?.crop || '--';
  const districtName = apiData?.district || data?.district || '--';
  const marketName = apiData?.market || data?.market || 'General District Average';
  const arrivalDate = apiData?.date || new Date().toLocaleDateString('en-GB');

  const isStale = apiData?.isStale;

  return (
    <div className="relative group rounded-3xl overflow-hidden shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-white">
      <div className="p-6 md:p-8 relative z-10">
        
        {/* Top Section: Title & Crop Name */}
        <div className="mb-4">
          <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">
            {lang === 'bn' ? 'সরকারি বাজার দর' : 'Govt. Market Price'}
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">{cropName}</h2>
        </div>
        
        {/* Middle Section: Price in Gold/Amber with Trend Arrow */}
        <div className="flex items-center gap-3 my-6">
          <TrendingUp size={32} className="text-amber-500 animate-bounce" />
          <div className="flex items-baseline gap-2">
            <span className="text-5xl md:text-6xl font-black text-amber-500">
              ₹{price}
            </span>
            <span className="text-lg text-gray-400 font-medium">/ {t.priceCardPerQuintal}</span>
          </div>
        </div>
        
        {/* Bottom Section: Market Name and Date in smaller gray text */}
        <div className="flex flex-col gap-2 mt-6">
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <MapPin size={16} />
            <span>{districtName}, {marketName}</span>
          </div>
          <div className="flex flex-col text-gray-500 text-sm">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>{t.priceCardDate}: {arrivalDate}</span>
            </div>
            {isStale && (
              <div className="text-amber-600 text-xs mt-1 ml-6 font-medium">
                {lang === 'bn' 
                  ? `সর্বশেষ আপডেট: ${arrivalDate} — আরও সাম্প্রতিক তথ্য উপলব্ধ নেই`
                  : `Last updated: ${arrivalDate} — no more recent data available`}
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-6">
          <RecommendationBanner lang={lang} price={price} crop={cropName} />
        </div>
      </div>
    </div>
  );
};

export default PriceCard;
