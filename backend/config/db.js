import mongoose from 'mongoose';

const connectDB = async () => {
  const connect = async () => {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
      console.error(`Database Connection Error: ${error.message}`);
      console.warn('Retrying MongoDB connection in 5 seconds...');
      console.warn('>>> ACTION REQUIRED: Make sure MongoDB is running locally OR update MONGO_URI in backend/.env with a MongoDB Atlas connection string.');
      setTimeout(connect, 5000);
    }
  };

  await connect();
};

export default connectDB;
