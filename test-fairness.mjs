const marketPrice = 1000;

function checkFairness(offer) {
    const diffValue = offer - marketPrice;
    const diffPercent = (diffValue / marketPrice) * 100;
    
    let type = 'green';
    if (diffPercent > -5) {
      type = 'green';
    } else if (diffPercent <= -5 && diffPercent >= -15) {
      type = 'amber';
    } else {
      type = 'red';
    }
    
    return { offer, diffValue, diffPercent, type };
}

console.log("Market Price: ₹1000");
console.log("-----------------------");
[1050, 1000, 960, 950, 900, 850, 800].forEach(offer => {
    const res = checkFairness(offer);
    console.log(`Offer: ₹${res.offer} | Diff: ₹${res.diffValue} | % Diff: ${res.diffPercent.toFixed(1)}% | Color: ${res.type.toUpperCase()}`);
});
