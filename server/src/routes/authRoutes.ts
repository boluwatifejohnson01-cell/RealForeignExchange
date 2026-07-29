import express from "express";
import {
  getUserProfile,
  loginUser,
  registerUser,
  updateUserProfile,
  uploadAvatar,
} from "../controllers/userController";
import { protect } from "../middlewares/authMiddleware";
import upload from "../middlewares/uploadMiddleware";

const router = express.Router();

// Register user Routes
router.post("/register", registerUser);

// Login user Routes
router.post("/login", loginUser);

// Get UserProfile Routes
router.get("/profile", protect, getUserProfile);

// Update User
router.put("/profile", protect, updateUserProfile);

// Update Avatar
router.post("/avatar", protect, upload.single("avatar"), uploadAvatar);

export default router;
