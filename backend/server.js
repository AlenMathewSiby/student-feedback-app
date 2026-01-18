import express from "express";
import cors from "cors";

import feedbackRoutes from "./routes/feedback.js";


console.log("DEBUG SUPABASE_URL:", process.env.SUPABASE_URL);


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/feedback", feedbackRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Backend is running" });
});

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
