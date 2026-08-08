import { mandiLocations, districtCentroids } from './mandiLocations';

const parseDateString = (dateStr) => {
  if (!dateStr) return 0;
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
  }
  return new Date(dateStr).getTime();
};

export const fetchMarketsForCropDistrict = async (crop, district) => {
  try {
    const apiKey = import.meta.env.VITE_DATA_GOV_API_KEY;
    const resourceId = import.meta.env.VITE_DATA_GOV_RESOURCE_ID;
    
    const cleanCrop = crop.split(' /')[0].trim();
    const cleanDistrict = district.split(' /')[0].trim();

    if (!apiKey || !resourceId) {
      return [];
    }

    const url = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&filters[Commodity]=${cleanCrop}&filters[District]=${cleanDistrict}&sort[Arrival_Date]=desc&limit=20`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('API request failed');
    
    const data = await response.json();
    
    if (data.records && data.records.length > 0) {
      // Extract unique market names
      const markets = data.records.map(record => record.Market);
      const uniqueMarkets = [...new Set(markets)];
      return uniqueMarkets.sort();
    }
    
    return [];
  } catch (error) {
    console.error("Error fetching markets:", error);
    return [];
  }
};

export const fetchCropPrice = async (crop, district, market = null) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

  try {
    const apiKey = import.meta.env.VITE_DATA_GOV_API_KEY;
    const resourceId = import.meta.env.VITE_DATA_GOV_RESOURCE_ID;
    
    const cleanCrop = crop.split(' /')[0].trim();
    const cleanDistrict = district.split(' /')[0].trim();

    if (!apiKey || !resourceId) {
      console.warn("API Key or Resource ID is missing.");
      clearTimeout(timeoutId);
      return { marketPrice: null, market: null, date: null, error: "generic" };
    }

    let url = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&filters[Commodity]=${cleanCrop}&filters[District]=${cleanDistrict}&sort[Arrival_Date]=desc&limit=10`;
    
    if (market) {
      // Add exact market filter
      url += `&filters[Market]=${encodeURIComponent(market)}`;
    }
    
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) throw new Error('API request failed');
    
    const data = await response.json();
    
    if (data.records && data.records.length > 0) {
      // Safety net: explicitly sort by Arrival_Date descending
      data.records.sort((a, b) => parseDateString(b.Arrival_Date) - parseDateString(a.Arrival_Date));
      
      const bestMatch = data.records[0]; 
      const parsedLatest = parseDateString(bestMatch.Arrival_Date);
      const isStale = parsedLatest > 0 && (Date.now() - parsedLatest) > 30 * 24 * 60 * 60 * 1000;

      return {
        marketPrice: parseFloat(bestMatch.Modal_Price),
        market: bestMatch.Market,
        date: bestMatch.Arrival_Date,
        crop: cleanCrop,
        district: cleanDistrict,
        error: null,
        isStale
      };
    } else {
      return { 
        marketPrice: null, 
        market: null, 
        date: null, 
        crop: cleanCrop,
        district: cleanDistrict,
        error: "no_data",
        isStale: false
      };
    }
  } catch (error) {
    clearTimeout(timeoutId);
    console.error("Error fetching price:", error);
    if (error.name === 'AbortError' || error.message.includes('Failed to fetch') || error.message.includes('fetch') || error.name === 'TypeError') {
      return { marketPrice: null, market: null, date: null, error: "timeout" };
    }
    return { marketPrice: null, market: null, date: null, error: "generic" };
  }
};

const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const findBestMandi = async (crop, currentDistrict, currentPrice) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  const TRANSPORT_COST_PER_KM = 5; // ₹5 per km per quintal

  try {
    const apiKey = import.meta.env.VITE_DATA_GOV_API_KEY;
    const resourceId = import.meta.env.VITE_DATA_GOV_RESOURCE_ID;
    
    if (!crop || !currentDistrict) {
      clearTimeout(timeoutId);
      return null;
    }

    const cleanCrop = crop.split(' /')[0].trim();
    const cleanDistrict = currentDistrict.split(' /')[0].trim();

    if (!apiKey || !resourceId) {
      clearTimeout(timeoutId);
      return null;
    }

    // Fetch all matching market records for the crop across West Bengal
    const url = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&filters[Commodity]=${cleanCrop}&filters[State]=West%20Bengal&sort[Arrival_Date]=desc&limit=50`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    
    if (!data.records || data.records.length === 0) return null;

    // Sort by date descending
    data.records.sort((a, b) => parseDateString(b.Arrival_Date) - parseDateString(a.Arrival_Date));
    
    // Pick only the most recent record per market
    const seenMarkets = new Set();
    const recentRecords = [];
    data.records.forEach(record => {
      if (!seenMarkets.has(record.Market)) {
        seenMarkets.add(record.Market);
        recentRecords.push(record);
      }
    });

    // Use default coordinates if district not explicitly found
    const sourceCentroid = districtCentroids[cleanDistrict] || { lat: 23.5, lng: 88.0 };
    
    let bestMandi = null;
    let highestNetPrice = -Infinity;

    recentRecords.forEach(record => {
      const mandiPrice = parseFloat(record.Modal_Price);
      if (isNaN(mandiPrice)) return;

      // Exclude same district to ensure we're looking at alternatives
      if (record.District === cleanDistrict) return;

      // Fuzzy match market from mandiLocations (name or fallback to district)
      const mandiLoc = mandiLocations.find(m => 
        record.Market.toLowerCase().includes(m.name.split(' ')[0].toLowerCase()) ||
        m.name.toLowerCase().includes(record.Market.toLowerCase()) ||
        m.district === record.District
      );

      if (!mandiLoc) return;

      const distance = haversineDistance(sourceCentroid.lat, sourceCentroid.lng, mandiLoc.lat, mandiLoc.lng);
      const transportCost = distance * TRANSPORT_COST_PER_KM;
      
      const netPrice = mandiPrice - transportCost;

      if (netPrice > highestNetPrice) {
        highestNetPrice = netPrice;
        bestMandi = {
          marketName: record.Market,
          district: record.District,
          rawPrice: mandiPrice,
          distance: distance,
          transportCost: transportCost,
          netPrice: netPrice,
          priceDifference: mandiPrice - currentPrice
        };
      }
    });

    return bestMandi;

  } catch (error) {
    clearTimeout(timeoutId);
    console.error("Error finding best mandi:", error);
    return null;
  }
};
