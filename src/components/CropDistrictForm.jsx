import React, { useState, useEffect } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { fetchMarketsForCropDistrict } from '../utils/api';
import { translations } from '../utils/translations';

const CropDistrictForm = ({ lang, onSearch }) => {
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedMarket, setSelectedMarket] = useState('');
  
  const [availableMarkets, setAvailableMarkets] = useState([]);
  const [isFetchingMarkets, setIsFetchingMarkets] = useState(false);
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);

  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');

  const t = translations[lang];

  const crops = [
    { id: 'rice', label: 'Rice / ধান' },
    { id: 'potato', label: 'Potato / আলু' },
    { id: 'jute', label: 'Jute / পাট' },
    { id: 'wheat', label: 'Wheat / গম' },
    { id: 'mustard', label: 'Mustard / সরিষা' }
  ];

  const districts = [
    'Hooghly / হুগলী',
    'Burdwan / বর্ধমান',
    'Nadia / নদীয়া',
    'Murshidabad / মুর্শিদাবাদ',
    'Malda / মালদহ',
    'North 24 Parganas / উত্তর ২৪ পরগনা',
    'South 24 Parganas / দক্ষিণ ২৪ পরগনা',
    'Bankura / বাঁকুড়া',
    'Purulia / পুরুলিয়া',
    'Howrah / হাওড়া',
    'Birbhum / বীরভূম'
  ];

  useEffect(() => {
    const fetchMarkets = async () => {
      if (selectedCrop && selectedDistrict) {
        setIsFetchingMarkets(true);
        setHasAttemptedFetch(false);
        setSelectedMarket(''); 
        
        const markets = await fetchMarketsForCropDistrict(selectedCrop, selectedDistrict);
        setAvailableMarkets(markets);
        setHasAttemptedFetch(true);
        setIsFetchingMarkets(false);
      } else {
        setAvailableMarkets([]);
        setSelectedMarket('');
        setHasAttemptedFetch(false);
      }
    };
    
    fetchMarkets();
  }, [selectedCrop, selectedDistrict]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (isFormValid) {
      onSearch({ 
        crop: selectedCrop, 
        district: selectedDistrict, 
        market: selectedMarket || null 
      });
    }
  };

  const isFormValid = selectedCrop !== '' && selectedDistrict !== '' && 
    (availableMarkets.length === 0 || selectedMarket !== '');

  const showFallbackMessage = hasAttemptedFetch && availableMarkets.length === 0;

  // Web Speech API Logic
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const isVoiceSupported = !!SpeechRecognition;

  const startListening = () => {
    if (!isVoiceSupported) return;
    
    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'bn' ? 'bn-IN' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceFeedback(t.listening);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      let matchedCrop = null;
      let matchedDistrict = null;

      // Fuzzy match crop
      crops.forEach(c => {
        const parts = c.label.toLowerCase().split(' / ');
        if (transcript.includes(parts[0]) || transcript.includes(parts[1])) {
          matchedCrop = c.label;
        }
      });

      // Fuzzy match district
      districts.forEach(d => {
        const parts = d.toLowerCase().split(' / ');
        if (transcript.includes(parts[0]) || transcript.includes(parts[1])) {
          matchedDistrict = d;
        }
      });

      if (matchedCrop) setSelectedCrop(matchedCrop);
      if (matchedDistrict) setSelectedDistrict(matchedDistrict);

      if (!matchedCrop && !matchedDistrict) {
        setVoiceFeedback(t.voiceNotUnderstood);
      } else {
        setVoiceFeedback('');
      }
    };

    recognition.onerror = () => {
      setVoiceFeedback(t.voiceNotUnderstood);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setTimeout(() => setVoiceFeedback(''), 3000);
    };

    recognition.start();
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl shadow-green-900/5 border border-green-50">
      
      {!isVoiceSupported && (
        <div className="mb-4 flex items-center gap-2 text-orange-600 bg-orange-50 p-3 rounded-lg text-sm">
          <AlertCircle size={16} />
          {t.voiceNotSupported}
        </div>
      )}

      {voiceFeedback && (
        <div className={`mb-4 flex items-center justify-center p-3 rounded-lg text-sm font-bold transition-all duration-300 ${
          isListening ? 'bg-green-100 text-green-800 animate-pulse' : 'bg-red-50 text-red-800'
        }`}>
          {isListening ? <Mic size={18} className="mr-2 animate-bounce" /> : <MicOff size={18} className="mr-2" />}
          {voiceFeedback}
        </div>
      )}

      <form onSubmit={handleSearch} className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row gap-6 items-end">
          <div className="w-full relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.selectCrop}</label>
            <div className="flex gap-2">
              <select 
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="w-full border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none p-3 border transition-all duration-200 appearance-none cursor-pointer"
              >
                <option value="" disabled>{t.selectCrop}...</option>
                {crops.map(crop => (
                  <option key={crop.id} value={crop.label}>{crop.label}</option>
                ))}
              </select>
              {isVoiceSupported && (
                <button 
                  type="button" 
                  onClick={startListening}
                  className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 flex-shrink-0 border active:scale-95 ${
                    isListening ? 'bg-primary text-white border-primary shadow-lg scale-105' : 'bg-green-50 hover:bg-green-100 text-primary border-green-100 hover:shadow-md'
                  }`} 
                  title={t.micTooltip}
                >
                  <Mic size={22} className={isListening ? 'animate-pulse' : ''} />
                </button>
              )}
            </div>
          </div>
          <div className="w-full">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.selectDistrict}</label>
            <select 
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none p-3 border transition-all duration-200 appearance-none cursor-pointer"
            >
              <option value="" disabled>{t.selectDistrict}...</option>
              {districts.map(dist => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Third Row: Market Dropdown + Buttons */}
        <div className="flex flex-col md:flex-row gap-6 items-end">
          <div className="w-full relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t.priceCardMarket}</label>
            
            {showFallbackMessage ? (
              <div className="p-3 bg-orange-50 border border-orange-100 rounded-xl text-sm text-orange-800">
                {lang === 'bn' ? 'এই জেলার জন্য নির্দিষ্ট বাজার পাওয়া যায়নি, জেলার সাধারণ দাম দেখানো হবে।' : 'No specific markets found for this district, showing general district price.'}
              </div>
            ) : (
              <select 
                value={selectedMarket}
                onChange={(e) => setSelectedMarket(e.target.value)}
                disabled={!selectedCrop || !selectedDistrict || isFetchingMarkets || availableMarkets.length === 0}
                className="w-full border-gray-200 rounded-xl bg-gray-50/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none p-3 border transition-all duration-200 appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <option value="" disabled>
                  {isFetchingMarkets ? (lang === 'bn' ? 'বাজার খোঁজা হচ্ছে...' : 'Fetching markets...') : t.priceCardMarket + '...'}
                </option>
                {availableMarkets.map(market => (
                  <option key={market} value={market}>{market}</option>
                ))}
              </select>
            )}
            {isFetchingMarkets && (
              <div className="absolute right-3 top-[38px] w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
          
          <div className="flex gap-3 w-full md:w-auto pt-2 md:pt-0">
            <button 
              type="submit" 
              disabled={!isFormValid}
              className={`w-full md:w-auto px-10 h-12 font-bold rounded-xl transition-all duration-300 shadow-sm flex items-center justify-center whitespace-nowrap
                ${isFormValid 
                  ? 'bg-primary hover:bg-green-800 text-white hover:shadow-lg hover:-translate-y-0.5 active:scale-95' 
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'}`}
            >
              {t.checkPrice}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CropDistrictForm;
