import mongoose from "mongoose";
import dotenv from "dotenv";
import app from "./app";

process.on("uncaughtException", (err: Error) => {
  console.error("UNCAUGHT EXCEPTION! Shutting down...");
  console.error(err.name, err.message);
  process.exit(1);
});

// Load environment variables from .env file
dotenv.config({ path: "./.env" });

const DB = (process.env.DATABASE || "").replace(
  "<PASSWORD>",
  process.env.PASSWORD || "",
);

mongoose
  .connect(DB)
  .then(() => console.log("DB connection successful!"))
  .catch((err: Error) => {
    console.error("DB connection error:", err);
    process.exit(1);
  });

const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => {
  console.log(`App running on port ${port}...`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});

process.on("unhandledRejection", (err: Error) => {
  console.error("UNHANDLED REJECTION! Shutting down...");
  console.error(err.name, err.message);

  server.close(() => {
    process.exit(1);
  });
});

// Handle Heroku/AWS shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM RECEIVED. Shutting down gracefully");
  server.close(() => {
    console.log("Process terminated!");
  });
});
