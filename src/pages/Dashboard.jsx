import React, { useState } from 'react';
import Header from '../components/Header';
import CropDistrictForm from '../components/CropDistrictForm';
import PriceCard from '../components/PriceCard';
import FairnessCheck from '../components/FairnessCheck';
import NearestMandiCard from '../components/NearestMandiCard';
import { fetchCropPrice, findBestMandi } from '../utils/api';
import { translations } from '../utils/translations';

function Dashboard() {
  const [lang, setLang] = useState('bn'); // 'bn' or 'en'
  const [formData, setFormData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (searchParams) => {
    setIsLoading(true);
    
    // Call the data.gov.in API
    const result = await fetchCropPrice(searchParams.crop, searchParams.district, searchParams.market);
    
    const marketPrice = result.marketPrice || 1500; // Fallback price for UI demonstration if no data
    
    // Find the best alternative mandi
    const bestMandi = await findBestMandi(searchParams.crop, searchParams.district, marketPrice);
    
    // Combine form data with API results
    setFormData({
      ...searchParams, 
      apiData: result,
      marketPrice: marketPrice,
      bestMandi: bestMandi
    });
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen">
      <Header lang={lang} setLang={setLang} />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        <CropDistrictForm lang={lang} onSearch={handleSearch} />
        
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-emerald-500/30 border-t-amber-500 rounded-full animate-spin mb-5 shadow-[0_0_15px_rgba(16,185,129,0.3)]"></div>
            <p className="text-emerald-800 font-bold animate-pulse tracking-wide text-lg">
              {translations[lang].loading}
            </p>
          </div>
        )}

        {formData && !isLoading && (
          <div className="space-y-6 animate-fade-in">
            {formData.apiData?.error && (
              <div className="bg-red-50 border border-red-100 text-red-800 p-5 rounded-2xl shadow-sm text-center animate-fade-in">
                <p className="font-bold text-sm md:text-base flex items-center justify-center gap-2">
                   <span className="text-xl">⚠️</span>
                   {formData.apiData.error === "timeout"
                      ? translations[lang].errorTimeout
                      : formData.apiData.error === "no_data" 
                        ? translations[lang].errorNoData 
                        : translations[lang].errorGeneric}
                </p>
              </div>
            )}
            <PriceCard lang={lang} data={formData} apiData={formData.apiData} />
            <FairnessCheck lang={lang} marketPrice={formData.marketPrice} />
            {formData.bestMandi && (
              <NearestMandiCard lang={lang} bestMandi={formData.bestMandi} crop={formData.crop} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
