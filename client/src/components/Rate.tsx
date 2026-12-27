import React, { useEffect, useState, useRef } from "react";
import { LuArrowRightLeft } from "react-icons/lu";
import { FaStar } from "react-icons/fa6";
import { useCurrency } from "../context/CurrencyContext";
import { LuChevronDown } from "react-icons/lu";
import { Link } from "react-router-dom";
import { useFavorite } from "@/context/FavoriteContext";
import FavoriteButton from "./favourite-button";

interface CurrencyDropdownProps {
  value: string;
  onChange: (currency: string) => void;
  currencies: string[];
}

const CurrencyDropdown: React.FC<CurrencyDropdownProps> = ({
  value,
  onChange,
  currencies,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (currency: string) => {
    onChange(currency);
    setOpen(false);
  };

  return (
    <div className="relative " ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 bg-[#171719] rounded-lg px-3 py-2 hover:scale-105 cursor-pointer transition-transform"
      >
        <span className="text-[16px] md:text-[18px] font-medium text-[#FFFFFF]">
          {value}
        </span>
        <LuChevronDown
          className={`text-[14px] text-[#C6C6C6] transition-transform duration-200 ${
            open ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-28 bg-[#171719] border border-white/10 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto z-20">
          {currencies.map((currency) => (
            <button
              key={currency}
              type="button"
              onClick={() => handleSelect(currency)}
              className={`w-full text-left px-3 py-2 text-[14px] hover:bg-[#202022] cursor-pointer first:rounded-t-lg last:rounded-b-lg ${
                currency === value
                  ? "text-[#CEF739] font-medium"
                  : "text-[#FFFFFF] font-normal"
              }`}
            >
              {currency}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const CURRENCIES = [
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

interface RateProps {
  sendCurrency: string;
  setSendCurrency: (currency: string) => void;
  receiveCurrency: string;
  setReceiveCurrency: (currency: string) => void;
}

const Rate: React.FC<RateProps> = ({
  sendCurrency,
  setSendCurrency,
  receiveCurrency,
  setReceiveCurrency,
}) => {
  const { convertAmount } = useCurrency();
  const { favorite, addFavorite, togglePair, deleteFavoritePair } =
    useFavorite();

  const [sendAmount, setSendAmount] = useState<string>("");
  const [receiveAmount, setReceiveAmount] = useState<string>("");
  const [rate, setRate] = useState<Number | null>(null);
  const [rotate, setRotate] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    const fetchRate = async () => {
      if (sendCurrency === receiveCurrency) {
        setRate(1);
        return;
      }
      setRate(null);
      const result = await convertAmount(sendCurrency, receiveCurrency, 1);
      if (!cancelled) setRate(typeof result === "number" ? result : null);
    };

    fetchRate();
    return () => {
      cancelled = true;
    };
  }, [sendCurrency, receiveCurrency, convertAmount]);

  useEffect(() => {
    const runConversion = async () => {
      if (!sendAmount || isNaN(Number(sendAmount))) {
        setReceiveAmount("");
        return;
      }
      const result = await convertAmount(
        sendCurrency,
        receiveCurrency,
        Number(sendAmount),
      );

      console.log("conversion result", result);

      if (result === undefined) {
        setReceiveAmount("");
        return;
      }
      setReceiveAmount(result.toString());

      if (Number(sendAmount) > 0) {
        setRate(result / Number(sendAmount));
      }
    };

    runConversion();
  }, [sendAmount, sendCurrency, receiveCurrency, convertAmount]);

  const handleSwap = () => {
    setRotate((prev) => !prev);
    setSendCurrency(receiveCurrency);
    setReceiveCurrency(sendCurrency);
    setSendAmount(receiveAmount);
  };

  const currentFavorite = favorite?.find(
    (f) => f.base === sendCurrency && f.quote === receiveCurrency,
  );

  const isFavorite = addFavorite(sendCurrency, receiveCurrency);

  return (
    <div className="w-93.75 md:w-300 flex flex-col mx-auto items-start mt-6 py-3 px-2">
      <h1 className="text-[20px] font-normal text-[#FFFFFF] tracking-[-0.5px]">
        CHECK THE RATE
      </h1>
      <div className="bg-[#171719] rounded-[20px] w-90.75 md:w-300 py-3">
        <div className="flex flex-col md:flex-row py-4 gap-3 items-center">
          <div className="mx-auto w-77.75 md:w-110 bg-[#202022] shadow-lg border rounded-2xl border-white/20 h-27.25 flex flex-col items-start px-4 justify-between py-3 hover:scale-102 cursor-pointer">
            <h3 className="text-[14px] font-normal text-[#C6C6C6] tracking-[1px]">
              SEND
            </h3>
            <div className="w-60 md:w-102.5 flex justify-between items-center">
              <input
                type="number"
                value={sendAmount}
                onChange={(e) => setSendAmount(e.target.value)}
                className="w-30 h-full flex items-center justify-center text-[26px] md:text-[40px] font-normal text-[#FFFFFF] tracking-[-0.5px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
              />

              <CurrencyDropdown
                value={sendCurrency}
                onChange={setSendCurrency}
                currencies={CURRENCIES}
              />
            </div>
          </div>
          <button
            onClick={() => {
              setRotate((prev) => !prev);
              handleSwap();
            }}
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
                value={receiveAmount}
                className="w-35 h-full flex items-center justify-center text-[26px] md:text-[40px] font-normal text-[#CEF739] tracking-[-0.5px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
              />
              <CurrencyDropdown
                value={receiveCurrency}
                onChange={setReceiveCurrency}
                currencies={CURRENCIES}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 border-dotted border-t-2 border-t-[#FFFFFF] pt-3 md:flex-row md:justify-between md:px-6">
          <div>
            <p className="text-[10px] md:text-[12px] font-normal text-[#FFFFFF]">
              {rate !== null
                ? `1 ${sendCurrency} = ${rate.toFixed(4)} ${receiveCurrency}`
                : `1 ${sendCurrency} = ... ${receiveCurrency}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                togglePair(sendCurrency, receiveCurrency);
              }}
              className="w-29.25 h-8 bg-[#CEF739] rounded-lg flex items-center justify-center gap-2 cursor-pointer text-[12px] font-medium text-[#0A0A0A]"
            >
              <FaStar />
              {isFavorite ? "FAVORITED" : "FAVORITE"}
            </button>
            <Link
              to=""
              className="w-33 md:w-33 h-8 bg-transparent border border-[#CEF739]  rounded-lg flex items-center justify-center gap-2 hover:cursor-pointer hover:scale-105"
            >
              <h3 className="text-[12px] font-medium text-[#FFFFFF]">
                LOG CONVERSION
              </h3>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rate;
