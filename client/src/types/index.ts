// The structure of what i'll be getting from the backend

export interface CurrencyPair {
  _id: string;
  date: string;
  base: string;
  quote: string;
  rate: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  password: string;
  isAdmin?: boolean;
  avatar?: string;
  phone?: string;
  address: string;
  token: string;
}

export interface FavoritePairs {
  _id: string;
  userId: string;
  date: string;
  base: string;
  quote: string;
  rate: string;
}
