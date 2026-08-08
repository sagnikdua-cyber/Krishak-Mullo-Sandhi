import fs from 'fs';

const apiKey = process.env.VITE_DATA_GOV_API_KEY;
const resourceId = process.env.VITE_DATA_GOV_RESOURCE_ID;

async function fetchMarketsForCropDistrict(crop, district) {
    const url = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&filters[Commodity]=${crop}&filters[District]=${district}`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.records && data.records.length > 0) {
      const markets = data.records.map(record => record.Market);
      return [...new Set(markets)].sort();
    }
    return [];
}

async function fetchCropPrice(crop, district, market = null) {
    let url = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&filters[Commodity]=${crop}&filters[District]=${district}`;
    if (market) url += `&filters[Market]=${encodeURIComponent(market)}`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.records && data.records.length > 0) {
      return parseFloat(data.records[0].Modal_Price);
    }
    return null;
}

async function runTests() {
    console.log("TEST 1: Fetching markets for Potato in Hooghly...");
    const markets = await fetchMarketsForCropDistrict('Potato', 'Hooghly');
    console.log(`Markets found: ${markets.length}`, markets);
    
    if (markets.length >= 2) {
        console.log(`\nTEST 2: Fetching prices for specific markets: ${markets[0]} vs ${markets[1]}`);
        const price1 = await fetchCropPrice('Potato', 'Hooghly', markets[0]);
        const price2 = await fetchCropPrice('Potato', 'Hooghly', markets[1]);
        console.log(`Price in ${markets[0]}: ${price1}`);
        console.log(`Price in ${markets[1]}: ${price2}`);
        if (price1 !== price2) {
            console.log("-> SUCCESS: Prices differ, specific market filter works!");
        } else {
            console.log("-> NOTE: Prices are exactly the same. Testing a third market if available...");
            if (markets.length >= 3) {
                const price3 = await fetchCropPrice('Potato', 'Hooghly', markets[2]);
                console.log(`Price in ${markets[2]}: ${price3}`);
            }
        }
    } else {
        console.log("Not enough markets to compare prices.");
    }

    console.log("\nTEST 3: Fetching markets for a rare combo (Wheat in Howrah)...");
    const rareMarkets = await fetchMarketsForCropDistrict('Wheat', 'Howrah');
    console.log(`Markets found: ${rareMarkets.length}`);
    
    if (rareMarkets.length === 0) {
        console.log("-> SUCCESS: Fallback scenario triggered correctly.");
        console.log("Attempting fallback price fetch (no market)...");
        const fallbackPrice = await fetchCropPrice('Wheat', 'Howrah');
        console.log(`Fallback price: ${fallbackPrice}`);
    }
}

runTests();
