const { rolePermissions, extraRolePermissions } = require('../middleware/roleMiddleware'); // ✅ Импортируем роли


const _ = require('lodash'); // Если используешь lodash
const pool = require('../db');
const bcrypt = require('bcrypt');
const FighterBoys = [
  "Avatar-boy-1-removebg-preview.png",
  "Avatar-boy-2-removebg-preview.png",
  "Avatar-boy-3.png",
  "Avatar-boy-4.png",
  "Avatar-boy-5.png",
  "Avatar-boy-6.png",
  "Avatar-boy-7.png",
];

const FighterGirls = [
  "Avatar-girl-1-removebg-preview.png",
  "Avatar-girl-2-removebg-preview.png",
  "Avatar-girl-3-removebg-preview.png",
  "Avatar-girl-4.png",
  "Avatar-girl-5.png",
]

function getAvatarByUserId(userId, gender) {
  const avatars = gender.toLowerCase() === "sieviete" ? FighterGirls : FighterBoys;
  let avatar = avatars[userId % avatars.length];

  // Убираем дублирование /static/avata-img/, если оно уже есть в начале пути
  if (avatar.startsWith('/static/avata-img/')) {
      return avatar;
  }

  return `/static/avata-img/${avatar.replace(/^\/+/, '')}`;
}


// Пример использования
const assignRandomAvatar = (user) => {
  if (!user.profile_picture) {
    user.profile_picture = getRandomAvatar(user.gender);
  }
  return user;
};

// Получение всех пользователей
const handleGetUsers = async (req, res) => {
  try {
    const users = await pool.query('SELECT id, username, first_name, last_name, birth_date, gender, email, role, weight, category, nodarbibas, rating FROM users ORDER BY rating DESC');
    const formattedUsers = users.rows.map(user => {
      let parsedNodarbibas;

      try {
        if (typeof user.nodarbibas === 'string') {
          console.log(`📌 [DEBUG] Парсим nodarbibas для ${user.id}:`, user.nodarbibas);
          parsedNodarbibas = JSON.parse(user.nodarbibas);
        } else {
          parsedNodarbibas = user.nodarbibas || [];
        }
      } catch (error) {
        console.error(`❌ Ошибка парсинга JSON в nodarbibas для user ${user.id}:`, error);
        parsedNodarbibas = []; // Если ошибка, ставим пустой массив
      }

      return {
        ...user,
        nodarbibas: parsedNodarbibas,
      };
    });
    res.json(formattedUsers);
    // res.json(users.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Создание нового пользователя (если нужно)
const handleCreateUser = async (req, res) => {
  const { username, email, role, gender } = req.body;

  try {
    const defaultAvatar = getRandomAvatar(gender);
    const newUser = await pool.query(
      'INSERT INTO users (username, email, role, gender, profile_picture) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [username, email, role, gender, defaultAvatar]
    );
    res.json(newUser.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await pool.query('SELECT * FROM users WHERE id = $1', [id]);


    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.rows[0]);
  } catch (err) {
    console.error('Ошибка сервера:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserNotifications = async (req, res) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(400).json({ message: 'User ID not found in token' });
  }

  try {
    const notifications = await pool.query(`
      SELECT * FROM notifications
      WHERE user_id = $1 AND is_read = FALSE
      ORDER BY created_at DESC
    `, [userId]);

    res.json(notifications.rows);
  } catch (error) {
    console.error('Ошибка при получении уведомлений:', error.message);
    res.status(500).json({ message: 'Ошибка при загрузке уведомлений' });
  }
};


const markNotificationAsRead = async (req, res) => {
  const { notificationId } = req.body;

  try {
      await pool.query(`
          UPDATE notifications SET is_read = TRUE WHERE id = $1
      `, [notificationId]);

      res.json({ message: 'Уведомление отмечено как прочитанное' });
  } catch (error) {
      console.error('Ошибка при обновлении уведомления:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};


const jwt = require('jsonwebtoken');

const getProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: '❌ Нет токена в запросе!' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const result = await pool.query(
      `SELECT TO_CHAR(birth_date, 'YYYY-MM-DD') AS birth_date, 
              id, username, email, first_name, last_name, 
              macibu_darba_vieta, weight, role, class, category, phone, 
              gender, nodarbibas, profile_picture, 
              COALESCE(extra_roles, ARRAY[]::varchar[]) AS extra_roles
       FROM users 
       WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: '❌ Пользователь не найден!' });
    }

    let user = result.rows[0];

    if (!user.role) {
      console.error("❌ Ошибка: `user.role` не определен!");
      return res.status(500).json({ message: "Ошибка сервера: роль не найдена" });
    }

    if (!user.class) {
      // console.warn(`⚠️ Пользователь ${user.username} (${user.id}) не имеет класса! Устанавливаем 'E'.`);
      // user.class = 'E';
      await pool.query(`UPDATE users SET class = 'E' WHERE id = $1`, [user.id]);
      user.class = 'E';
    }

    const permissionsResult = await pool.query(
      `SELECT permission FROM role_class_permissions WHERE role = $1 AND class = $2`,
      [user.role, user.class]
    );

    const classPermissions = Array.isArray(permissionsResult.rows)
      ? permissionsResult.rows.map(row => row.permission)
      : [];

    const baseRolePermissions = Array.isArray(rolePermissions[user.role])
      ? rolePermissions[user.role]
      : [];

    let extraPermissions = [];
    const userExtraRoles = Array.isArray(user.extra_roles) ? user.extra_roles : [];
    for (let extraRole of userExtraRoles) {
      extraPermissions.push(...(Array.isArray(extraRolePermissions[extraRole]) ? extraRolePermissions[extraRole] : []));
    }

    const allPermissions = [...new Set([...classPermissions, ...baseRolePermissions, ...extraPermissions])];

    console.log("📌 [DEBUG] Итоговые permissions:", allPermissions);

    res.json({
      ...user,
      permissions: allPermissions
    });

  } catch (err) {
    console.error('❌ Ошибка сервера:', err.message);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// const getUserPermissions = async (req, res) => {
//   try {
//       const userId = req.user?.id;
//       if (!userId) {
//           return res.status(400).json({ message: "User ID is missing in request" });
//       }

//       const userQuery = await pool.query(
//           `SELECT role, class, COALESCE(extra_roles, ARRAY[]::varchar[]) AS extra_roles 
//            FROM users WHERE id = $1`, 
//           [userId]
//       );

//       if (userQuery.rows.length === 0) {
//           return res.status(404).json({ message: "User not found" });
//       }

//       const { role, class: userClass, extra_roles } = userQuery.rows[0];

//       console.log(`🔍 [DEBUG] Пользователь: role=${role}, class=${userClass}, extra_roles=${extra_roles}`);

//       // Получаем разрешения по роли
//       const rolePermissionsQuery = await pool.query(
//           `SELECT permission FROM role_permissions WHERE role = $1`,
//           [role]
//       );

//       const rolePermissions = rolePermissionsQuery.rows.map(row => row.permission) || [];

//       // Получаем разрешения по классу (если есть)
//       let classPermissions = [];
//       if (userClass) {
//           const classPermissionsQuery = await pool.query(
//               `SELECT permission FROM role_class_permissions WHERE role = $1 AND class = $2`,
//               [role, userClass]
//           );
//           classPermissions = classPermissionsQuery.rows.map(row => row.permission) || [];
//       }

//       // Получаем разрешения для доп.ролей
//       let extraPermissions = [];
//       if (Array.isArray(extra_roles) && extra_roles.length > 0) {
//           const extraRolesPermissionsQuery = await pool.query(
//               `SELECT permission FROM role_permissions WHERE role = ANY($1)`,
//               [extra_roles]
//           );
//           extraPermissions = extraRolesPermissionsQuery.rows.map(row => row.permission) || [];
//       }

//       // Собираем все разрешения
//       const allPermissions = [...new Set([...rolePermissions, ...classPermissions, ...extraPermissions])];

//       console.log(`✅ [DEBUG] Итоговые permissions:`, allPermissions);

//       res.json({ permissions: allPermissions });

//   } catch (error) {
//     console.error("❌ Ошибка при получении разрешений:", error.stack);
//     res.status(500).json({ message: "Ошибка сервера", error: error.message });
// }
// };


const updateProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const {
  first_name,
  last_name,
  birth_date,
  macibu_darba_vieta,
  phone,
  gender,
  weight,
  nodarbibas,
  body_measurements, // Добавляем поле
} = req.body;
// console.log('Полученные данные:', req.body);

const updatedUser = await pool.query(
  `UPDATE users 
   SET first_name = $1, last_name = $2, birth_date = $3,
       macibu_darba_vieta = $4, phone = $5, gender = $6,
       weight = $7, nodarbibas = $8, body_measurements = $9
   WHERE id = $10 RETURNING *`,
  [
    first_name,
    last_name,
    birth_date,
    macibu_darba_vieta,
    phone,
    gender,
    weight,
    JSON.stringify(nodarbibas), // Если это массив
    JSON.stringify(body_measurements), // Преобразуем в JSON
    userId,
  ]
);
// console.log('Обновлённые данные:', updatedUser.rows[0]); // Проверьте, что данные обновлены

    res.json({
      message: "Profile updated successfully",
      user: updatedUser.rows[0],
    });
  } catch (err) {
    console.error("Ошибка при обновлении профиля:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const getUserData = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const user = await pool.query(`SELECT * FROM users WHERE id = $1`, [userId]);

    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user.rows[0]);
  } catch (error) {
    console.error("Ошибка при получении данных профиля:", error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

const getWeightHistory = async (req, res) => {
  const { id } = req.params;
  try {
      const history = await pool.query(
          'SELECT weight, recorded_at FROM weight_history WHERE user_id = $1 ORDER BY recorded_at ASC',
          [id]
      );
      res.json(history.rows);
  } catch (err) {
      console.error('Ошибка при получении истории веса:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const recordWeight = async (req, res) => {
  const { userId, weight } = req.body;
  try {
      await pool.query(
          'INSERT INTO weight_history (user_id, weight) VALUES ($1, $2)',
          [userId, weight]
      );
      res.json({ message: 'Вес успешно обновлен' });
  } catch (err) {
      console.error('Ошибка при записи веса:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение истории замеров
const getBodyMeasurements = async (req, res) => {
  const { id } = req.params;
  try {
      const result = await pool.query(
          'SELECT body_measurements FROM users WHERE id = $1',
          [id]
      );
      if (result.rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
      }
      res.json(result.rows[0].body_measurements);
  } catch (err) {
      console.error('Ошибка при получении замеров:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Обновление замеров тела
const updateBodyMeasurements = async (req, res) => {
  const { userId, measurements } = req.body;

  if (!Array.isArray(measurements)) {
      return res.status(400).json({ message: 'Invalid measurements format' });
  }

  try {
      const result = await pool.query(
          'UPDATE users SET body_measurements = $1 WHERE id = $2 RETURNING body_measurements',
          [JSON.stringify(measurements), userId]
      );

      if (result.rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
      }

      res.json({
          message: 'Замеры успешно обновлены',
          bodyMeasurements: result.rows[0].body_measurements,
      });
  } catch (err) {
      console.error('Ошибка при обновлении замеров:', err);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const getBodyMeasurementsHistory = async (req, res) => {
  const { id } = req.params; // Извлекаем `id` вместо `userId`

  if (!id) {
    return res.status(400).json({ message: "User ID is required" });
  }

  try {
    const result = await pool.query(
      'SELECT measurements FROM body_measurements_history WHERE user_id = $1 ORDER BY id ASC',
      [id]
    );

    res.json(result.rows.map(row => row.measurements));
  } catch (err) {
    console.error("Ошибка при получении истории замеров:", err);
    res.status(500).json({ message: "Ошибка при получении истории замеров" });
  }
};

const recordBodyMeasurements = async (req, res) => {
  const { userId, measurements } = req.body;

  if (!userId || !measurements) {
      return res.status(400).json({ message: "User ID and measurements are required" });
  }

  try {
      const queryText = `
          INSERT INTO body_measurements_history (user_id, measurements)
          VALUES ($1, $2)
      `;
      await pool.query(queryText, [userId, JSON.stringify(measurements)]);
      res.status(201).json({ message: "Measurements saved successfully" });
  } catch (error) {
      console.error("Error saving measurements:", error);
      res.status(500).json({ message: "Error saving measurements" });
  }
};

const updateWeight = async (req, res) => {
  const { userId, weight } = req.body;

  if (!userId || !weight) {
    return res.status(400).json({ message: "User ID and weight are required" });
  }

  try {
    await pool.query(
      'UPDATE users SET weight = $1 WHERE id = $2',
      [weight, userId]
    );
    res.status(200).json({ message: "Weight updated successfully" });
  } catch (error) {
    console.error("Ошибка при обновлении веса:", error);
    res.status(500).json({ message: "Ошибка при обновлении веса" });
  }
};

const updateUserStats = async (req, res) => {
  const { userId, ratingPoints = 0, currency = 0 } = req.body;

  try {
      const result = await pool.query(
          `UPDATE users 
           SET rating = COALESCE(rating, 0) + $1, 
               currency = COALESCE(currency, 0) + $2 
           WHERE id = $3 
           RETURNING id, rating, currency`,
          [ratingPoints, currency, userId]
      );

      if (result.rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
      }

      res.json({
          message: 'User stats updated successfully',
          user: result.rows[0],
      });
  } catch (error) {
      console.error('Error updating user stats:', error);
      res.status(500).json({ message: 'Server error' });
  }
};

const { checkPermission } = require('../middleware/roleMiddleware');

const updateUserRole = async (req, res) => {
  const { userId, newRole } = req.body;

  if (!userId || !newRole) {
    return res.status(400).json({ message: 'User ID and new role are required' });
  }

  try {
    // ✅ Проверяем, есть ли у текущего пользователя право менять роли
    console.log("🔍 [DEBUG] role перед SQL-запросом:", role);

    if (!rolePermissions[req.user.role]?.includes('manage_roles')) {
      return res.status(403).json({ message: 'You do not have permission to change roles' });
    }

    const result = await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role',
      [newRole, userId]
    );

    res.json({
      message: 'User role updated successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


// Получить список связанных аккаунтов
const getLinkedAccounts = async (req, res) => {
  try {
    console.log("📌 [DEBUG] Полный объект запроса:", 
      {
      params: req.params,
      query: req.query,
      body: req.body,
      user: req.user
  });
  
  // console.log("📌 [DEBUG] req.params.id:", req.params.id);
  // console.log("📌 [DEBUG] req.query:", req.query);
  // console.log("📌 [DEBUG] req.body:", req.body);
  // console.log("📌 [DEBUG] userId перед SQL:", typeof req.user.id, req.user.id);

      if (!req.user || typeof req.user.id !== 'number' || isNaN(req.user.id)) {
          console.error("❌ [ERROR] Некорректный userId:", req.user);
          return res.status(400).json({ message: 'Некорректный ID пользователя' });
      }

      const userId = parseInt(req.user.id, 10);
if (isNaN(userId)) {
    console.error("❌ [ERROR] Ошибка преобразования userId в число!", req.user.id);
    return res.status(400).json({ message: "Некорректный ID пользователя" });
}
      // console.log(`✅ [DEBUG] Преобразованный userId: ${userId}, Тип: ${typeof userId}`);

      if (!Number.isInteger(userId)) {
        console.error("❌ [ERROR] userId не является целым числом:", userId);
        return res.status(400).json({ message: "Некорректный ID пользователя" });
    }

      // console.log(`🔍 [DEBUG] Выполняем SQL-запрос: SELECT id, username FROM users WHERE parent_id = ${userId}`);

      const linkedAccounts = await pool.query(
          `SELECT id, username FROM users WHERE parent_id = $1`,
          [userId]  // <-- Именно здесь ошибка!
      );

      // console.log('✅ [DEBUG] Найденные связанные аккаунты:', linkedAccounts.rows);
      res.json(linkedAccounts.rows);
  } catch (error) {
      console.error("❌ [ERROR] Ошибка при получении связанных аккаунтов:", error);
      res.status(500).json({ message: "Ошибка сервера", error: error.message });
  }
};

// Привязать новый аккаунт
const linkAccount = async (req, res) => {
  const userId = req.user.id;
  const { childUsername, childPassword } = req.body;

  if (!childUsername || !childPassword) {
      return res.status(400).json({ message: 'Логин и пароль обязательны для привязки аккаунта.' });
  }

  try {
      const userQuery = await pool.query('SELECT * FROM users WHERE username = $1', [childUsername]);

      if (userQuery.rows.length === 0) {
          return res.status(404).json({ message: 'Аккаунт не найден.' });
      }

      const user = userQuery.rows[0];

      // Проверка, что пароль существует
      if (!user.password) {
          return res.status(400).json({ message: 'Пароль отсутствует у данного аккаунта.' });
      }

      const validPassword = await bcrypt.compare(childPassword, user.password);
      if (!validPassword) {
          return res.status(401).json({ message: 'Неверный пароль.' });
      }

      await pool.query('UPDATE users SET parent_id = $1 WHERE id = $2', [userId, user.id]);

      res.json({ message: 'Аккаунт успешно привязан.' });
  } catch (error) {
      console.error('Ошибка при привязке аккаунта:', error.message);
      res.status(500).json({ message: 'Ошибка сервера.' });
  }
};
  
const switchAccount = async (req, res) => {
  try {
      const { accountId } = req.body;
      const userId = req.user.id;

      // console.log(`📌 [DEBUG] Запрос на переключение аккаунта. Текущий ID: ${userId}, Переключаемся на: ${accountId}`);

      if (!accountId) {
          console.error("❌ [ERROR] Не указан accountId");
          return res.status(400).json({ message: 'Не указан ID аккаунта' });
      }

      // Проверяем, связан ли этот аккаунт с текущим пользователем
      const result = await pool.query(
          'SELECT * FROM users WHERE id = $1 AND parent_id = $2',
          [accountId, userId]
      );

      // console.log('🔍 [DEBUG] Результат запроса к БД:', result.rows);

      if (result.rows.length === 0) {
          return res.status(403).json({ message: 'Нет доступа к этому аккаунту' });
      }

      // Генерируем новый accessToken
      const accessToken = jwt.sign(
          { id: accountId, role: result.rows[0].role },
          process.env.JWT_SECRET,
          { expiresIn: '1h' }
      );

      // console.log(`✅ [SUCCESS] Аккаунт переключен. Новый токен: ${accessToken}`);

      res.json({ accessToken, role: result.rows[0].role });
  } catch (error) {
      console.error('❌ [ERROR] Ошибка при переключении аккаунта:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const unlinkAccount = async (req, res) => {
  const userId = req.user.id;
  const { accountId } = req.body;

  try {
      const result = await pool.query(
          'UPDATE users SET parent_id = NULL WHERE id = $1 AND parent_id = $2 RETURNING id',
          [accountId, userId]
      );

      if (result.rowCount === 0) {
          return res.status(403).json({ message: 'Этот аккаунт не принадлежит вам' });
      }

      res.json({ message: 'Аккаунт успешно отвязан' });
  } catch (error) {
      console.error('Ошибка при отвязке аккаунта:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};


module.exports = { handleGetUsers, handleCreateUser, getUserById, getProfile, updateProfile, getUserData, getWeightHistory, recordWeight,
  getBodyMeasurements, updateBodyMeasurements, getBodyMeasurementsHistory, recordBodyMeasurements, updateWeight,
  getUserNotifications,markNotificationAsRead, updateUserStats, updateUserRole, getLinkedAccounts, linkAccount,
  switchAccount, assignRandomAvatar, getUserData, getAvatarByUserId, unlinkAccount, //getUserPermissions
  };
