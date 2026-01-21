import express from "express";
import * as surveyController from "../controllers/surveyController";
import {
  validateSurvey,
  validateSurveyUpdate,
} from "../validators/surveyValidator";
import validateRequest from "../middleware/validateRequest";

const router = express.Router();

router
  .route("/")
  .get(surveyController.getAllSurveys)
  .post(validateSurvey, validateRequest, surveyController.createSurvey);

router
  .route("/:id")
  .get(surveyController.getSurvey)
  .patch(validateSurveyUpdate, validateRequest, surveyController.updateSurvey)
  .delete(surveyController.deleteSurvey);

export default router;
