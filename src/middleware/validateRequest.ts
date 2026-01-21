import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import AppError from "../utils/appError";

export default (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Combine all error messages into a single string
    const errorMessages = errors
      .array()
      .map((err) => err.msg)
      .join(". ");
    return next(new AppError(errorMessages, 400));
  }

  next();
};
