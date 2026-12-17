import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/userModel";
import dotenv from "dotenv";
import { AuthRequest, IJwtPayload } from "../types/indexServer";

dotenv.config();

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  let token: string | undefined;

  // check  if authorization  header exist with  "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      const decoded = jwt.verify(
        token,
        process.env.JWT_TOKEN as string,
      ) as IJwtPayload;

      const user = await User.findById(decoded.id).select("-password");
      if (!user) {
        res.status(401).json({ message: "Can't Find User" });
      }
      req.user = user;
      next();
    } catch (error) {
      console.error("Token Verification failed", error);
      res.status(401).json({ message: "Not Authorized, Invalid Token" });
      return;
    }
  }
  if (!token) {
    res.status(401).json({ message: "Not Authorized, Token Not Found" });
    return;
  }
};
