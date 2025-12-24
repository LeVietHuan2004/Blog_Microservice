import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI as string | undefined;
        if (!uri) {
            throw new Error("MONGO_URI is not defined in environment variables");
        }

        // Await the connection so errors are caught here instead of crashing later
        await mongoose.connect(uri, {
            dbName: "blog",
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        } as any);

        console.log("MongoDB connected");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        throw error; // surface the error to caller so app can decide how to proceed
    }
};

// Helpful connection event logs
mongoose.connection.on("connected", () => {
    console.log("Mongoose connection established");
});

mongoose.connection.on("error", (err) => {
    console.error("Mongoose connection error:", err);
});

mongoose.connection.on("disconnected", () => {
    console.warn("Mongoose connection disconnected");
});

export default connectDB;
