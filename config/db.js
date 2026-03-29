import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
    try {
        // Строка подключения из файла .env
        await mongoose.connect(process.env.MONGO_URL);
        console.log('MongoDB подключена успешно');
    } catch (error) {
        console.error('Ошибка подключения к MongoDB:', error.message);
        process.exit(1); // Остановить приложение при ошибке
    }
};

export default connectDB;