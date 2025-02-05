const jwt = require('jsonwebtoken');

const checkRoles = (allowedRoles) => {
  return (req, res, next) => {
    try {
      const token = req.header('Authorization')?.split(' ')[1];
      if (!token) {
        return res.status(401).json({ message: 'No token provided' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // ✅ Если супер-админ, пропускаем без проверки
      if (decoded.role === 'superadmin') {
        req.user = decoded;
        return next();
      }

      // Проверка, входит ли роль пользователя в разрешенные
      if (!allowedRoles.includes(decoded.role)) {
        return res.status(403).json({ message: 'Access denied' });
      }

      req.user = decoded; // Сохраняем данные пользователя в запросе
      next();
    } catch (err) {
      res.status(401).json({ message: 'Invalid token' });
    }
  };
};

module.exports = { checkRoles };
