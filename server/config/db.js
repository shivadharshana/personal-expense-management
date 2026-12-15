import mongoose from "mongoose";

/**
 * Connect to MongoDB Atlas using Mongoose.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is not set. Create server/.env from server/.env.example and add your MongoDB Atlas connection string."
    );
  }

  const connection = await mongoose.connect(mongoUri);
  console.log(`MongoDB Atlas connected: ${connection.connection.host}`);
  return connection;
};

export default connectDB;
