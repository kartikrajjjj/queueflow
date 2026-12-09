
import "dotenv/config";

import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";

import userRouter from "./routes/auth.routes.js";
import ownerRouter from "./owner/owner.routes.js";
import queueRouter from "./queue/queue.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.DOMAIN || "http://localhost:5173",
    credentials: true,
  })
);

app.use("/api/auth", userRouter);
app.use("/api/owner", ownerRouter);
app.use("/api/queue", queueRouter);

app.get("/", (req, res) => {
  res.send("QueueFlow server is running");
});

mongoose
  .connect(process.env.DB_URL)
  .then(() => {
    console.log("Database connected");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err.message);
  });
