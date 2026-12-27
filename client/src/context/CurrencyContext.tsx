import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { CurrencyPair } from "../types";
import api from "../services/api";
import toast from "react-hot-toast";

interface CurrencyContextType {
  currency: CurrencyPair[];
  loading: boolean;
  getExchangeRate: (base: string) => Promise<CurrencyPair[] | undefined>;
  convertAmount: (
    from: string,
    to: string,
    amount: number,
  ) => Promise<number | undefined>;
}

// Creating Currency Context
const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined,
);

// Currency provider
interface CurrencyProviderProps {
  children: ReactNode;
}

export const CurrencyProvider: React.FC<CurrencyProviderProps> = ({
  children,
}) => {
  const [currency, setCurrency] = useState<CurrencyPair[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCurrency = async () => {
      try {
        const { data } = await api.get<CurrencyPair[]>("/currency/rates");

        setCurrency(data);
      } catch (error) {
        console.error("Error fetching currencies");
      } finally {
        setLoading(false);
      }
    };

    fetchCurrency();
  }, []);

  const getExchangeRate = useCallback(
    async (base: string): Promise<CurrencyPair[] | undefined> => {
      try {
        const { data } = await api.get<CurrencyPair[]>("/currency/rates", {
          params: { base },
        });
        setCurrency(data);
        return data;
      } catch (error: any) {
        const message =
          error.response?.data?.message || `Unable to load ${base} rates`;
        toast.error(message, { id: "rates-error" });
        return undefined;
      }
    },
    [],
  );

  const convertAmount = useCallback(
    async (
      from: string,
      to: string,
      amount: number,
    ): Promise<number | undefined> => {
      try {
        const { data } = await api.post<{ converted: number }>(
          "/currency/convert",
          {
            from,
            to,
            amount,
          },
        );

        return data.converted;
      } catch (error: any) {
        const message =
          error.response?.data?.message || "Unable to convert amount";
        toast.error(message);
      }
    },
    [],
  );

  return (
    <CurrencyContext.Provider
      value={{ currency, loading, getExchangeRate, convertAmount }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};

export default CurrencyContext;
