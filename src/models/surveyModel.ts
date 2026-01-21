import mongoose, { Schema, Model } from "mongoose";
import { SurveyDocument } from "../types/survey.types";

// Used in single/multi choice questions to configure answer behavior
const answerOptionsSchema = new Schema(
  {
    isOpen: {
      type: Boolean,
      default: false,
    },
    endsSurvey: {
      type: Boolean,
      default: false,
    },
    limit: {
      type: Number,
      default: 20,
    },
  },
  { _id: false }, // Don't create _id for subdocuments
);

// Used in single/multi choice questions
const answerSchema = new Schema(
  {
    answer: {
      type: Schema.Types.Mixed, // Can be string or number
      required: [true, "Answer text is required"],
    },
    options: {
      type: answerOptionsSchema,
      default: () => ({}), // Optional configuration for this answer
    },
  },
  { _id: false },
);

// Any question schema
const questionSchema = new Schema(
  {
    question: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
    },
    required: {
      type: Boolean,
      default: false,
    },
    questionId: {
      type: Number,
      required: [true, "Question ID is required"],
    },
    type: {
      type: String,
      enum: ["single", "multi", "scale", "open", "date"],
      required: [true, "Question type is required"],
    },

    // Fields for type: "single" | "multi" (choice questions)
    answers: {
      type: [answerSchema],
      validate: {
        validator: function (this: any, val: any[]) {
          // Choice questions must have at least 2 answer options
          return ["single", "multi"].includes(this.type)
            ? val && val.length >= 2
            : true;
        },
        message: "Single/Multi questions must have at least 2 answers",
      },
    },
    shuffleAnswers: {
      type: Boolean,
      default: false, // Whether to randomize the order of answers when displaying
    },

    // Fields for type: "scale" (rating scale questions)
    length: {
      type: Number,
      min: [2, "Scale length must be at least 2"],
      max: [100, "Scale length cannot exceed 100"],
      validate: {
        validator: function (this: any, val: number) {
          return this.type === "scale" ? val != null : true;
        },
        message: "Scale questions must have a length",
      },
    },
    legendLow: String, // Label for lowest value (e.g., "Strongly Disagree")
    legendHigh: String, // Label for highest value (e.g., "Strongly Agree")

    // Fields for type: "open" (free text questions)
    limit: {
      type: Number,
      default: 20,
      min: [1, "Character limit must be at least 1"],
    },

    minDate: String, // Minimum allowed date
    maxDate: String, // Maximum allowed date
  },
  { _id: false },
);

// Survey settings schema
const settingsSchema = new Schema(
  {
    description: {
      type: String,
      trim: true,
      default:
        "Hi, <br> Thanks for taking this survey. It's anonymous and its filling <strong>will not take longer than 1 minute.</strong>",
    },
    questionsPerPage: {
      type: Number,
      default: 3,
      min: [1, "Questions per page must be at least 1"],
      max: [20, "Questions per page cannot exceed 20"],
    },
    validationType: {
      type: String,
      enum: ["flagRed", "disableButtons"],
      default: "disableButtons",
    },
  },
  { _id: false },
);

// Survey schema
const surveySchema = new Schema<SurveyDocument>(
  {
    title: {
      type: String,
      required: [true, "Survey must have a title"],
      trim: true,
      maxlength: [200, "Survey title cannot exceed 200 characters"],
    },
    settings: {
      type: settingsSchema,
      default: () => ({}),
    },
    questions: {
      type: [questionSchema],
      validate: {
        validator: function (val: any[]) {
          return val && val.length > 0;
        },
        message: "Survey must have at least one question",
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true, // Whether the survey is currently accepting responses
    },
  },
  {
    toJSON: { virtuals: true }, // Include virtual fields in JSON output
    toObject: { virtuals: true }, // Include virtual fields in object output
  },
);

// Indexes for query performance
surveySchema.index({ createdAt: -1 });
surveySchema.index({ isActive: 1 });

// Virtual field for questions count
surveySchema.virtual("questionsCount").get(function () {
  return this.questions.length;
});

// Remove unnecessary fields from questions to keep data clean
surveySchema.pre("save", function () {
  this.questions.forEach((q: any) => {
    if (q.type === "scale" || q.type === "open" || q.type === "date") {
      q.answers = undefined;
    }
    if (q.type === "scale" || q.type === "open" || q.type === "date") {
      q.shuffleAnswers = undefined;
    }
    if (
      q.type === "single" ||
      q.type === "multi" ||
      q.type === "scale" ||
      q.type === "date"
    ) {
      q.limit = undefined;
    }
    if (q.type !== "scale") {
      q.length = undefined;
      q.legendLow = undefined;
      q.legendHigh = undefined;
    }
    if (q.type !== "date") {
      q.minDate = undefined;
      q.maxDate = undefined;
    }
  });
});

// Update timestamp before saving
surveySchema.pre("save", function () {
  this.updatedAt = new Date();
});

// Update timestamp before updating a survey
surveySchema.pre("findOneAndUpdate", function () {
  const update: any = this.getUpdate();
  if (update) {
    update.updatedAt = new Date();
  }
});

// cheeck unique questionIds
surveySchema.pre("save", function () {
  const questionIds = this.questions.map((q: any) => q.questionId);
  const uniqueIds = new Set(questionIds);

  if (questionIds.length !== uniqueIds.size) {
    throw new Error("Question IDs must be unique within a survey");
  }
});

const Survey: Model<SurveyDocument> = mongoose.model<SurveyDocument>(
  "Survey",
  surveySchema,
);

export default Survey;
