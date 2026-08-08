import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const BEAT_TEXTS = [
  {
    textBn: 'প্রতিটি ফসল শুরু হয় পরিশ্রম দিয়ে',
    textEn: 'Every harvest begins with hard work',
  },
  {
    textBn: 'সঠিক দাম জানুন, মুহূর্তেই',
    textEn: 'Know your fair price, instantly',
  },
  {
    textBn: 'আত্মবিশ্বাসের সাথে বিক্রি করুন',
    textEn: 'Sell with confidence, not doubt',
  },
  {
    textBn: 'কারণ প্রতিটি ফসল তার সঠিক মূল্যের যোগ্য',
    textEn: 'Because every harvest deserves its true worth',
  }
];

const pad = (num) => String(num).padStart(3, '0');

export default function StoryScroll() {
  const [lang, setLang] = useState('bn');
  const [loadedImages, setLoadedImages] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const currentFrameRef = useRef(0);

  useEffect(() => {
    let isCancelled = false;
    const folders = ['beat1_frames', 'beat2_frames', 'beat3_frames', 'beat4_frames'];
    const totalFrames = 160; // 40 per folder
    let loadedCount = 0;
    const imagesCache = [];

    const loadAllImages = async () => {
      for (let folderIdx = 0; folderIdx < folders.length; folderIdx++) {
        const folder = folders[folderIdx];
        for (let i = 1; i <= 40; i++) {
          if (isCancelled) return;
          
          const src = `/${folder}/ezgif-frame-${pad(i)}.jpg`;
          const img = new Image();
          
          await new Promise((resolve) => {
            img.onload = () => {
              imagesCache.push(img);
              loadedCount++;
              setLoadingProgress(Math.round((loadedCount / totalFrames) * 100));
              resolve();
            };
            img.onerror = () => {
              console.error(`Failed to load ${src}`);
              imagesCache.push(null);
              loadedCount++;
              setLoadingProgress(Math.round((loadedCount / totalFrames) * 100));
              resolve();
            };
            img.src = src;
          });
        }
      }
      
      if (!isCancelled) {
        setLoadedImages(imagesCache);
        setIsLoaded(true);
      }
    };

    loadAllImages();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded || loadedImages.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let lastTime = performance.now();
    const fps = 8; // Slightly faster speed
    const interval = 1000 / fps;

    const render = (time) => {
      if (time - lastTime >= interval) {
        currentFrameRef.current = (currentFrameRef.current + 1) % loadedImages.length;
        lastTime = time;
        
        // Update active beat for text syncing based on which set of 40 frames we are in
        const newBeat = Math.floor(currentFrameRef.current / 40);
        setActiveBeat(newBeat);
      }

      const img = loadedImages[currentFrameRef.current];
      if (img) {
        // Handle devicePixelRatio and resize
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        // Only resize canvas if its size changed to avoid flicker
        if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
          canvas.width = rect.width * dpr;
          canvas.height = rect.height * dpr;
          ctx.scale(dpr, dpr);
        }
        
        // "cover" fit
        const hRatio = rect.width / img.width;
        const vRatio = rect.height / img.height;
        const ratio = Math.max(hRatio, vRatio);
        
        const centerShift_x = (rect.width - img.width * ratio) / 2;
        const centerShift_y = (rect.height - img.height * ratio) / 2;
        
        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.drawImage(img, 0, 0, img.width, img.height,
           centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
      }
         
      animationFrameId = requestAnimationFrame(render);
    };

    render(performance.now());

    return () => cancelAnimationFrame(animationFrameId);
  }, [isLoaded, loadedImages]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-block w-16 h-16 border-4 border-[#2D5A3D]/30 border-t-[#D4A24C] rounded-full animate-spin mb-6 shadow-[0_0_15px_rgba(45,90,61,0.2)]"></div>
          <h2 className={`text-2xl font-bold text-[#2D5A3D] ${lang === 'bn' ? 'font-bengali' : 'font-sans'} animate-pulse`}>
            {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'}
          </h2>
          <div className="w-64 h-2 bg-[#2D5A3D]/10 rounded-full mt-6 mx-auto overflow-hidden">
            <div 
              className="h-full bg-[#D4A24C] transition-all duration-300 ease-out" 
              style={{ width: `${loadingProgress}%` }}
            ></div>
          </div>
        </div>
      </div>
    );
  }

  const activeText = BEAT_TEXTS[activeBeat];

  return (
    <div className="bg-[#FDFBF7] h-screen w-full overflow-hidden relative flex flex-col">
      {/* Language Toggle */}
      <div className="absolute top-6 right-6 z-50">
        <div className="bg-white/90 backdrop-blur-md border border-[#2D5A3D]/20 rounded-full p-1 shadow-md flex">
          <button
            onClick={() => setLang('bn')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
              lang === 'bn' 
                ? 'bg-[#2D5A3D] text-white' 
                : 'text-[#2D5A3D] hover:bg-[#2D5A3D]/10'
            }`}
          >
            বাংলা
          </button>
          <button
            onClick={() => setLang('en')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
              lang === 'en' 
                ? 'bg-[#2D5A3D] text-white' 
                : 'text-[#2D5A3D] hover:bg-[#2D5A3D]/10'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0" />

      {/* Text Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-6 pt-0 md:pt-0 pb-32 z-10">
        <div className="flex-1 flex items-center justify-center max-w-4xl w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeBeat}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="bg-white/30 backdrop-blur-sm px-8 py-5 rounded-3xl text-center shadow-sm border border-white/20"
            >
              <h2 className={`text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#2D5A3D] drop-shadow-md ${lang === 'bn' ? 'font-bengali' : 'font-sans'}`}>
                {lang === 'bn' ? activeText.textBn : activeText.textEn}
              </h2>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Fixed CTA Button at bottom center */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center z-40 pointer-events-auto">
        <button 
          onClick={() => navigate('/app')}
          className={`bg-[#D4A24C] hover:bg-[#c2913b] text-white px-12 py-5 rounded-full text-2xl font-bold shadow-[0_10px_25px_rgba(212,162,76,0.4)] transition-all hover:scale-105 active:scale-95 border-2 border-white/20 ${lang === 'bn' ? 'font-bengali' : 'font-sans'}`}
        >
          {lang === 'bn' ? 'শুরু করুন' : 'Get Started'}
        </button>
      </div>
    </div>
  );
}
