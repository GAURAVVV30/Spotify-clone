import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDb() {
  try {
    await mongoose.connect(env.mongoUri);
    console.log(`MongoDB connected: ${env.mongoUri}`);
  } catch (err) {
    console.error(`MongoDB connection failed: ${env.mongoUri}`);
    throw err;
  }
}
