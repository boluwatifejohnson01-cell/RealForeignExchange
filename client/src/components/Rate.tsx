import React, { useEffect, useState, useRef } from "react";
import { LuArrowRightLeft } from "react-icons/lu";
import { FaStar } from "react-icons/fa6";

async function getRate(base: string, quote: string) {
  const api = "https://api.frankfurter.dev";
  if (base === quote) return 1;
  const res = await fetch(`${api}/v2/rate/${base}/${quote}`);
  const data = await res.json();
  return data.rate;
}

const pairs = [
  "USD/EUR",
  "USD/JPY",
  "GBP/USD",
  "USD/CHF",
  "EUR/GBP",
  "AUD/USD",
  "USD/CAD",
  "USD/BDT",
  "EUR/CHF",
  "USD/TRY",
];

const currencies = Array.from(
  new Set(
    pairs.flatMap((p) => {
      return p.split("/");
    }),
  ),
);

interface currencyDropdownProps {
  value: string;
  onChange: (value: string) => void;
  currencies: string[];
}

function CurrencyDropdown({
  value,
  onChange,
  currencies,
}: currencyDropdownProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.addEventListener("mousedown", handleClickOutside);
    };
  });

  return (
    <div
      ref={ref}
      className="relative w-10 md:w-20 flex flex-col items-center bg-transparent text-[#FFFFFF] text-[14px] cursor-pointer outline-none border border-white/30 py-1"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="cursor-pointer"
      >
        {value}
      </button>

      {isOpen && (
        <div className="absolute w-10 md:w-20 top-8 right-0 mt-1 bg-[#202022] shadow-lg z-10 overflow-hidden flex flex-col items-center">
          {currencies.map((code) => {
            return (
              <button
                key={code}
                onClick={() => {
                  onChange(code);
                  setIsOpen(false);
                }}
                className={`w-10 md:w-20 px-2 py-1 z-12 text-white cursor-pointer hover:bg-[#CEF739] hover:text-black ${
                  value === code ? "bg-[#CEF739] text-black" : ""
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const Rate: React.FC = () => {
  const [sendCurrency, setSendCurrency] = useState<string>("USD");
  const [receiveCurrency, setReceiveCurrency] = useState<string>("EUR");
  const [amount, setAmount] = useState<string>("");
  const [converted, setConverted] = useState<string>("");
  const [rate, setRate] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rotate, setRotate] = useState<boolean>(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        setError(null);
        if (cancelled) return;
        const r = await getRate(sendCurrency, receiveCurrency);
        setRate(r);
      } catch (error) {
        if (cancelled) return;
        console.error(`Can't get rate for ${sendCurrency}/${receiveCurrency}`);
        setError("Rate Unavailable");
        setRate(null);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [sendCurrency, receiveCurrency]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const numeric = parseFloat(amount);

      if (rate === null || isNaN(numeric)) return setConverted("");
      setConverted((numeric * rate).toFixed(4));
    }, 200);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [rate, amount]);

  const handleSwitch = () => {
    setReceiveCurrency(sendCurrency);
    setSendCurrency(receiveCurrency);
    setRotate((prev) => !prev);
  };

  return (
    <div className="w-93.75 md:w-259 flex flex-col mx-auto items-start mt-6 py-3 px-2">
      <h1 className="text-[20px] font-normal text-[#FFFFFF] tracking-[-0.5px]">
        CHECK THE RATE
      </h1>
      <div className="bg-[#171719] rounded-[20px] w-90.75 md:w-259 py-3">
        <div className="flex flex-col md:flex-row py-4 gap-3 items-center">
          <div className="mx-auto w-77.75 md:w-110 bg-[#202022] shadow-lg border rounded-2xl border-white/20 h-27.25 flex flex-col items-start px-4 justify-between py-3 hover:scale-102 cursor-pointer">
            <h3 className="text-[14px] font-normal text-[#C6C6C6] tracking-[1px]">
              SEND
            </h3>
            <div className="w-60 md:w-102.5 flex justify-between items-center">
              <input
                type="number"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                }}
                className="w-29.5 h-full flex items-center justify-center text-[26px] md:text-[40px] font-normal text-[#FFFFFF] tracking-[-0.5px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
              />

              <CurrencyDropdown
                value={sendCurrency}
                onChange={setSendCurrency}
                currencies={currencies}
              />
            </div>
          </div>
          <button
            onClick={handleSwitch}
            className="w-12 h-12 bg-[#202022] rounded-lg shadow-lg hover:scale-102 cursor-pointer flex items-center justify-center"
          >
            <span
              className={`text-[22px] text-[#FFFFFF] transition-transform duration-300 ${rotate ? "rotate-180" : "rotate-0"}`}
            >
              <LuArrowRightLeft />
            </span>
          </button>
          <div className="mx-auto w-77.75 md:w-110 bg-[#202022] shadow-lg border rounded-2xl border-white/20 h-27.25 flex flex-col items-start px-4 justify-between py-3 hover:scale-102 cursor-pointer">
            <h3 className="text-[14px] font-normal text-[#C6C6C6] tracking-[1px]">
              RECEIVE
            </h3>
            <div className="w-60 md:w-102.5 flex justify-between items-center">
              <input
                type="number"
                value={converted}
                className="w-29.5 h-full flex items-center justify-center text-[26px] md:text-[40px] font-normal text-[#CEF739] tracking-[-0.5px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
              />
              <CurrencyDropdown
                value={receiveCurrency}
                onChange={setReceiveCurrency}
                currencies={currencies}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 border-dotted border-t-2 border-t-[#FFFFFF] pt-3 md:flex-row md:justify-between md:px-6">
          <div>
            <p className="text-[10px] md:text-[12px] font-normal text-[#FFFFFF]">
              {error
                ? error
                : rate != null
                  ? `1 ${sendCurrency} = ${rate.toFixed(4)} ${receiveCurrency}`
                  : "Loading State..."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button className="w-29.25 h-8 bg-[#CEF739] rounded-lg flex items-center justify-center gap-2 hover:cursor-pointer hover:scale-105">
              <FaStar className="text-[12px] font-normal text-[#0A0A0A]" />
              <h3 className="text-[12px] font-medium text-[#0A0A0A]">
                FAVORITE
              </h3>
            </button>
            <button className="w-33 md:w-33 h-8 bg-transparent border border-[#CEF739]  rounded-lg flex items-center justify-center gap-2 hover:cursor-pointer hover:scale-105">
              <h3 className="text-[12px] font-medium text-[#FFFFFF]">
                LOG CONVERSION
              </h3>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rate;
