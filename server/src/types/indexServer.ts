// Structure it would take in the backend
import { Document, Types } from "mongoose";
import { Request } from "express";

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  isAdmin?: boolean;
  avatar?: string;
  avatarPublicId?: string;
  phone?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

export interface ICurrencyPair extends Document {
  _id: Types.ObjectId;
  date: string;
  base: string;
  quote: string;
  rate: number;
}

export interface IFavoritePair extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
  base: string;
  quote: string;
  rate: number;
}

export interface IConversionHistory extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
  base: string;
  quote: string;
  rate: number;
  prevRate: number | null;
  change: number | null;
  changepct: number | null;
  createdAt: Date;
}

export interface AuthRequest extends Request {
  user?: IUser | null;
}

// what is being stored inside the IJW token
export interface IJwtPayload {
  id: string;
}
