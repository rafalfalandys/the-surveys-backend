"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const surveyModel_1 = __importDefault(require("../src/models/surveyModel"));
const responseModel_1 = __importDefault(require("../src/models/responseModel"));
dotenv_1.default.config({ path: './.env' });
const DB = (process.env.DATABASE || '').replace('<PASSWORD>', process.env.DATABASE_PASSWORD || '');
mongoose_1.default
    .connect(DB)
    .then(() => console.log('DB connection successful!'));
// READ JSON FILE
const surveys = JSON.parse(fs_1.default.readFileSync(path_1.default.join(__dirname, 'surveys.json'), 'utf-8'));
// IMPORT DATA INTO DB
const importData = async () => {
    try {
        await surveyModel_1.default.create(surveys);
        console.log('Data successfully loaded!');
    }
    catch (err) {
        console.log(err);
    }
    process.exit();
};
// DELETE ALL DATA FROM DB
const deleteData = async () => {
    try {
        await surveyModel_1.default.deleteMany();
        await responseModel_1.default.deleteMany();
        console.log('Data successfully deleted!');
    }
    catch (err) {
        console.log(err);
    }
    process.exit();
};
if (process.argv[2] === '--import') {
    importData();
}
else if (process.argv[2] === '--delete') {
    deleteData();
}
