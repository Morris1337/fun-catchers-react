const db = require('../config/db'); // твой кастомный sequelize instance
const { QueryTypes } = require('sequelize'); // enum из библиотеки
const { rolePermissions, extraRolePermissions } = require('../middleware/roleMiddleware'); // ✅ Импортируем роли
const { User, Level } = require('../models');

// async function calculateLevelSequelize(exp, LevelModel) {
//   const sequelizeLevels = await LevelModel.findAll({ order: [['exp_required', 'ASC']] });
//   const levels = sequelizeLevels.map(level => level.dataValues); // 💥 ключевая строка

//   let level = 1;
//   let nextExp = levels[0].exp_required;

//   for (let i = 0; i < levels.length; i++) {
//     if (exp >= levels[i].exp_required) {
//       level = levels[i].level;
//       nextExp = levels[i + 1]?.exp_required || levels[i].exp_required;
//     } else {
//       break;
//     }
//   }

//   const currentLevelExpStart = levels.find(l => l.level === level)?.exp_required || 0;

//   return {
//     level,
//     currentExp: exp - currentLevelExpStart,
//     nextLevelExp: nextExp - currentLevelExpStart
//   };
// }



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
    const users = await pool.query('SELECT id, username, first_name, last_name, birth_date, gender, email, role, weight, category, nodarbibas, club, exp FROM users ORDER BY exp DESC');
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

const getRolesFromDB = async (req, res) => {
  try {
    const result = await pool.query('SELECT name FROM roles'); // Загружаем роли из БД
    const roles = result.rows.map(row => row.name); // Преобразуем в массив строк
    res.json(roles);
  } catch (error) {
    console.error('Ошибка при загрузке ролей из БД:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const jwt = require('jsonwebtoken');

const getProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: '❌ Нет токена!' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const user = await User.findByPk(userId, { raw: true });
    if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

    // Устанавливаем класс по умолчанию
    if (!user.class) {
      user.class = 'E';
      await User.update({ class: 'E' }, { where: { id: userId } });
      user.class = 'E';
    }

    const exp = user.exp || 0;

    // 🔁 Уровень через SQL-функцию
    const [levelInfo] = await db.query(
      'SELECT * FROM calculate_level($1)',
      {
        bind: [exp],
        type: QueryTypes.SELECT
      }
    );

    const level = levelInfo?.level ?? 1;
    const currentExp = levelInfo?.current_exp ?? 0;
    const nextLevelExp = levelInfo?.next_level_exp ?? 0;

    // 🧩 Обработка extra_roles как массива
  const rolesArray = Array.isArray(user.extra_roles) ? user.extra_roles : [];
const pgArray = `{${rolesArray.join(',')}}`;

const [classPermissionsRaw, rolePermissionsRaw, extraPermissionsRaw] = await Promise.all([
  db.query(
    `SELECT permission FROM role_class_permissions WHERE role = :role AND class = :class`,
    { replacements: { role: user.role, class: user.class }, type: QueryTypes.SELECT }
  ),
  db.query(
    `SELECT permission FROM role_permissions WHERE role = :role`,
    { replacements: { role: user.role }, type: QueryTypes.SELECT }
  ),
  rolesArray.length
    ? db.query(
        `SELECT permission FROM role_permissions WHERE role = ANY(:roles)`,
        { replacements: { roles: pgArray }, type: QueryTypes.SELECT }
      )
    : [[]]
]);



    const permissions = [
      ...classPermissionsRaw.map(p => p.permission),
      ...rolePermissionsRaw.map(p => p.permission),
      ...extraPermissionsRaw.map(p => p.permission)
    ];

    res.json({
      ...user,
      level,
      currentExp,
      nextLevelExp,
      permissions: [...new Set(permissions)]
    });

  } catch (err) {
    console.error("❌ Ошибка getProfile:", err);
    res.status(500).json({ message: 'Ошибка сервера', detail: err.message });
  }
};


const updateProfile = async (req, res) => {
  try {
    let userId = req.body.userId;

    // Получение ID из токена, если не передан явно
    if (!userId) {
      const token = req.headers.authorization?.split(" ")[1];
      if (!token) return res.status(401).json({ message: "No token provided" });
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const fieldsToUpdate = {};

    // Только обновляем, если поле действительно пришло
    const updatableFields = [
      "first_name", "last_name", "birth_date", "macibu_darba_vieta",
      "phone", "gender", "weight", "nodarbibas", "body_measurements", "club"
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        fieldsToUpdate[field] = req.body[field];
      }
    }

    // Отдельно обрабатываем пароль Minecraft
    if (req.body.minecraft_password) {
      fieldsToUpdate.minecraft_password = req.body.minecraft_password; // без хэширования
    }

    await user.update(fieldsToUpdate);

    res.json({
      message: "Профиль успешно обновлён",
      user,
    });
  } catch (err) {
    console.error("❌ Sequelize UPDATE error:", err);
    res.status(500).json({ message: "Ошибка сервера", error: err.message });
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
  let { userId, weight } = req.body;

  if (!userId) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    } catch (err) {
      return res.status(403).json({ message: "Invalid token" });
    }
  }

  if (!weight) {
    return res.status(400).json({ message: "Weight is required" });
  }

  try {
    await pool.query(
      "INSERT INTO weight_history (user_id, weight) VALUES ($1, $2)",
      [userId, weight]
    );

    // ✅ Теперь обновляем текущий вес пользователя
    const result = await pool.query(
      "UPDATE users SET weight = $1 WHERE id = $2 RETURNING weight",
      [weight, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    console.log(`✅ [DEBUG] Вес успешно обновлен: ${result.rows[0].weight}`);
    res.json({ message: "Вес успешно обновлен", weight: result.rows[0].weight });
  } catch (err) {
    console.error("Ошибка при записи веса:", err);
    res.status(500).json({ message: "Ошибка сервера" });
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
  let { userId, measurements } = req.body;

  if (!userId) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    } catch (err) {
      return res.status(403).json({ message: "Invalid token" });
    }
  }

  if (!Array.isArray(measurements) || measurements.length === 0) {
    return res.status(400).json({ message: "Invalid measurements format" });
  }

  try {
    await pool.query(
      "INSERT INTO body_measurements_history (user_id, measurements) VALUES ($1, $2)",
      [userId, JSON.stringify(measurements)]
    );
    res.status(201).json({ message: "Measurements saved successfully" });
  } catch (error) {
    console.error("Error saving measurements:", error);
    res.status(500).json({ message: "Error saving measurements" });
  }
};

const updateWeight = async (req, res) => {
  let { userId, weight } = req.body;

  if (!userId) {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    } catch (err) {
      return res.status(403).json({ message: "Invalid token" });
    }
  }

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  if (!weight || isNaN(parseFloat(weight))) {
    return res.status(400).json({ message: "Invalid weight format" });
  }

  weight = parseFloat(weight);

  console.log(`📌 [DEBUG] Обновление веса: userId=${userId}, weight=${weight}`);

  try {
    // ✅ Сначала записываем в историю веса
    await pool.query(
      "INSERT INTO weight_history (user_id, weight, recorded_at) VALUES ($1, $2, NOW())",
      [userId, weight]
    );

    // ✅ Затем обновляем текущий вес
    const result = await pool.query(
      "UPDATE users SET weight = $1 WHERE id = $2 RETURNING weight",
      [weight, userId]
    );

    if (result.rowCount === 0) {
      console.error("❌ [ERROR] Пользователь не найден!");
      return res.status(404).json({ message: "User not found" });
    }

    console.log(`✅ [DEBUG] Вес успешно обновлен и записан в историю: ${result.rows[0].weight}`);
    res.status(200).json({ message: "Weight updated successfully", weight: result.rows[0].weight });
  } catch (error) {
    console.error("❌ Ошибка при обновлении веса:", error);
    res.status(500).json({ message: "Ошибка при обновлении веса" });
  }
};

const updateUserStats = async (req, res) => {
  const { userId, expPoints = 0, currency = 0 } = req.body;

  try {
      const result = await pool.query(
          `UPDATE users 
           SET exp = COALESCE(exp, 0) + $1, 
               currency = COALESCE(currency, 0) + $2 
           WHERE id = $3 
           RETURNING id, exp, currency`,
          [expPoints, currency, userId]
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
  console.log('🔍 req.user:', req.user);

  const { userId, newRole } = req.body;

  if (!userId || !newRole) {
      return res.status(400).json({ message: 'Необходимо указать ID пользователя и новую роль' });
  }

  try {
      if (!req.user || !req.user.role) {
          return res.status(403).json({ message: 'Ошибка: Отсутствует роль в токене пользователя' });
      }

      const permissionsQuery = await pool.query(
          'SELECT permission FROM role_permissions WHERE role = $1', [req.user.role]
      );

      const userPermissions = permissionsQuery.rows.map(row => row.permission);
      if (!userPermissions.includes('manage_roles')) {
          return res.status(403).json({ message: 'У вас нет прав на изменение ролей' });
      }

      const result = await pool.query(
          'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role',
          [newRole, userId]
      );

      if (result.rows.length === 0) {
          return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json({ message: 'Роль пользователя успешно обновлена', user: result.rows[0] });
  } catch (error) {
      console.error('❌ Ошибка обновления роли:', error);
      res.status(500).json({ message: 'Внутренняя ошибка сервера', error: error.message });
  }
};

const updateUserClass = async (req, res) => {
  const { userId, newClass } = req.body;

  if (!userId || !newClass) {
    return res.status(400).json({ message: 'Необходимо указать ID пользователя и новый класс' });
  }

  try {
    const classCheck = await pool.query('SELECT name FROM classes WHERE name = $1', [newClass]);
    if (classCheck.rows.length === 0) {
      return res.status(400).json({ message: 'Некорректный класс' });
    }

    const result = await pool.query(
      'UPDATE users SET class = $1 WHERE id = $2 RETURNING id, username, class',
      [newClass, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    res.json({
      message: 'Класс пользователя успешно обновлен',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('❌ Ошибка обновления класса:', error);
    res.status(500).json({ message: 'Внутренняя ошибка сервера', error: error.message });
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
  getRolesFromDB, updateUserClass};
