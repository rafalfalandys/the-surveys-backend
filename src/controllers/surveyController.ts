import { Request, Response, NextFunction } from "express";
import Survey from "../models/surveyModel";
import catchAsync from "../utils/catchAsync";
import AppError from "../utils/appError";
import APIFeatures from "../utils/apiFeatures";
import { SurveyDocument } from "../types/survey.types";

// GET /api/v1/surveys
export const getAllSurveys = catchAsync(async (req, res) => {
  const queryWithDefaultSort = { ...req.query };

  if (!queryWithDefaultSort.sort) {
    queryWithDefaultSort.sort = "createdAt";
  }

  const features = new APIFeatures(
    Survey.find().select("title questions createdAt updatedAt"),
    queryWithDefaultSort,
  )
    .filter()
    .sort()
    .paginate();

  const surveys: SurveyDocument[] = await features.query;

  const simplifiedSurveys = surveys.map((survey) => ({
    _id: survey._id,
    title: survey.title,
    questionCount: survey.questions.length,
    createdAt: survey.createdAt,
    updatedAt: survey.updatedAt,
  }));

  res.status(200).json({
    status: "success",
    results: simplifiedSurveys.length,
    data: {
      surveys,
    },
  });
});

// GET /api/v1/surveys/:id
export const getSurvey = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const survey = await Survey.findById(req.params.id);

    if (!survey) {
      return next(new AppError("No survey found with that ID", 404));
    }

    res.status(200).json({
      status: "success",
      data: {
        survey,
      },
    });
  },
);

// POST /api/v1/surveys
export const createSurvey = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const newSurvey = await Survey.create(req.body);

    res.status(201).json({
      status: "success",
      data: {
        survey: newSurvey,
      },
    });
  },
);

// PATCH /api/v1/surveys/:id
export const updateSurvey = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const survey = await Survey.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // Return updated document
      runValidators: true, // Run schema validators on update
    });

    if (!survey) {
      return next(new AppError("No survey found with that ID", 404));
    }

    res.status(200).json({
      status: "success",
      data: {
        survey,
      },
    });
  },
);

// DELETE /api/v1/surveys/:id
export const deleteSurvey = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const survey = await Survey.findByIdAndDelete(req.params.id);

    if (!survey) {
      return next(new AppError("No survey found with that ID", 404));
    }

    res.status(204).json({
      status: "success",
      data: null,
    });
  },
);
