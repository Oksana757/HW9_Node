import jwt from 'jsonwebtoken';

export const protect = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: "Авторизуйтесь для доступа" });

    try {
     
        req.user = decoded; 
        next();
    } catch (e) {
        res.status(401).json({ message: "Токен не валиден" });
    }
};

// Задача 4: Проверка админа
export const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: "Доступ запрещен: нужны права администратора" });
    }
};

export const checkMustChangePassword = (req, res, next) => {
    if (req.user && req.user.mustChange) { // в токене  поле mustChange
        return res.status(403).json({ 
            message: "Необходимо сменить пароль",
            action: "REDIRECT_TO_CHANGE_PASSWORD"
        });
    }
    next();
};