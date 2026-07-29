import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/userModel";
import { deleteImage, uploadImage } from "../config/cloudinary";
import { AuthRequest } from "../types/indexServer";

const JWT_TOKEN = process.env.JWT_TOKEN;
if (!JWT_TOKEN) {
  throw new Error("Can't find JWT token at this moment");
}

const generateToken = (id: string): string => {
  return jwt.sign({ id }, JWT_TOKEN as string, { expiresIn: "3d" });
};

// REGISTER AN ACCOUNT
// POST /api/auth/register
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, Email, Password is required" });
    }

    const userExist = await User.findOne({ email: email.toLowerCase() });
    if (userExist) {
      return res
        .status(400)
        .json({ message: "Account exists with this email" });
    }

    const user = await User.create({ name, email, password });

    res.status(201).json({
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      avatar: user.avatar,
      phone: user.phone,
      address: user.address,
      token: generateToken(user._id.toString()),
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// LOGIN
// POST /api/auth/login
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        avatar: user.avatar,
        phone: user.phone,
        address: user.address,
        token: generateToken(user._id.toString()),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

// GET USER
// GET /api/auth/profile
export const getUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?._id).select("-password");
    if (!user) {
      res.status(400).json({ message: "Can't find user profile" });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Error getting user profile" });
  }
};

// UPDATE USER
// PUT /api/auth/profile
export const updateUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      res.status(500).json({ message: "Can't find user profile" });
      return;
    }

    user.name = req.body.name ?? user.name;
    user.phone = req.body.phone ?? user.phone;
    user.address = req.body.address ?? user.address;

    if (req.body.password) {
      if (req.body.password.length < 8) {
        return res
          .status(401)
          .json({ message: "Password must be at least 8 characters" });
      }
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id.toString(),
      name: updatedUser.name,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
      avatar: updatedUser.avatar,
      phone: updatedUser.phone,
      address: updatedUser.address,
      token: generateToken(updatedUser._id.toString()),
    });
  } catch (error) {
    res.status(501).json({ message: "Unable to update user" });
  }
};

// UPLOAD AVATAR
// POST /api/auth/avatar
export const uploadAvatar = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(401).json({ message: "Image file not found" });
      return;
    }

    const user = await User.findById(req.user?._id);
    if (!user) {
      res.status(401).json({ message: "User not found" });
      return;
    }

    if (user.avatarPublicId) {
      await deleteImage(user.avatarPublicId);
    }

    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    const result = await uploadImage(base64, "ForeignExchange/avatars");

    user.avatar = result.secure_url;
    user.avatarPublicId = result.public_id;
    await user.save();

    res.json({ message: "Avatar uploaded successfully" });
  } catch (error) {
    console.error("Avatar upload error:", error);
    res.status(501).json({ message: "Server error uploading avatar" });
  }
};
