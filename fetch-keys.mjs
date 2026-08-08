import fs from 'fs';

const apiKey = "579b464db66ec23bdd00000118c1589475dd4ec050e84fde1ba231e9";
const resourceId = "35985678-0d79-46b4-9ed6-6f13308a1d24";

async function fetchKeys() {
    const url = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&limit=1`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.records && data.records.length > 0) {
            console.log("Keys available in record:", Object.keys(data.records[0]));
            console.log("First record:", data.records[0]);
        } else {
            console.log("No records found.", data);
        }
    } catch (e) {
        console.error("Fetch failed", e);
    }
}
fetchKeys();
