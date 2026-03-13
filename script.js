const BASE_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/currency-api@1/latest/currencies";

const dropdowns = document.querySelectorAll(".dropdowns select");
const btn = document.querySelector("#convert-btn");
const fromCurr = document.querySelector("#from-currency");
const toCurr = document.querySelector("#to-currency");
const msg = document.querySelector("#msg");
const swapIcon = document.querySelector("#swap-icon");

// Country codes mapped to get their flags using flagsapi
const countryList = {
    AED: "AE", AFN: "AF", XCD: "AG", ALL: "AL", AMD: "AM", ANG: "AN", AOA: "AO", AQD: "AQ", ARS: "AR", AUD: "AU", AZN: "AZ", BAM: "BA", BBD: "BB", BDT: "BD", XOF: "BE", BGN: "BG", BHD: "BH", BIF: "BI", BMD: "BM", BND: "BN", BOB: "BO", BRL: "BR", BSD: "BS", NOB: "BV", BWP: "BW", BYR: "BY", BZD: "BZ", CAD: "CA", CDF: "CD", XAF: "CF", CHF: "CH", CLP: "CL", CNY: "CN", COP: "CO", CRC: "CR", CUP: "CU", CVE: "CV", CYP: "CY", CZK: "CZ", DJF: "DJ", DKK: "DK", DOP: "DO", DZD: "DZ", ECS: "EC", EEK: "EE", EGP: "EG", ETB: "ET", EUR: "FR", FJD: "FJ", FKP: "FK", GBP: "GB", GEL: "GE", GGP: "GG", GHS: "GH", GIP: "GI", GMD: "GM", GNF: "GN", GTQ: "GT", GYD: "GY", HKD: "HK", HNL: "HN", HRK: "HR", HTG: "HT", HUF: "HU", IDR: "ID", ILS: "IL", INR: "IN", IQD: "IQ", IRR: "IR", ISK: "IS", JMD: "JM", JOD: "JO", JPY: "JP", KES: "KE", KGS: "KG", KHR: "KH", KMF: "KM", KPW: "KP", KRW: "KR", KWD: "KW", KYD: "KY", KZT: "KZ", LAK: "LA", LBP: "LB", LKR: "LK", LRD: "LR", LSL: "LS", LTL: "LT", LVL: "LV", LYD: "LY", MAD: "MA", MDL: "MD", MGA: "MG", MKD: "MK", MMK: "MM", MNT: "MN", MOP: "MO", MRO: "MR", MTL: "MT", MUR: "MU", MVR: "MV", MWK: "MW", MXN: "MX", MYR: "MY", MZN: "MZ", NAD: "NA", XPF: "NC", NGN: "NG", NIO: "NI", NPR: "NP", NZD: "NZ", OMR: "OM", PAB: "PA", PEN: "PE", PGK: "PG", PHP: "PH", PKR: "PK", PLN: "PL", PYG: "PY", QAR: "QA", RON: "RO", RSD: "RS", RUB: "RU", RWF: "RW", SAR: "SA", SBD: "SB", SCR: "SC", SDG: "SD", SEK: "SE", SGD: "SG", SKK: "SK", SLL: "SL", SOS: "SO", SRD: "SR", STD: "ST", SVC: "SV", SYP: "SY", SZL: "SZ", THB: "TH", TJS: "TJ", TMT: "TM", TND: "TN", TOP: "TO", TRY: "TR", TTD: "TT", TWD: "TW", TZS: "TZ", UAH: "UA", UGX: "UG", USD: "US", UYU: "UY", UZS: "UZ", VEF: "VE", VND: "VN", VUV: "VU", YER: "YE", ZAR: "ZA", ZMK: "ZM", ZWD: "ZW"
};

// 1. Populate Dropdowns
for (let select of dropdowns) {
    for (currCode in countryList) {
        let newOption = document.createElement("option");
        newOption.innerText = currCode;
        newOption.value = currCode;
        
        // Setting Default values (USD to INR)
        if (select.id === "from-currency" && currCode === "USD") {
            newOption.selected = "selected";
        } else if (select.id === "to-currency" && currCode === "INR") {
            newOption.selected = "selected";
        }
        
        select.append(newOption);
    }
    
    // Update the flag when currency changes
    select.addEventListener("change", (evt) => {
        updateFlag(evt.target);
    });
}

// 2. Update Flag Image
const updateFlag = (element) => {
    let currCode = element.value;
    let countryCode = countryList[currCode];
    let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
    let img = element.parentElement.querySelector("img");
    img.src = newSrc;
};

// 3. Fetch Data & Calculate
const getExchangeRate = async () => {
    let amountNode = document.querySelector(".amount input");
    let amtVal = amountNode.value;
    
    // Prevent empty or negative number calculations
    if (amtVal === "" || amtVal < 1) {
        amtVal = 1;
        amountNode.value = "1";
    }

    const from = fromCurr.value.toLowerCase();
    const to = toCurr.value.toLowerCase();
    
    // Fallback API URL since the original github API sometimes experiences downtime
    const fallbackURL = `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${from}.json`;
    const oldURL = `${BASE_URL}/${from}.json`;
    
    msg.innerText = "Getting exchange rate...";
    
    try {
        let response = await fetch(oldURL);
        
        if (!response.ok) {
            console.log("Original API failed, using fallback...");
            response = await fetch(fallbackURL);
        }
        
        // Parse JSON correctly
        let data = await response.json();
        
        // The API returns an object like { date: "...", usd: { inr: 83.1, eur: 0.9, ... } }
        let rate = data[from][to];
        
        let finalAmount = (amtVal * rate).toFixed(2);
        msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
        
    } catch (error) {
        msg.innerText = "Error fetching exchange rate.";
        console.error("API Error: ", error);
    }
};

// 4. Handle Button Clicks
btn.addEventListener("click", (evt) => {
    evt.preventDefault();
    getExchangeRate();
});

// 5. Handle Swift Swap Feature
swapIcon.addEventListener("click", () => {
    let tempCode = fromCurr.value;
    fromCurr.value = toCurr.value;
    toCurr.value = tempCode;
    
    // Update flags
    updateFlag(fromCurr);
    updateFlag(toCurr);
    
    // Calculate dynamically when swapped
    getExchangeRate();
});

// Calculate on Page Load
window.addEventListener("load", () => {
    getExchangeRate();
});
