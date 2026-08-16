import { io } from "socket.io-client";

const API_BASE = (() => {
  const fromEnv = import.meta.env.VITE_API_BASE_URL?.trim();
  if (fromEnv) return fromEnv;
  return import.meta.env.DEV ? "/api" : "http://localhost:4000";
})();

export function createSocket() {
  return io(API_BASE, {
    transports: ["websocket", "polling"],
  });
}

