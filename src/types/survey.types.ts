import { Document, Types } from "mongoose";

export type QuestionType = "single" | "multi" | "scale" | "open" | "date";
export type ValidationType = "flagRed" | "disableButtons";

export interface AnswerOptions {
  isOpen: boolean;
  endsSurvey: boolean;
  limit: number;
}

export interface Answer {
  answer: string | number;
  options: AnswerOptions;
}

export interface BaseQuestion {
  question: string;
  required: boolean;
  questionId: number;
  type: QuestionType;
}

export interface QuestionSingle extends BaseQuestion {
  type: "single";
  answers: Answer[];
  shuffleAnswers: boolean;
}

export interface QuestionMulti extends BaseQuestion {
  type: "multi";
  answers: Answer[];
  shuffleAnswers: boolean;
}

export interface QuestionScale extends BaseQuestion {
  type: "scale";
  length: number;
  legendLow?: string;
  legendHigh?: string;
}

export interface QuestionOpen extends BaseQuestion {
  type: "open";
  limit: number;
  uploadImg: boolean;
}

export interface QuestionDate extends BaseQuestion {
  type: "date";
  minDate?: string;
  maxDate?: string;
}

export type AnyQuestion =
  | QuestionSingle
  | QuestionMulti
  | QuestionScale
  | QuestionOpen
  | QuestionDate;

export interface SurveySettings {
  description: string;
  questionsPerPage: number;
  validationType: ValidationType;
}

export interface SurveySimple {
  title: string;
  settings: SurveySettings;
  questionsLength: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Survey {
  title: string;
  settings: SurveySettings;
  questions: AnyQuestion[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SurveyDocument extends Survey, Document {
  _id: Types.ObjectId;
}
