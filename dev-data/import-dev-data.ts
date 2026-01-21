import fs from 'fs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import Survey from '../src/models/surveyModel';
import Response from '../src/models/responseModel';

dotenv.config({ path: './.env' });

const DB = (process.env.DATABASE || '').replace(
  '<PASSWORD>',
  process.env.DATABASE_PASSWORD || ''
);

mongoose
  .connect(DB)
  .then(() => console.log('DB connection successful!'));

// READ JSON FILE
const surveys = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'surveys.json'), 'utf-8')
);

// IMPORT DATA INTO DB
const importData = async (): Promise<void> => {
  try {
    await Survey.create(surveys);
    console.log('Data successfully loaded!');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};

// DELETE ALL DATA FROM DB
const deleteData = async (): Promise<void> => {
  try {
    await Survey.deleteMany();
    await Response.deleteMany();
    console.log('Data successfully deleted!');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};

if (process.argv[2] === '--import') {
  importData();
} else if (process.argv[2] === '--delete') {
  deleteData();
}
