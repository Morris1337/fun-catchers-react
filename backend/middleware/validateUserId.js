const validateUserId = (req, res, next) => {
    let userId = req.user?.id || req.body.userId;

    if (!userId) {
        console.error("❌ Ошибка: ID пользователя отсутствует");
        return res.status(400).json({ message: 'Некорректный ID пользователя' });
    }

    req.user.id = parseInt(userId, 10);
    if (isNaN(req.user.id) || !Number.isInteger(req.user.id)) {
        console.error("❌ Ошибка: ID пользователя не является корректным числом:", req.user.id);
        return res.status(400).json({ message: 'Некорректный ID пользователя' });
    }

    console.log("✅ ID пользователя валидный:", req.user.id);
    next();
};

module.exports = validateUserId;
