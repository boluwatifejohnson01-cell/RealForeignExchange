import mongoose from "mongoose";
import dotenv from "dotenv";
import FavoritePairs from "../models/favoritePairModel";

dotenv.config();

const connectDB = async () => {
  try {
    const connect = await mongoose.connect(
      process.env.MONGODB_CONNECTION_STRING as string,
    );
    console.log(`MONGODB CONNECTED SUCCESSFULLY : ${connect.connection.host}`);
    console.log("Database:", mongoose.connection.name);
    await FavoritePairs.init(); // waits for the index build
    console.log(await FavoritePairs.collection.indexes());
  } catch (error) {
    console.log("MONGODB CONNECTION FAILED");
  }
};

export default connectDB;
