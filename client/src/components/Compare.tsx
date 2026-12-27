import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FaStar, FaRegStar } from "react-icons/fa6";
import { useFavorite } from "../context/FavoriteContext";

// code -> display name + country code for the flag image
const CURRENCIES: Record<string, { name: string; country: string }> = {
  USD: { name: "US Dollar", country: "us" },
  EUR: { name: "Euro", country: "eu" },
  GBP: { name: "British Pound", country: "gb" },
  NGN: { name: "Nigerian Naira", country: "ng" },
  JPY: { name: "Japanese Yen", country: "jp" },
  CAD: { name: "Canadian Dollar", country: "ca" },
  AUD: { name: "Australian Dollar", country: "au" },
  AED: { name: "UAE Dirham", country: "ae" },
  SAR: { name: "Saudi Riyal", country: "sa" },
  KES: { name: "Kenyan Shilling", country: "ke" },
  NZD: { name: "New Zealand Dollar", country: "nz" },
  SGD: { name: "Singapore Dollar", country: "sg" },
  BRL: { name: "Brazilian Real", country: "br" },
  TRY: { name: "Turkish Lira", country: "tr" },
  MXN: { name: "Mexican Peso", country: "mx" },
};

// the order the rows appear in
const LIST = [
  "USD",
  "EUR",
  "GBP",
  "NGN",
  "JPY",
  "CAD",
  "AUD",
  "AED",
  "SAR",
  "KES",
  "NZD",
  "SGD",
  "BRL",
  "TRY",
  "MXN",
];

const fmtMoney = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const fmtRate = (n: number) => Number(n.toPrecision(5)).toString();

export default function Compare() {
  const { from } = useOutletContext<{ from: string; to: string }>();
  const { addFavorite, togglePair } = useFavorite();

  const [amount, setAmount] = useState("1000");
  const [rates, setRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // one request for every currency, refetched when the base changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`https://api.frankfurter.dev/v1/latest?base=${from}`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (!json.rates) throw new Error(`No rates available for ${from}`);
        setRates(json.rates);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setRates({});
        setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [from]);

  const numeric = Number(amount) || 0;

  // skip the base itself, keep 8 rows, drop currencies the API doesn't carry
  const rows = LIST.filter((c) => c !== from)
    .slice(0, 8)
    .map((code) => ({ code, rate: rates[code] }));
  const available = rows.filter((r) => r.rate !== undefined);
  const missing = rows.filter((r) => r.rate === undefined).map((r) => r.code);

  return (
    <div className="w-93.75 md:w-259 mx-auto mt-4 bg-[#171719] rounded-2xl p-4 border border-white/10">
      {/* header */}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-[15px] font-bold tracking-[1px]">
          <span className="text-[#8a8a8d]">MULTI-CURRENCY</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-24 bg-transparent text-white text-[14px] outline-none border-b border-white/20 focus:border-[#CEF739] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-white">FROM {from}</span>
        </div>
        <span className="text-[10px] text-[#8a8a8d] tracking-[1px]">
          {available.length} PAIRS
        </span>
      </div>

      {loading && (
        <p className="text-[#C6C6C6] text-[14px] py-6 text-center">
          Loading...
        </p>
      )}
      {error && (
        <p className="text-[#ff5a5a] text-[14px] py-6 text-center">{error}</p>
      )}

      {!loading && !error && (
        <ul className="flex flex-col gap-3">
          {available.map(({ code, rate }) => {
            const info = CURRENCIES[code];
            const favorited = addFavorite(from, code);

            return (
              <li
                key={code}
                className="flex items-center justify-between bg-[#202022] border border-white/10 rounded-xl px-4 py-3"
              >
                <div className="flex items-center gap-3 cursor-pointer">
                  <img
                    src={`https://flagcdn.com/w40/${info.country}.png`}
                    alt={`${code} flag`}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <div className="flex flex-col items-start">
                    <span className="text-white text-[13px]">{code}</span>
                    <span className="text-[#8a8a8d] text-[10px]">
                      {info.name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                    <span className="text-white text-[14px]">
                      {fmtMoney(numeric * rate)}
                    </span>
                    <span className="text-[#8a8a8d] text-[9px]">
                      @ {fmtRate(rate)}
                    </span>
                  </div>

                  <button
                    onClick={() => togglePair(from, code)}
                    aria-label={favorited ? "Remove favorite" : "Add favorite"}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                      favorited
                        ? "border border-[#CEF739] text-[#CEF739]"
                        : "border border-white/10 text-white hover:border-white/30"
                    }`}
                  >
                    {favorited ? <FaStar size={12} /> : <FaRegStar size={12} />}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {missing.length > 0 && !loading && !error && (
        <p className="text-[10px] text-[#8a8a8d] mt-3">
          Not available from this data source: {missing.join(", ")}
        </p>
      )}
    </div>
  );
}
