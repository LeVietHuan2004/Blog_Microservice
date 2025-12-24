import amqp from 'amqplib';
import { redisClient } from '../server.js';
import { sql } from './db.js';

interface cacheInvalidationMessage {
    action: string;
    keys: string[];
}

export const startCacheConsumer = async () => {
    try {
        const connection = await amqp.connect({
            protocol: 'amqp',
            hostname: "localhost",
            port: 5672,
            username: "admin",
            password: "admin123"
        });

        const channel = await connection.createChannel();

        const queuename = 'cacheInvalidationQueue';

        await channel.assertQueue(queuename, {
            durable: true,
        });

        console.log("✅Blog Service cache consumer started");

        channel.consume(queuename, async (msg) => {
            if (msg) {
                try {
                    const content = JSON.parse(
                        msg.content.toString()
                    ) as cacheInvalidationMessage;

                    console.log("📩 Blog service recieved cache invalidation message", content);

                    if (content.action === "invalidateCache") {
                        for (const pattern of content.keys) {
                            try {
                                const keys = await redisClient.keys(pattern);

                                if (keys.length > 0) {
                                    await redisClient.del(...keys);

                                    console.log(`🗑️ Blog service invalidated ${keys.length} cache keys matching: ${pattern}`);

                                    const category = ""

                                    const searchQuery = ""

                                    const cacheKey = `blogs:${searchQuery}:${category}`;

                                    const blogs = await sql `SELECT * FROM blogs ORDER BY created_at DESC`;

                                    await redisClient.set(
                                        cacheKey, JSON.stringify(blogs), {
                                        ex: 3600,
                                    });
                                    console.log("🔃 Cache rebuilt with key:", cacheKey);
                                }
                            } catch (redisError) {
                                console.error(`⚠️ Redis error for pattern ${pattern}:`, (redisError as any).message);
                                // Continue processing even if Redis fails
                            }
                        }
                    }
                    channel.ack(msg);
                } catch (error) {
                    console.error("❌Error processing cache invalidation in blog service:", error);

                    channel.nack(msg, false, true); // Reject the message without requeueing
                }
            }
            });
        
    } catch (error) {
        console.error("❌Failed to start RabbitMQ consumer:", error);
        
    }
}