
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const seedUsers = require("./config/seedUsers");

const app = express();

app.use(cors());
app.use(express.json());

let initializationPromise;

async function initializeApp() {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI must be configured");
    }

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        throw new Error("JWT_SECRET must be at least 32 characters");
    }

    await connectDB();
    await seedUsers();
}

// IMPORTANT: Initialize database BEFORE registering API routes.
app.use(async (req, res, next) => {
    try {
        if (!initializationPromise) {
            initializationPromise = initializeApp();
        }

        await initializationPromise;
        next();
    } catch (error) {
        console.error("Initialization failed:", error.message);
        initializationPromise = null;

        res.status(500).json({
            message: "Server initialization failed"
        });
    }
});

app.get("/", (req, res) => {
    res.send("Student CRUD REST API is Running");
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));

if (require.main === module) {
    const PORT = process.env.PORT || 5001;

    initializeApp()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Server startup failed:", error.message);
            process.exit(1);
        });
}

module.exports = app;
