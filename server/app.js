require("dotenv").config();
const express = require("express");
const app = express();
const http = require("http");
const { Server } = require("socket.io");
const server = http.createServer(app);
const healthrouter = require("./routes/health.route");
const authrouter = require("./routes/auth.route");
const config = require("./config/config");
const connectDB = require("./config/databaseConfig");
const { redisconnect } = require("./config/redisconfig");
const errorhandler = require("./errors/errorhandler");
const cors = require("cors");
const passwordRouter = require("./routes/newpassword.route");
const onboardingRouter = require("./routes/onboarding.route");
const userRouter = require("./routes/user.route");
const academicYearRouter = require("./routes/academicyearroute.route");
const assessmentRouter = require("./routes/assessmentroute.route");
const attendanceRouter = require("./routes/attendanceroute.route");
const auditRouter = require("./routes/auditroute.route");
const classRouter = require("./routes/classroute.route");
const departmentRouter = require("./routes/departmentroute.route");
const departmentSubjectRouter = require("./routes/departmentsubjectroute.route");
const feeStructureRouter = require("./routes/feestructureroute.route");
const hodRouter = require("./routes/hodroute.route");
const institutionRouter = require("./routes/institutionroute.route");
const markRouter = require("./routes/markroute.route");
const noticeRouter = require("./routes/noticeroute.route");
const studentFeeRouter = require("./routes/studentfeeroute.route");
const paymentRouter = require("./routes/paymentroute.route");
const subjectRouter = require("./routes/subjectroute.route");
const studentRouter = require("./routes/studentroute.route");
const studentEnrollmentRouter = require("./routes/studentenrollmentroute.route");
const teacherRouter = require("./routes/teacherroute.route");
const teacherAssignmentRouter = require("./routes/teacherassignmentroute.route");
const refreshRouter = require("./routes/refresh.route");
const logoutRouter = require("./routes/logout.route");
const logoutAllRouter = require("./routes/logoutall.route");
const cookieParser = require("cookie-parser");
const { initSocket } = require("./service/socketHandler.service");
const corsOption = {
  origin: config.EDUNEXUS_FRONTEND_URL,
  optionsSuccessStatus: 200,
  credentials: true,
  exposedHeaders: [
    "X-RateLimit-Limit",
    "X-RateLimit-Remaining",
    "X-RateLimit-Reset",
    "Retry-After",
  ],
};
app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOption));
app.use("/api/v1", healthrouter);
app.use("/api/v1/auth", authrouter);
app.use("/api/v1/auth", refreshRouter);
app.use("/api/v1/auth", logoutRouter);
app.use("/api/v1/auth", logoutAllRouter);
app.use("/api/v1", passwordRouter);
app.use("/api/v1/init", onboardingRouter);
app.use("/api/v1", userRouter);
app.use("/api/v1", academicYearRouter);
app.use("/api/v1", auditRouter);
app.use("/api/v1", classRouter);
app.use("/api/v1", departmentRouter);
app.use("/api/v1", departmentSubjectRouter);
app.use("/api/v1", feeStructureRouter);
app.use("/api/v1", hodRouter);
app.use("/api/v1", institutionRouter);
app.use("/api/v1", assessmentRouter);
app.use("/api/v1", attendanceRouter);
app.use("/api/v1", markRouter);
app.use("/api/v1", noticeRouter);
app.use("/api/v1", studentFeeRouter);
app.use("/api/v1", paymentRouter);
app.use("/api/v1", subjectRouter);
app.use("/api/v1", studentRouter);
app.use("/api/v1", studentEnrollmentRouter);
app.use("/api/v1", teacherRouter);
app.use("/api/v1", teacherAssignmentRouter);
app.use(errorhandler);
async function startServer() {
  try {
    await connectDB();
    await redisconnect();
    initSocket(server);
    server.listen(config.PORT, () => {
      console.log("EduNexus Backend is running");
    });
  } catch (err) {
    console.log("Faced an error while talking with DB", err);
    process.exit(1);
  }
}
startServer();
