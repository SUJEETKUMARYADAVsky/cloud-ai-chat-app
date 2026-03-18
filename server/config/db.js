import mongoose from 'mongoose';

export const isDbConnected = () => mongoose.connection.readyState === 1;

const connectDB = async () => {
	try {
		await mongoose.connect(process.env.MONGO_URI);
		console.log('MongoDB connected');
		return true;
	} catch (error) {
		console.warn('MongoDB connection skipped:', error.message);
		return false;
	}
};

export default connectDB;
