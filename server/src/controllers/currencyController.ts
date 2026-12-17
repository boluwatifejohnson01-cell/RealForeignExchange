import axios from "axios";
import NodeCache from "node-cache";
import dotenv from "dotenv";

dotenv.config();

const cache = new NodeCache({ stdTTL: 3600 }); // cache for 1 hour
const BASE_URL = process.env.CURRENCY_BASE_URL;

export const getExchangeRate = async (base: string = "EUR") => {
  const cacheKey = `rates_${base}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(`${BASE_URL}`, {
      params: { base },
    });

    console.log("Fetching from:", BASE_URL);

    const data = response.data;
    cache.set(cacheKey, data);
    return data;
  } catch (error) {
    console.error("Currency API error:", error);
    throw new Error("Failed to fetch exchange rates");
  }
};

interface RateEntry {
  quote: string;
  rate: number;
}

export const convertAmount = async (
  from: string,
  to: string,
  amount: number,
) => {
  const data = await getExchangeRate(from);

  if (!Array.isArray(data)) {
    throw new Error("Unmatched exchange rate response format");
  }

  const match = (data as RateEntry[]).find((entry) => entry.quote === to);

  if (!match) {
    throw new Error(`Can't find rate for ${to}`);
  }

  const rate = match.rate;

  return {
    from,
    to,
    amount,
    converted: Number((amount * rate).toFixed(2)),
  };
};

// export const getExactRate = async (base: string) => {
//   const cacheKey = `rates_${base}`;
//   const cached = cache.get(cacheKey);
//   if (cached) return cached;

//   try {
//     const response = await axios.post(`${BASE_URL}`, {
//       params: { base },
//     });

//     console.log("Fetching from:", BASE_URL);

//     const data = response.data;
//     cache.set(cacheKey, data);
//     return data;
//   } catch (error) {
//     console.error("Currency API error:", error);
//     throw new Error("Failed to fetch exchange rates");
//   }
// };
