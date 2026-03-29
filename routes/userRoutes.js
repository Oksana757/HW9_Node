import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect, isAdmin, checkMustChangePassword } from '../middleware/auth.js';

const router = express.Router();

// ЗАДАЧА 1: Регистрация нового пользователя 
router.post('/register', async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Проверка уникальности email
        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(400).json({ message: "Email уже зарегистрирован" });
        }

        // Хэширование пароля
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            email,
            password: hashedPassword,
            role: role || 'user',
            mustChangePassword: false // По умолчанию 
        });

        await newUser.save();
        res.status(201).json({ message: "Пользователь успешно создан" });
    } catch (error) {
        res.status(500).json({ message: "Ошибка при регистрации", error: error.message });
    }
});

// ВХОД (Login) 
// Нужен для получения токена, чтобы работали задачи 2, 3, 4, 5
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Неверный email или пароль" });
        }

        // Создаем токен (зашиваем ID, роль и флаг смены пароля)
        const token = jwt.sign(
            { id: user._id, role: user.role, mustChange: user.mustChangePassword },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token, message: "Вы успешно вошли" });
    } catch (error) {
        res.status(500).json({ message: "Ошибка при входе" });
    }
});

//  ЗАДАЧА 2: Принудительная смена пароля 
router.post('/change-password', protect, async (req, res) => {
    try {
        const { newPassword } = req.body;
        if (!newPassword) return res.status(400).json({ message: "Введите новый пароль" });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        await User.findByIdAndUpdate(req.user.id, { 
            password: hashedPassword, 
            mustChangePassword: false // Сбрасываем флаг
        });

        res.json({ message: "Пароль успешно обновлен. Ограничения сняты." });
    } catch (error) {
        res.status(500).json({ message: "Ошибка при обновлении пароля" });
    }
});

// ЗАДАЧА 3: Удаление аккаунта 
router.post('/delete-account', protect, async (req, res) => {
    console.log("Данные из токена:", req.user);
    try {
        const { password } = req.body;
        const user = await User.findById(req.user.id);

        // Подтверждаем личность паролем перед удалением
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Неверный пароль. Удаление отклонено." });

        await User.findByIdAndDelete(req.user.id);
        res.json({ message: "Ваш аккаунт был безвозвратно удален" });
    } catch (error) {
        res.status(500).json({ message: "Ошибка при удалении аккаунта" });
    }
});

// ЗАДАЧА 4: Маршрут для админов 
router.get('/admin', protect, isAdmin, (req, res) => {
    res.json({ message: "Добро пожаловать в секретную панель управления, Админ!" });
});

// ЗАДАЧА 5: Изменение email 
// Добавляем checkMustChangePassword, чтобы нельзя было сменить почту, пока не сменишь пароль (если флаг true)
router.post('/change-email', protect, checkMustChangePassword, async (req, res) => {
    try {
        const { newEmail, password } = req.body;
        const user = await User.findById(req.user.id);

        // 1. Проверка текущего пароля
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Пароль неверный" });

        // 2. Проверка уникальности нового email
        const exists = await User.findOne({ email: newEmail });
        if (exists) return res.status(400).json({ message: "Этот email уже занят другим пользователем" });

        user.email = newEmail;
        await user.save();

        res.json({ message: "Ваш email успешно изменен" });
    } catch (error) {
        res.status(500).json({ message: "Ошибка при смене email" });
    }
});

export default router;