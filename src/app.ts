import express, { Request, Response, NextFunction } from "express";
import morgan from "morgan";
import helmet from "helmet";
import hpp from "hpp";
import rateLimit from "express-rate-limit";

import AppError from "./utils/appError";
import globalErrorHandler from "./controllers/errorController";
import surveyRouter from "./routes/surveyRoutes";
// import corsConfig from "./middleware/corsConfig";
const cors = require("cors");

const app = express();

//  Security HTTP Headers
app.use(helmet());

// Development logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Limit of requests per hour from same IP
const limiter = rateLimit({
  max: 1000,
  windowMs: 60 * 60 * 1000, // 1 hour window
  message: "Too many requests from this IP, please try again in an hour!",
});
app.use("/api", limiter);

// Req body parser
app.use(express.json({ limit: "10mb" }));

// Deal duplicate query parameters
app.use(hpp());

// Setup cors
app.use(cors());

// add time to each request
app.use((req: Request, res: Response, next: NextFunction) => {
  (req as any).requestTime = new Date().toISOString();
  next();
});

// Surveys route
app.use("/api/v1/surveys", surveyRouter);

// Responses route for future development
// app.use("/api/v1/responses", responseRouter);

// Health check route
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    message: "Server is running",
  });
});

// 404
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// global error handling middleware
app.use(globalErrorHandler);

export default app;
