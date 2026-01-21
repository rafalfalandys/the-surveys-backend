import { body, param, ValidationChain } from "express-validator";

export const validateSurvey: ValidationChain[] = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),

  body("settings.description").optional().trim(),

  body("settings.questionsPerPage")
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage("Questions per page must be between 1 and 20"),

  body("settings.validationType")
    .optional()
    .isIn(["flagRed", "disableButtons"])
    .withMessage("Validation type must be flagRed or disableButtons"),

  body("questions")
    .isArray({ min: 1 })
    .withMessage("Survey must have at least one question"),
];

export const validateSurveyUpdate: ValidationChain[] = [
  param("id").isMongoId().withMessage("Invalid survey ID"),

  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),
];
