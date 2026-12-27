import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
  type ReactNode,
} from "react";
import type { FavoritePairs } from "../types";
import api from "../services/api";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

interface FavoriteContextType {
  favorite: FavoritePairs[];
  loading: boolean;
  addFavorite: (base: string, quote: string) => boolean;
  togglePair: (base: string, quote: string) => Promise<void>;
  deleteFavoritePair: (id: string) => Promise<void>;
  getAllFavorite: () => Promise<void>;
}

const FavoriteContext = createContext<FavoriteContextType | undefined>(
  undefined,
);

export const FavoriteProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [favorite, setFavorite] = useState<FavoritePairs[]>([]);
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);
  const pending = useRef(new Set<string>());

  const getAllFavorite = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const res = await api.get<{ data: FavoritePairs[] }>("/fav/allfavorites");
      if (id === requestId.current) setFavorite(res.data.data); // note the double .data
    } catch {
      if (id === requestId.current) toast.error("Unable to load favorites");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    setFavorite([]); // never show the previous user's list
    if (!user) {
      requestId.current++; // ignore any request still in flight
      setLoading(false);
      return;
    }
    setLoading(true);
    getAllFavorite();
  }, [user, getAllFavorite]);

  const addFavorite = useCallback(
    (base: string, quote: string) =>
      favorite.some((f) => f.base === base && f.quote === quote),
    [favorite],
  );

  // star buttons + the FAVORITE button in Rate
  const togglePair = useCallback(
    async (base: string, quote: string) => {
      if (!user) {
        toast.error("Log in to save favorites");
        return;
      }

      const key = `${base}/${quote}`;
      if (pending.current.has(key)) return; // already saving this pair
      pending.current.add(key);

      try {
        const res = await api.post<{
          data: FavoritePairs | null;
          favorited: boolean;
        }>(
          "/fav/favorites/toggle",
          { baseCurrency: base, quoteCurrency: quote }, // names the server expects
        );

        if (res.data.favorited && res.data.data) {
          setFavorite((prev) => [res.data.data as FavoritePairs, ...prev]);
          toast.success("Added to Favorites");
        } else {
          setFavorite((prev) =>
            prev.filter((f) => !(f.base === base && f.quote === quote)),
          );
          toast.success("Removed from Favorites");
        }
      } catch (e: any) {
        if (e.response?.status === 409) {
          getAllFavorite(); // already saved elsewhere, resync
          return;
        }
        toast.error(e.response?.data?.message || "Unable to update Favorite");
      } finally {
        pending.current.delete(key);
      }
    },
    [user, getAllFavorite],
  );

  // for the Favorites page (remove by id; 204 has no body)
  const deleteFavoritePair = useCallback(async (id: string) => {
    try {
      await api.delete(`/fav/favorites/${id}`);
      setFavorite((prev) => prev.filter((f) => f._id !== id));
      toast.success("Removed from Favorites");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Unable to delete Favorite");
    }
  }, []);

  const value = useMemo(
    () => ({
      favorite,
      loading,
      addFavorite,
      togglePair,
      deleteFavoritePair,
      getAllFavorite,
    }),
    [
      favorite,
      loading,
      addFavorite,
      togglePair,
      deleteFavoritePair,
      getAllFavorite,
    ],
  );

  return (
    <FavoriteContext.Provider value={value}>
      {children}
    </FavoriteContext.Provider>
  );
};

export const useFavorite = () => {
  const ctx = useContext(FavoriteContext);
  if (!ctx)
    throw new Error("useFavorite must be used within a FavoriteProvider");
  return ctx;
};
