import React, { useEffect, useState, useRef } from "react";
import { useCurrency } from "../context/CurrencyContext";

interface RateEntry {
  quote: string;
  rate: number;
}

const currencyPairs = ["USD/JPY", "EUR/JPY", "GBP/AUD", "EUR/USD", "EUR/GBP"];

interface PairData {
  rate: number | null;
  percentChange: number;
  isPositive: boolean;
}

const Livemarkets: React.FC = () => {
  const { getExchangeRate, loading } = useCurrency();

  const [pairData, setPairData] = useState<Record<string, PairData>>({});

  const prevRatesRef = useRef<Record<string, number>>({});

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    const fetchAllRates = async () => {
      const uniqueBases = Array.from(
        new Set(currencyPairs.map((pair) => pair.split("/")[0])),
      );

      const resultsByBase: Record<string, RateEntry[]> = {};

      await Promise.all(
        uniqueBases.map(async (base) => {
          try {
            const result = await getExchangeRate(base);

            console.log(`getExchangeRate(${base}) returned:`, result);
            if (Array.isArray(result)) {
              resultsByBase[base] = result as RateEntry[];
            } else {
              console.warn(
                `getExchangeRate(${base}) returned non-array:`,
                result,
              );
            }
          } catch (error) {
            console.error(`Failed to fetch rates for ${base}:`, Error);
          }
        }),
      );

      setPairData((prev) => {
        const updated = { ...prev };

        currencyPairs.forEach((pair) => {
          const [base, quote] = pair.split("/");
          const rates = resultsByBase[base];
          if (!rates) return;

          const match = rates.find((entry) => entry.quote === quote);
          if (!match) return;

          const newRate = match.rate;
          const prevRate = prevRatesRef.current[pair];

          let percentChange = 0;
          let isPositive = true;

          if (prevRate !== undefined) {
            percentChange = ((newRate - prevRate) / prevRate) * 100;
            isPositive = percentChange >= 0;
          }

          prevRatesRef.current[pair] = newRate;
          updated[pair] = { rate: newRate, percentChange, isPositive };
        });
        return updated;
      });
    };
    fetchAllRates();
    intervalId = setInterval(fetchAllRates, 5000);

    return () => clearInterval(intervalId);
  }, [getExchangeRate]);

  return (
    <div className="mx-auto w-93.75 md:w-360 flex flex-col items-start mt-2 px-2 relative">
      <div className="bg-[#CEF739] w-27 h-8.5 absolute bottom-0 flex items-center justify-center gap-0.5 left-0">
        <span className="w-2.5 h-2.5 bg-black rounded-full" />
        <p className="text-[12px] font-medium">LIVE MARKETS</p>
      </div>

      <div className="mt-10 flex gap-2 w-full overflow-hidden">
        {currencyPairs.map((pair) => {
          const data = pairData[pair];

          return (
            <div
              key={pair}
              className="flex justify-between gap-3 items-center w-full px-2 py-1"
            >
              <p className="text-[14px] font-medium text-white">{pair}</p>
              <p className="text-[14px] text-white">
                {loading || !data?.rate
                  ? "..."
                  : data.rate.toLocaleString(undefined, {
                      maximumFractionDigits: 4,
                    })}
              </p>
              <div
                className={`flex items-center shrink-0 ${data?.isPositive ? "text-green-500" : "text-red-500"}`}
              >
                {data && (
                  <>
                    {data.isPositive ? "▲" : "▼"}{" "}
                    {Math.abs(data.percentChange).toFixed(2)}%
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Livemarkets;
