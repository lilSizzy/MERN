import dotenv from "dotenv";
import cors from "cors";
import express from "express";

import notesRoutes from "./routes/notesRoutes.js"
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import swapRoutes from "./routes/swapRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001

//Middle ware
app.use(cors({
    origin: "http://localhost:5173", // Allow requests from this origin
})); //Enable CORS for all routes
app.use(express.json({ limit: "5mb" }));
app.use(rateLimiter); //Limit the request
    
app.use("/api/notes", notesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/swaps", swapRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/categories", categoryRoutes);
    
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("Server running on Port :", PORT);
    })
});
