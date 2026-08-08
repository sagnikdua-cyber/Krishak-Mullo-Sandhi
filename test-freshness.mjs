import fs from 'fs';

// Mock Vite's import.meta.env by parsing .env manually
const envFile = fs.readFileSync('.env', 'utf-8');
const envVars = {};
envFile.split('\n').forEach(line => {
  const [key, ...value] = line.split('=');
  if (key && value.length > 0) {
    envVars[key.trim()] = value.join('=').trim();
  }
});

const apiKey = envVars.VITE_DATA_GOV_API_KEY;
const resourceId = envVars.VITE_DATA_GOV_RESOURCE_ID;

const parseDateString = (dateStr) => {
  if (!dateStr) return 0;
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
  }
  return new Date(dateStr).getTime();
};

async function testFreshness() {
  console.log("=== Testing Potato in Hooghly ===");
  
  const rawUrl = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&filters[Commodity]=Potato&filters[District]=Hooghly&sort[Arrival_Date]=desc&limit=10`;
  
  console.log(`Fetching RAW API: ${rawUrl}`);
  const rawRes = await fetch(rawUrl);
  const rawData = await rawRes.json();
  
  console.log(`Raw API returned ${rawData.records?.length || 0} records.`);
  if (rawData.records && rawData.records.length > 0) {
    console.log("Date range in raw response (Top 5):");
    rawData.records.slice(0, 5).forEach((r, i) => {
      console.log(`  [${i}] Date: ${r.Arrival_Date} | Price: ₹${r.Modal_Price} | Market: ${r.Market}`);
    });
    
    // Test our sorting logic
    rawData.records.sort((a, b) => parseDateString(b.Arrival_Date) - parseDateString(a.Arrival_Date));
    
    const bestMatch = rawData.records[0];
    const parsedLatest = parseDateString(bestMatch.Arrival_Date);
    const isStale = parsedLatest > 0 && (Date.now() - parsedLatest) > 30 * 24 * 60 * 60 * 1000;
    
    console.log("\nAfter JS sorting and staleness check:");
    console.log(`Picked Date: ${bestMatch.Arrival_Date}`);
    console.log(`isStale flag: ${isStale}`);
  }

  console.log("\n=== Testing synthetic old date to verify staleness flag ===");
  const oldData = { records: [{ Arrival_Date: "01/01/2014", Modal_Price: "1000", Market: "Test Market" }] };
  const bestOld = oldData.records[0];
  const parsedLatestOld = parseDateString(bestOld.Arrival_Date);
  const isStaleOld = parsedLatestOld > 0 && (Date.now() - parsedLatestOld) > 30 * 24 * 60 * 60 * 1000;
  
  console.log(`Synthetic Date: ${bestOld.Arrival_Date}`);
  console.log(`isStale flag: ${isStaleOld}`);
  if (isStaleOld) {
      console.log("SUCCESS: isStale is true! The freshness warning will show.");
  }
}

testFreshness();
