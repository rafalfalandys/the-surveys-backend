import { Request, Response, NextFunction } from "express";
import AppError from "../utils/appError";

// Extended MongoDB error interface
interface MongoError extends Error {
  path?: string;
  value?: any;
  code?: number;
  errmsg?: string;
  errors?: any;
}

/**
 * Handle MongoDB CastError (invalid ID format)
 * Example: "/api/surveys/invalid-id" → "Invalid _id: invalid-id"
 */
const handleCastErrorDB = (err: MongoError): AppError => {
  const message = `Invalid ${err.path}: ${err.value}.`;
  return new AppError(message, 400);
};

/**
 * Handle MongoDB duplicate key error (code 11000)
 * Occurs when trying to insert duplicate values for unique fields
 */
const handleDuplicateFieldsDB = (err: MongoError): AppError => {
  const value = err.errmsg?.match(/(["'])(\\?.)*?\1/)?.[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new AppError(message, 400);
};

/**
 * Handle Mongoose validation errors
 * Combines all validation error messages into one response
 */
const handleValidationErrorDB = (err: MongoError): AppError => {
  const errors = Object.values(err.errors || {}).map((el: any) => el.message);
  const message = `Invalid input data. ${errors.join(". ")}`;
  return new AppError(message, 400);
};

/**
 * Send detailed error in development mode
 * Includes full error object, message, and stack trace
 */
const sendErrorDev = (err: any, res: Response): void => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

/**
 * Send minimal error in production mode
 * Only sends user-friendly messages for operational errors
 * Hides implementation details for security
 */
const sendErrorProd = (err: AppError, res: Response): void => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });

    // Programming or other unknown error: don't leak error details
  } else {
    // 1) Log error for debugging
    console.error("ERROR:", err);

    // 2) Send generic message to client
    res.status(500).json({
      status: "error",
      message: "Something went very wrong!",
    });
  }
};

/**
 * Global error handling middleware
 * Catches all errors from async route handlers
 * Transforms database errors and sends appropriate responses
 */
export default (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === "production") {
    let error = { ...err };
    error.message = err.message;

    // Transform specific MongoDB errors into AppError instances
    if (error.name === "CastError") error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === "ValidationError")
      error = handleValidationErrorDB(error);

    sendErrorProd(error, res);
  }
};
