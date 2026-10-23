const config = require("../config/config");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const UnauthorizedError = require("../errors/unauthorizederror");
const InvalidRequestError = require("../errors/invalidrequest");
const ServiceUnavailableError = require("../errors/serviceerror");
const { Server } = require("socket.io");
const { redisclient } = require("../config/redisconfig");
let io = null;
exports.initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: config.EDUNEXUS_FRONTEND_URL,
      optionsSuccessStatus: 200,
      credentials: true,
      methods: ["GET", "POST"],
    },
  });
  io.use(async (socket, next) => {
    let accessToken;
    try {
      accessToken = socket.handshake.auth?.token;
      if (!accessToken && socket.handshake.headers["authorization"]) {
        const authHeader = socket.handshake.headers["authorization"];
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          return next(new UnauthorizedError());
        }
        accessToken = authHeader.split(" ")[1];
      }
      if (!accessToken && socket.handshake.headers.cookie) {
        const cookies = socket.handshake.headers.cookie.split("; ");
        const accessCookie = cookies.find((c) => c.startsWith("accessToken="));
        if (accessCookie) {
          accessToken = accessCookie.split("=")[1];
        }
      }
      if (!accessToken) {
        return next(new UnauthorizedError());
      }
      const decoded = jwt.verify(accessToken, config.JWT_SECRET_KEY);
      socket.user = decoded;
      const sessionId = decoded.sessionId;
      const isExists = await redisclient.exists(`session:${sessionId}`);
      if (!isExists) {
        return next(new UnauthorizedError("Session Expired"));
      }
      const { userId, institutionId, authVersion } = socket.user;
      let userCheck;
      try {
        userCheck = await User.findOne({
          _id: userId,
          institutionId: institutionId,
          authVersion: authVersion,
        });
      } catch (error) {
        if (error.name === "CastError") {
          return next(new InvalidRequestError());
        }
        return next(new ServiceUnavailableError());
      }
      if (!userCheck) {
        return next(new UnauthorizedError());
      }
      if (userCheck.status !== "active") {
        return next(new UnauthorizedError());
      }
      if (userCheck.authVersion !== Number(authVersion)) {
        return next(new UnauthorizedError());
      }
      socket.data = {
        userId: userCheck._id.toString(),
        institutionId: userCheck.institutionId.toString(),
        role: userCheck.role,
      };
      return next();
    } catch (error) {
      return next(new UnauthorizedError());
    }
  });
  io.on("connection", (socket) => {
    const { userId, institutionId, role } = socket.data;
    socket.join(`user:${userId}`);
    socket.join(`institution:${institutionId}`);
    socket.join(`institution:${institutionId}:role:${role}`);
    console.log(
      `[SOCKET CONNECTED] Socket ID: ${socket.id} | User ID: ${userId}`,
    );
    socket.on("disconnect", (reason) => {
      console.log(
        `[SOCKET DISCONNECTED] Socket ID: ${socket.id} | Reason: ${reason}`,
      );
    });
  });
  return io;
};
exports.getIo = () => {
  if (!io) {
    throw new Error("Socket is not initialized! initialize socket first");
  }
  return io;
};
exports.disconnectUserSocket = async (userId) => {
  try {
    const io = exports.getIo();
    if (!io) return;
    const targetRoom = `user:${userId}`;
    io.in(targetRoom).disconnectSockets(true);
  } catch (socketError) {
    console.log(
      "[SOCKET EVICTION FAILED]:",
      socketError.message || socketError,
    );
  }
};
