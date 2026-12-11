require("dotenv").config();
const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth.routes");
const accountsRoutes = require("./routes/accounts.routes");
const permissionsRoutes = require("./routes/permissions.routes");
const facultiesRoutes = require("./routes/faculties.routes");
const subjectsRoutes = require("./routes/subjects.routes");
const classesRoutes = require("./routes/classes.routes");
const notificationsRoutes = require("./routes/notifications.routes");
const questionsRoutes = require("./routes/questions.routes");
const examsRoutes = require("./routes/exams.routes");
const assignmentsRoutes = require("./routes/assignments.routes");
const attemptsRoutes = require("./routes/attempts.routes");
const resultsRoutes = require("./routes/results.routes");
const adaptiveRoutes = require("./routes/adaptive.routes");
const reportsRoutes = require("./routes/reports.routes");

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(
  cors({
    origin: corsOrigin === "*" ? true : corsOrigin.split(",").map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountsRoutes);
app.use("/api/permissions", permissionsRoutes);
app.use("/api/faculties", facultiesRoutes);
app.use("/api/subjects", subjectsRoutes);
app.use("/api/classes", classesRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/questions", questionsRoutes);
app.use("/api/exams", examsRoutes);
app.use("/api/assignments", assignmentsRoutes);
app.use("/api/attempts", attemptsRoutes);
app.use("/api/results", resultsRoutes);
app.use("/api/adaptive", adaptiveRoutes);
app.use("/api/reports", reportsRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorHandler);

module.exports = app;
