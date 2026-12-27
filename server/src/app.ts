import express from "express";
import dns from "dns";
import connectDB from "./config/db";
import currencyRoutes from "./routes/currencyRoutes";
import authRoutes from "./routes/authRoutes";
import favoriteRoutes from "./routes/favoritePairRoutes";
import cors from "cors";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PORT = 1500;

const app = express();

app.use(
  cors({
    origin: [
      "https://real-foreign-exchange-dv17.vercel.app",
      "http://localhost:5173",
    ],
    credentials: true,
  }),
);

app.use(express.json());

app.use("/api/currency", currencyRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/fav", favoriteRoutes);

app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀Server is running on ${PORT}`);
    });
  } catch (error) {
    console.error("UNABLE TO CONNECT TO DATABASE", error);
  }
};

startServer();
