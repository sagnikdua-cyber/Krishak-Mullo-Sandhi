import React from 'react';
import { MapPin } from 'lucide-react';
import { translations } from '../utils/translations';

const NearestMandiCard = ({ lang, bestMandi, crop }) => {
  const t = translations[lang];

  if (!bestMandi) return null;

  const netGain = (bestMandi.priceDifference - bestMandi.transportCost).toFixed(0);
  const cleanCrop = crop ? crop.split(' /')[0].trim() : '';

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <MapPin size={20} className="text-accent" />
        {t.nearestMandiTitle} - {cleanCrop}
      </h3>
      
      <div className="p-4 border border-gray-100 rounded-xl bg-gray-50 transition-all duration-300 hover:shadow-md">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 gap-2">
          <div>
            <h4 className="font-semibold text-primary text-base md:text-lg">{bestMandi.marketName} ({bestMandi.district})</h4>
            <p className="text-sm text-gray-500 font-medium">{bestMandi.distance.toFixed(1)} km {t.distance}</p>
          </div>
          <div className="sm:text-right">
            <span className="block font-black text-xl text-gray-800">₹{bestMandi.rawPrice}</span>
          </div>
        </div>
        <div className="text-sm text-gray-600 mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
          <span>{t.estimatedGain}:</span> 
          <span className={`font-bold text-base ${netGain > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {netGain > 0 ? '+' : ''}₹{netGain} / quintal
          </span>
        </div>
      </div>
    </div>
  );
};

export default NearestMandiCard;
