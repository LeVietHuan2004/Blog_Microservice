import amqp from 'amqplib';

let channel: amqp.Channel;

export const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect({
            protocol: 'amqp',
            hostname: "localhost",
            port: 5672,
            username: "admin",
            password: "admin123",
        });
        channel = await connection.createChannel();

        console.log("✅Connected to RabbitMQ");
    } catch (error) {
        console.error("❌Error connecting to RabbitMQ:", error);
        
    }

};

export const publishToQueue = async (queuename: string, message: any) => {
    if (!channel) {
        console.error("RabbitMQ Channel is not initialized.");
        return;
    }

    await channel.assertQueue(queuename, {
        durable: true,
    });
    channel.sendToQueue(queuename, Buffer.from(JSON.stringify(message)), {
        persistent: true,
    });
};

export const invalidateCacheJob = async (cacheKeys: string[]) => {
    try {
        const message = {
            action: 'invalidateCache',
            keys: cacheKeys,
        };

        await publishToQueue('cacheInvalidationQueue', message);

        console.log("✅Cache invalidation job published RabbitMQ");
    } catch (error) {
        console.error("❌Failed to Publish cache on Rabbitmq:", error);
    }
}