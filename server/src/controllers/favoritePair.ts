import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import FavoritePairs from "../models/favoritePairModel"; // adjust path to your actual model file
import { getExchangeRate } from "./currencyController"; // adjust path to your actual controller file
import { AuthRequest } from "../types/indexServer";

// Matches exactly 3 uppercase (or lowercase) letters, e.g. "USD", "EUR"
const CURRENCY_CODE_RE = /^[A-Za-z]{3}$/;

interface RateEntry {
  quote: string;
  rate: number;
}

interface HttpError extends Error {
  statusCode?: number;
}

const getUserId = (req: AuthRequest) => {
  const userId = req.user?._id;
  if (!userId) {
    throw Object.assign(new Error("Unauthorized"), { statusCode: 401 });
  }
  return userId;
};

const validatePairInput = (body: any) => {
  const { baseCurrency, quoteCurrency } = body ?? {};

  if (!baseCurrency || !quoteCurrency) {
    throw Object.assign(
      new Error("baseCurrency and quoteCurrency are required"),
      { statusCode: 400 },
    );
  }

  if (
    typeof baseCurrency !== "string" ||
    typeof quoteCurrency !== "string" ||
    !CURRENCY_CODE_RE.test(baseCurrency) ||
    !CURRENCY_CODE_RE.test(quoteCurrency)
  ) {
    throw Object.assign(
      new Error("Currency codes must be 3-letter ISO codes (e.g. EUR, USD)"),
      { statusCode: 400 },
    );
  }

  if (baseCurrency.toUpperCase() === quoteCurrency.toUpperCase()) {
    throw Object.assign(
      new Error("baseCurrency and quoteCurrency must differ"),
      { statusCode: 400 },
    );
  }

  return {
    baseCurrency: baseCurrency.toUpperCase(),
    quoteCurrency: quoteCurrency.toUpperCase(),
  };
};

const validatePairExist = async (
  base: string,
  quote: string,
): Promise<number> => {
  let data;
  try {
    data = await getExchangeRate(base);
  } catch (error) {
    console.error(`Failed to fetch rates for base ${base}:`, error);
    throw Object.assign(
      new Error("Currency service is unavailable, please try again later"),
      { statusCode: 502 },
    );
  }

  if (!Array.isArray(data)) {
    throw Object.assign(new Error("Unexpected exchange rate response format"), {
      statusCode: 502,
    });
  }

  const match = (data as RateEntry[]).find((entry) => entry.quote === quote);

  if (!match) {
    throw Object.assign(
      new Error(`No exchange rate available for ${base}/${quote}`),
      { statusCode: 400 },
    );
  }

  return match.rate;
};

// Create a Favorite Pair
export const addFavoritePair = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = getUserId(req);
    const { baseCurrency, quoteCurrency } = validatePairInput(req.body);
    const rate = await validatePairExist(baseCurrency, quoteCurrency);

    const favorite = await FavoritePairs.create({
      userId: new Types.ObjectId(userId),
      base: baseCurrency,
      quote: quoteCurrency,
    });

    res.status(201).json({ data: { ...favorite.toObject(), rate } });
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Pair is already a favorite" });
    }
    next(error);
  }
};

// GET all Favorites
// Lists the current user's favorite pairs, each enriched with its live rate.
// Favorites are grouped by base currency so we hit getExchangeRate (and its
// cache) once per base instead of once per favorite.
export const getAllFavorites = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = getUserId(req);

    const favorites = await FavoritePairs.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const byBase = new Map<string, typeof favorites>();
    for (const fav of favorites) {
      const group = byBase.get(fav.base) ?? [];
      group.push(fav);
      byBase.set(fav.base, group);
    }

    const enriched: any[] = [];

    for (const [base, group] of byBase) {
      let rateData: RateEntry[] = [];
      try {
        const data = await getExchangeRate(base);
        rateData = Array.isArray(data) ? data : [];
      } catch (error) {
        // Don't fail the whole list if one base's rates are temporarily down —
        // return the favorite with rate: null instead.
        console.error(`Failed to fetch rates for base ${base}:`, error);
      }

      for (const fav of group) {
        const match = rateData.find((entry) => entry.quote === fav.quote);
        enriched.push({ ...fav, rate: match ? match.rate : null });
      }
    }

    enriched.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    res.status(200).json({ data: enriched });
  } catch (error) {
    next(error);
  }
};

// Delete Favorite
export const deleteFavoritePair = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!id || Array.isArray(id) || !Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid favorite id" });
    }

    const deleted = await FavoritePairs.findOneAndDelete({ _id: id, userId });

    if (!deleted) {
      return res.status(404).json({ message: "Favorite Pairs not found" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

// POST /favorites/toggle
// Body: { baseCurrency: string, quoteCurrency: string }
// Adds the pair (validated + rate returned) if not favorited, removes it if it is.
export const toggleFavoritePair = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = getUserId(req);
    const { baseCurrency, quoteCurrency } = validatePairInput(req.body);

    const existing = await FavoritePairs.findOne({
      userId,
      base: baseCurrency,
      quote: quoteCurrency,
    });

    if (existing) {
      await existing.deleteOne();
      return res.status(200).json({ data: null, favorited: false });
    }

    const rate = await validatePairExist(baseCurrency, quoteCurrency);

    const favorite = await FavoritePairs.create({
      userId: new Types.ObjectId(userId),
      base: baseCurrency,
      quote: quoteCurrency,
    });

    res
      .status(201)
      .json({ data: { ...favorite.toObject(), rate }, favorited: true });
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Pair is already a favorite" });
    }
    next(error);
  }
};
