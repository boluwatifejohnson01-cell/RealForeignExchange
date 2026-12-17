import mongoose, { Schema } from "mongoose";
import { IFavoritePair } from "../types/indexServer";

const FavoritePairSchema = new Schema<IFavoritePair>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    base: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    quote: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
  },
  {
    timestamps: true,
  },
);

FavoritePairSchema.index({ userId: 1, base: 1, quote: 1 }, { unique: true });

const FavoritePairs = mongoose.model<IFavoritePair>(
  "FavoritePair",
  FavoritePairSchema,
);

export default FavoritePairs;
