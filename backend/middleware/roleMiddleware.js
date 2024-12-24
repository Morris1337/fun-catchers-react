const jwt = require('jsonwebtoken');

const checkRole = (requiredRole) => {
  return (req, res, next) => {
    try {
      const token = req.header('Authorization').split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Проверка роли пользователя
      if (decoded.role !== requiredRole && decoded.role !== 'superadmin') {
        return res.status(403).json({ message: 'Access denied' });
      }

      req.user = decoded; // Добавляем пользователя в запрос
      next();
    } catch (err) {
      res.status(401).json({ message: 'Invalid token' });
    }
  };
};

module.exports = checkRole;
