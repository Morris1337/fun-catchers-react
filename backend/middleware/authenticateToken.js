const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    try {
        const token = req.header('Authorization')?.split(' ')[1];
        if (!token) return res.status(401).json({ error: 'Нет токена' });

        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        console.log("✅ Токен проверен:", token);
        next();
    } catch (error) {
        console.error("❌ Ошибка проверки токена:", error.message);
        res.status(403).json({ error: 'Неверный токен' });
    }
};

module.exports = authenticateToken;