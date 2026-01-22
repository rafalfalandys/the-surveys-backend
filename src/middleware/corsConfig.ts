// cors config is not used after all, because of AWS setup

import cors from "cors";

const corsOptions: cors.CorsOptions = {
  origin: function (origin, callback) {
    const whitelist = [
      "http://localhost:5173", // Vite dev server
      "http://127.0.0.1:5173",
      "http://localhost:3000",
      process.env.FRONTEND_URL,
    ].filter(Boolean) as string[]; // Remove undefined/null values

    // Allow all origins in dev mode
    if (process.env.NODE_ENV === "development") {
      callback(null, true);
    }
    // Only allow whitelisted origins in prod. Allow requests with no origin for Postman etc
    else if (!origin || whitelist.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },

  credentials: true, // Allow cookies, auth headers
  optionsSuccessStatus: 200,
};

export default cors(corsOptions);
