import express from 'express';
import dotenv from 'dotenv'; 
import connectDB from './config/db.js'; 
import userRoutes from './routes/userRoutes.js';


dotenv.config(); 

const app = express();

// Middlewares
app.use(express.json());

// Маршруты (регистрируем до запуска сервера)
app.use('/api/users', userRoutes);

// Глобальная обработка 404 (если ввели неверный URL в Postman)
app.use((req, res) => {
    res.status(404).json({ message: "Маршрут не найден" });
});

const PORT = process.env.PORT || 3000;

// Запуск сервера  после успешного подключения к БД
const startServer = async () => {
    try {
        await connectDB(); 
        app.listen(PORT, () => {
            console.log(`База подключена успешно`);
            console.log(`Сервер работает на: http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Ошибка при запуске сервера:', error.message);
    }
};

startServer();
