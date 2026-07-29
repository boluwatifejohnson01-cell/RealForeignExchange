import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    const connect = await mongoose.connect(
      process.env.MONGOBD_CONNECTION_STRING as string,
    );
    console.log(`MONGOBD CONNECTED SUCCESSFULLY : ${connect.connection.host}`);
  } catch (error) {
    console.log("MONGOBD CONNECTION FAILED");
  }
};

export default connectDB;
