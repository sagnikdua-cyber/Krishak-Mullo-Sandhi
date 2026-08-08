import React from 'react';
import { cropAverages } from '../utils/cropAverages';
import { translations } from '../utils/translations';

const RecommendationBanner = ({ lang, price, crop }) => {
  const t = translations[lang];

  // Normalize crop key for lookup
  let cropKey = '';
  if (crop && crop !== '--') {
    cropKey = crop.split(' /')[0].trim().toLowerCase();
  }

  const averagePrice = cropAverages[cropKey];

  // Default to favorable if no average is found or price is invalid
  let isFavorable = true; 
  if (price && price !== '--' && averagePrice) {
    isFavorable = parseFloat(price) >= averagePrice;
  }

  const content = {
    sell: {
      text: t.sellNow,
      color: 'bg-green-50 text-green-700 border-green-200'
    },
    hold: {
      text: t.holdAdvice,
      color: 'bg-amber-50 text-amber-700 border-amber-200'
    }
  };

  const current = isFavorable ? content.sell : content.hold;

  return (
    <div className={`p-4 rounded-xl border ${current.color} font-bold shadow-sm text-center transition-colors duration-300`}>
      {current.text}
    </div>
  );
};

export default RecommendationBanner;
