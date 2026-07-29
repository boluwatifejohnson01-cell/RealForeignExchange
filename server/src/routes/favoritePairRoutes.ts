import express from "express";
import { protect } from "../middlewares/authMiddleware";
import {
  addFavoritePair,
  deleteFavoritePair,
  getAllFavorites,
  toggleFavoritePair,
} from "../controllers/favoritePair";

const router = express.Router();

// Add Favorite Pair
router.post("/favorites", protect, addFavoritePair);

// Get all Favorite Pair
router.get("/allfavorites", protect, getAllFavorites);

// Delete Favorite pair
router.delete("/favorites/:id", deleteFavoritePair);

// Toggle Pair
router.post("/favorites/toggle", toggleFavoritePair);

export default router;
