const jwt = require('jsonwebtoken');
const pool = require('../db'); // Убедись, что путь к файлу `db.js` правильный


// const classLevels = ['E', 'D', 'C', 'B', 'A', 'S', 'S+'];

// const rolePermissions = {
//   user: ['view_profile'],
//   guest: [],
//   crocodile: [
//     'view_profile', 
//     'view_weight'
//   ],
//   frog: [
//     'view_profile', 
//     'view_weight'
//   ],
//   maratons: [
//     'view_profile', 
//     'view_maratons_panel'
//   ],
//   coach: [
//     'view_profile', 
//     'view_weight', 
//     'view_maratons_panel', 
//     'manage_activities', 
//     'view_trainer_panel', 
//     'manage_maratons', 
//     'confirm_participation',
//     'finalize_activity',
//     'toggle_gym',
//     'remove_gym_participant',
//   ],
//   moderator: [
//     'view_profile', 
//     'moderate_content', 
//     'view_trainer_panel',
//     'finalize_activity',
//     'remove_gym_participant'
//   ],
//   admin: [
//     'view_profile', 
//     'view_weight', 
//     'manage_users', 
//     'view_admin_panel', 
//     'moderate_content', 
//     'confirm_participation',
//     'finalize_activity',
//     'toggle_gym',
//     'remove_gym_participant',
//     'delete_old_activities'
//     ],
//   superadmin: [
//     'view_trainer_panel',
//     'view_admin_panel',
//     'view_profile', 
//     'view_weight', 
//     'manage_roles', 
//     'add_status', 
//     'confirm_participation',
//     'finalize_activity',
//     'toggle_gym',
//     'remove_gym_participant',
//     'delete_old_activities'
//   ]
// };

const getClassesFromDB = async () => {
  try {
    const result = await pool.query('SELECT name FROM classes');
    return result.rows.map(row => row.name);
  } catch (error) {
    console.error("❌ Ошибка загрузки классов из БД:", error);
    return [];
  }
};

// Создаём асинхронную функцию для загрузки классов
let classLevels = [];

const loadClasses = async () => {
  classLevels = await getClassesFromDB();
  console.log("✅ Загруженные классы:", classLevels);
};

loadClasses(); // Загружаем классы при запуске

const extraRolePermissions = {
  marathon_user: ['view_maratons_panel']
};

const isValidClass = (userClass) => classLevels.includes(userClass);

// 🔹 Функция проверки разрешений
const checkPermission = async (req, permission) => {
  try {
    if (!req.user || !req.user.role) {
      console.error("❌ Ошибка: req.user или req.user.role не определён!", req.user);
      return false;
    }

    const { role, extra_roles } = req.user;
    let userClass = req.user?.class || 'E';  // Объявляем сразу
    // console.log("🔍 DEBUG: userClass перед проверкой:", userClass);

    console.log(`🔍 Проверяем права для роли: ${role}, класс: ${userClass}, extra_roles: ${extra_roles}`);

    if (!role || typeof role !== 'string') {
      console.error("❌ Ошибка: role не строка!", role);
      return false;
    }
    
    if (typeof userClass !== 'string') {
        console.warn("⚠️ Ошибка: userClass не строка, привожу к строке.");
        userClass = String(userClass);
    }
    

    const result = await pool.query(
      `SELECT permission FROM role_permissions WHERE role = $1
       UNION
       SELECT permission FROM role_class_permissions WHERE role = $1 AND class = $2`,
      [role, userClass]
    );
    
    return result.rows.length > 0;
  } catch (err) {
    console.error('Ошибка при проверке разрешений:', err);
    return false;
  }
};


// Middleware для проверки разрешений в запросах
const requirePermission = (permission) => async (req, res, next) => {
  const hasPermission = await checkPermission(req, permission);
  if (!hasPermission) {
      return res.status(403).json({ message: '❌ Недостаточно прав' });
  }
  next();
};


module.exports = { checkPermission, requirePermission, isValidClass  };
