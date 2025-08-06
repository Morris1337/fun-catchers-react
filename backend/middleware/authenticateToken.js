// const jwt = require('jsonwebtoken');

// const authenticateToken = (req, res, next) => {
//     try {
//         const token = req.header('Authorization')?.split(' ')[1];
//         if (!token) return res.status(401).json({ error: 'Нет токена' });

//         const verified = jwt.verify(token, process.env.JWT_SECRET);
//         req.user = verified;
//         console.log("✅ Токен проверен:", token);
//         next();
//     } catch (error) {
//         console.error("❌ Ошибка проверки токена:", error.message);
//         res.status(403).json({ error: 'Неверный токен' });
//     }
// };

// module.exports = authenticateToken;
const jwt = require('jsonwebtoken');
const pool = require('../db');

const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        // console.log("🔍 DEBUG: Authorization Header:", authHeader); // Логируем заголовок авторизации
        // console.log("🔍 DEBUG: Token:", token); // Логируем сам токен

        if (!token) {
            console.error("❌ Нет токена в запросе!");
            return res.status(401).json({ error: 'Нет токена' });
        }

        jwt.verify(token, process.env.JWT_SECRET, async (err, verified) => {
            if (err) {
                return res.status(403).json({ error: 'Неверный токен' });

            } else {
                // console.log("✅ DEBUG: Успешная верификация токена:", verified);

                if (!verified.id) {
                    console.error("❌ Ошибка: ID отсутствует в accessToken!");
                    return res.status(400).json({ message: "Некорректный токен: отсутствует ID пользователя" });
                }

                req.user = {
                    id: Number(verified.id),
                    role: verified.role
                };

                // console.log("🔍 [DEBUG] req.user в middleware:", req.user);
                // if (!req.user) {
                //   return res.status(403).json({ message: "Invalid token, user not found" });
                // }
                // console.log('🔍 Расшифрованный токен:', verified);
                // console.log("🔍 [DEBUG] req.user в middleware:", req.user);
             next();
            }

        });
    } catch (error) {
        console.error("❌ Ошибка проверки токена:", error.message);
        res.status(403).json({ error: 'Неверный токен' });
    }
};

module.exports = authenticateToken;

