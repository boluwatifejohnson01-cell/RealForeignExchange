import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    const connect = await mongoose.connect(
      process.env.MONGODB_CONNECTION_STRING as string,
    );
    console.log(`MONGODB CONNECTED SUCCESSFULLY : ${connect.connection.host}`);
  } catch (error) {
    console.log("MONGODB CONNECTION FAILED");
  }
};

export default connectDB;
