import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http";
import { connectDB } from "./lib/db.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import { Server } from "socket.io";

// ✅ DO NOT IMPORT FROM ../server.js — remove this line
// import { userSockepMap } from "../server.js"

// Create express app and HTTP server
const app = express();
const server = http.createServer(app); // http server supports socket.io

// Initialize Socket.io server
export const io = new Server(server, {
  cors: {
    origin: "*", // allow all origins (for development)
  },
});

// ✅ Correct spelling and define once here
export const userSocketMap = {}; // { userId: socketId }

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log("User Connected:", userId);

  // If userId is present, map it
  if (userId) userSocketMap[userId] = socket.id;

  // Emit online users to all connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // On disconnect, remove from map and update all clients
  socket.on("disconnect", () => {
    console.log("User Disconnected:", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

// Middleware setup
app.use(express.json({ limit: "4mb" }));
app.use(cors());

// API endpoints
app.get("/api/status", (req, res) => res.send("Server is live ✅"));
app.use("/api/auth", userRoutes);
app.use("/api/messages", messageRoutes);

// Connect to MongoDB
await connectDB();

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 SERVER IS RUNNING ON PORT ${PORT}`);
});
