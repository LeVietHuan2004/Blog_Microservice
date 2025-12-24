import express from 'express';
import dotenv from 'dotenv';
import blogRoutes from './routes/blog.js';
import { Redis } from '@upstash/redis';
import { startCacheConsumer } from './utils/consumer.js';
import {v2 as cloudinary} from "cloudinary"
import cors from 'cors';

export const redisClient = new Redis({
  url: process.env.REDIS_URL!,
  token: process.env.REDIS_TOKEN!,
});

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));

const port = process.env.PORT;

startCacheConsumer();


console.log("Connected to Redis");

app.use("/api/v1", blogRoutes);

app.listen(port, () => {
    console.log(`Blog service is running on http://localhost:${port}`);
    });