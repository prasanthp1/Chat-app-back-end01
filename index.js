import express from "express";
import dotenv from "dotenv";
import connectMongoDB from "./confiq/index.js";
import userRouter from "./routes/user.router.js";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import cors from "cors";
import searchRouter from "./routes/search.router.js";
import { server, app } from "./socket/index.js";

dotenv.config();
// const app = express();
const port = process.env.PORT;
app.use(express.json()); // <– missing in your code, needed for JSON body parsing
app.use(cookieParser());
app.use(morgan("dev"));
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.get("/", (req, res) => {
  res.json({
    message: "Port is running ",
  });
});
app.use("/api/user", userRouter);
app.use("/api/search", searchRouter);

connectMongoDB()
  .then(() => {
    server.listen(port, () => {
      console.log(`🚀 Server running at http://localhost:${port}`);
    });
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));
