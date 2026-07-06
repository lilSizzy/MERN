import mongoose from "mongoose";
import dotenv from "dotenv";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MONGODB CONNECTED SUCCESSFULLY")
    } catch (error) {
        console.error("Error connection TO MONGODB",error);
        process.exit(1) // 1 means exit with failure
    }
}