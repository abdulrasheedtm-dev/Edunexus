import { getAccessToken } from "./api";

let socket = null;
let connectId = 0;
let authRetries = 0;
const MAX_AUTH_RETRIES = 3;

export async function connectSocket(_initialToken, onEvent) {
  if (socket) return;
  const myId = ++connectId;

  const { io } = await import("socket.io-client");
  if (myId !== connectId || socket) return;
  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  socket = io(BASE_URL, {
    auth: (cb) => cb({ token: getAccessToken() }),
    withCredentials: true,
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 10,
  });

  socket.on("connect", () => {
    authRetries = 0;
  });

  socket.on("disconnect", (reason) => {
    if (reason === "io server disconnect" && authRetries < MAX_AUTH_RETRIES) {
      authRetries += 1;
      onEvent("SOCKET_AUTH_LOST", { reason });
    }
  });

  socket.on("connect_error", (err) => {
    if (socket && !socket.active && authRetries < MAX_AUTH_RETRIES) {
      authRetries += 1;
      onEvent("SOCKET_AUTH_LOST", { reason: err?.message });
    }
  });

  socket.on("NOTICE_PUBLISHED", (payload) => {
    onEvent("NOTICE_PUBLISHED", payload);
  });
}

export function reconnectSocket() {
  if (socket && !socket.connected) socket.connect();
}

export function disconnectSocket() {
  connectId += 1;
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  authRetries = 0;
}

export function isConnected() {
  return socket?.connected || false;
}
