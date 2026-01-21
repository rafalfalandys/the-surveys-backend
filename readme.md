# Survey App Backend

Backend REST API for the Survey Builder application - a system for creating and managing surveys.

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB connection string

# Run in development mode
npm run dev
```

## Tech Stack

**Runtime**: Node.js + Express.js
**Database**: MongoDB with Mongoose ODM
**Security**: Helmet, Rate Limiting, CORS, HPP

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

### Surveys

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/surveys` | List all surveys |
| GET | `/surveys/:id` | Get single survey |
| POST | `/surveys` | Create new survey |
| PATCH | `/surveys/:id` | Update survey |
| DELETE | `/surveys/:id` | Delete survey |

#### Query Parameters (GET /surveys)

```bash
GET /api/v1/surveys?page=1&limit=10&sort=-createdAt&isActive=true
```

- `page` - Page number (default: 1)
- `limit` - Results per page (default: 100)
- `sort` - Sort field, prefix with `-` for descending (default: createdAt)
- `fields` - Select specific fields
- `isActive` - Filter by active status

#### Create Survey Example

```json
{
  "title": "Customer Satisfaction Survey",
  "settings": {
    "description": "Please help us improve our service",
    "questionsPerPage": 3,
    "validationType": "disableButtons"
  },
  "questions": [
    {
      "questionId": 1,
      "type": "scale",
      "question": "How satisfied are you with our service?",
      "required": true,
      "length": 5,
      "legendLow": "Very Unsatisfied",
      "legendHigh": "Very Satisfied"
    }
  ]
}
```

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server status |

### Planned Features

- **Responses API** - Submit and retrieve survey responses
- **Statistics API** - Get aggregated statistics for survey responses

## Question Types

### 1. Single Choice (`single`)

Radio button selection - one answer only.

```json
{
  "questionId": 1,
  "type": "single",
  "question": "How often do you shop with us?",
  "required": true,
  "shuffleAnswers": false,
  "answers": [
    { "answer": "First time" },
    { "answer": "Monthly" },
    { "answer": "Weekly" }
  ]
}
```

### 2. Multiple Choice (`multi`)

Checkbox selection - multiple answers allowed.

```json
{
  "questionId": 2,
  "type": "multi",
  "question": "Which features do you use?",
  "required": false,
  "shuffleAnswers": false,
  "answers": [
    { "answer": "Feature A" },
    { "answer": "Feature B" },
    { "answer": "Other", "options": { "isOpen": true, "limit": 50 } }
  ]
}
```

### 3. Rating Scale (`scale`)

Numeric rating with optional labels.

```json
{
  "questionId": 3,
  "type": "scale",
  "question": "Rate your experience",
  "required": true,
  "length": 5,
  "legendLow": "Poor",
  "legendHigh": "Excellent"
}
```

### 4. Open Text (`open`)

Free-form text response.

```json
{
  "questionId": 4,
  "type": "open",
  "question": "Any additional comments?",
  "required": false,
  "limit": 500,
  "uploadImg": false
}
```

### 5. Date (`date`)

Date picker with optional range constraints.

```json
{
  "questionId": 5,
  "type": "date",
  "question": "When did you first use our service?",
  "required": true,
  "minDate": "2020-01-01",
  "maxDate": "2025-12-31"
}
```

## NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm start` | Start production server |
| `npm run build` | Compile TypeScript |
| `npm run import` | Import sample survey data |
| `npm run delete` | Delete all data from database |

## Project Structure

```
backend/src/
├── controllers/      # Request handlers
├── middleware/       # Custom middleware (CORS, error handling, validation)
├── models/           # Mongoose schemas
├── routes/           # API route definitions
├── types/            # TypeScript interfaces
├── utils/            # Helper classes (APIFeatures, AppError, catchAsync)
├── validators/       # Request validation rules
├── app.ts            # Express configuration
└── server.ts         # Server bootstrap + DB connection
```

## Environment Variables

```env
NODE_ENV=development
PORT=3000
DATABASE=mongodb+srv://...
DATABASE_PASSWORD=your_password
```

## Author

Rafał Falandys
