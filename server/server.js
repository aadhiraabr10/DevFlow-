const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// Validate JWT configuration before the server starts.
// Never log the secret value itself.
const PLACEHOLDER_JWT_SECRETS = new Set([
    "your_long_random_secret_key_here",
    "replace_with_a_long_random_secret_at_least_32_characters",
    "secret",
    "changeme"
]);

if (!process.env.JWT_SECRET || PLACEHOLDER_JWT_SECRETS.has(process.env.JWT_SECRET)) {
    console.error("JWT_SECRET is missing or still set to a placeholder value. Set a strong JWT_SECRET in server/.env before starting the server.");
    process.exit(1);
}

// Import routes
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const issueRoutes = require("./routes/issueRoutes");
const commentRoutes = require("./routes/commentRoutes");
const activityRoutes = require("./routes/activityRoutes");

// Import error middleware
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Global middleware
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (e.g. curl/Postman) and allowlisted frontends.
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    }
}));
app.use(express.json());

// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to DevFlow API!"
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/activities", activityRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Error middleware (keep this last)
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`DevFlow server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
