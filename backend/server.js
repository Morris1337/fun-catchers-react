const express = require('express');
const WebSocket = require('ws');
const http = require('http'); // Добавляем HTTP-сервер
const path = require('path');
require('dotenv').config();

const cron = require('node-cron');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts'); // Импорт маршрута для постов
const authenticateToken = require('./middleware/authenticateToken');
const redis = require('redis');
const client = redis.createClient();
// const { forgotPassword } = require('./controllers/authController');

// const router = express.Router();
const app = express();
// console.log("🔍 [DEBUG] Токен в запросе:", req.headers.authorization);

// const cookieParser = require('cookie-parser');
// app.use(cookieParser());

app.use((req, res, next) => {
  // console.log(`🔍 [DEBUG] Входящий запрос: ${req.method} ${req.url}`); 
  // console.log("🔍 [DEBUG] Токен     в запросе:", req.headers.authorization);
  next();
});

app.use('/uploads', express.static('uploads'));
app.use('/static/avatars', express.static(path.resolve(__dirname, 'avata-img', 'img')));

// Проверяем, доступны ли файлы
app.get('/debug-avatar/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'avata-img', 'img', req.params.filename);
  res.sendFile(filePath);
});


// app.post('/api/users/forgot-password', forgotPassword);
// Разрешаем CORS для фронтенда
const cors = require('cors');

const allowedOrigins = ['http://localhost:3000', 'https://funcatchers.lv', 'https://fc-server.zapto.org'];

app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.header("Access-Control-Allow-Origin", origin);
        res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        res.header("Access-Control-Allow-Headers", "Authorization, Content-Type");
        res.header("Access-Control-Allow-Credentials", "true");
    }
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});


// Позволяем Express парсить JSON-тело запросов
app.use(express.json());

// Пример простого маршрута
app.get('/', (req, res) => {
  res.send('Hello from backend!');
});

// Подключение маршрутов (ниже мы создадим файлы в директории routes)
// const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);
console.log("✅ userRoutes загружены!");
app.use('/api/posts', postRoutes); // Подключение маршрута для постов
const { switchAccount } = require('./controllers/userController')
app.post('/api/users/switch-account', switchAccount);


// Определяем порт для сервера
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server is running on port ${PORT}`);
});

const pool = require('./db'); // Подключение к базе данных  

app.get('/api/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ message: 'Database connection successful', time: result.rows[0].now });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Database connection failed');
    }
});

app.get('/api/users/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const user = await pool.query('SELECT id, username, email FROM users WHERE id = $1', [id]);

    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    res.json(user.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

app.get('/api/test-token', authenticateToken, (req, res) => {
  res.status(200).json({ message: 'Token is valid' });
});

const authRoutes = require('./routes/users');
app.use('/api/users', authRoutes);

app.use((req, res, next) => {
  console.log(`Request: ${req.method} ${req.url}`);
  next();
});

const activitiesRouter = require('./routes/activities');
app.use('/api/activities', activitiesRouter);
app.use('/static/avata-img', express.static('/var/www/backend/avata-img/img'));

cron.schedule('*/1 * * * *', async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Завершение активностей
    const completedActivities = await client.query(`
      SELECT a.id, a.title, a.rating_points, a.currency_reward, a.status, ap.user_id
      FROM activities a
      JOIN activity_participants ap ON a.id = ap.activity_id
      WHERE a.end_time < NOW() AND ap.attended = TRUE AND a.is_finalized = FALSE
    `);

    for (const activity of completedActivities.rows) {
      const status = activity.status ? activity.status.toLowerCase() : null;

      if (!status || !['trainings', 'competitions', 'events'].includes(status)) {
        console.error(`Некорректный статус активности: ${status}`);
        continue;
      }

      await client.query(`
        UPDATE users 
        SET rating = rating + $1,
            currency = currency + $2,
            ${status}_count = COALESCE(${status}_count, 0) + 1
        WHERE id = $3
      `, [activity.rating_points, activity.currency_reward, activity.user_id]);

      await client.query(`UPDATE activities SET is_finalized = TRUE WHERE id = $1`, [activity.id]);
    }

    // Удаление старых активностей
    const deletedActivities = await client.query(`
      DELETE FROM activities
      WHERE end_time IS NOT NULL
        AND end_time < (NOW() AT TIME ZONE 'UTC' - INTERVAL '7d')
        AND (status IS NULL OR status != 'gym')
      RETURNING id, title, end_time;
    `);
    console.log(`Удалено активностей:`, deletedActivities.rows);
    

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка в CRON-задаче:', error);
  } finally {
    client.release();
  }
});

cron.schedule('0 7 * * *', async () => {
  console.log('Запуск уведомлений о мероприятиях...');
  try {
      const today = new Date().toISOString().split('T')[0];

      const activities = await pool.query(`
          SELECT title, start_time FROM activities
          WHERE start_time::date = $1
      `, [today]);

      if (activities.rows.length === 0) {
          console.log('Нет активностей на сегодня');
          return;
      }

      const users = await pool.query(`SELECT fcm_token FROM users WHERE fcm_token IS NOT NULL`);
      const tokens = users.rows.map(user => user.fcm_token);

      const notificationTitle = 'Сегодняшние мероприятия';
      const notificationBody = activities.rows.map(a => `${a.title} в ${new Date(a.start_time).toLocaleTimeString()}`).join('\n');

      sendNotification(notificationTitle, notificationBody, tokens);
  } catch (error) {
      console.error('Ошибка при отправке уведомлений:', error);
  }
}); 


// Создаём HTTP-сервер и передаём в него приложение Express
const server = http.createServer(app);

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  console.log('Клиент подключен к WebSocket');
  ws.on('message', (message) => {
    console.log('Получено сообщение от клиента:', message);
  });
});

const getCachedActivities = async (req, res) => {
  client.get('activities', async (err, data) => {
      if (err) throw err;

      if (data) {
          res.json(JSON.parse(data));
      } else {
          const activities = await pool.query(`SELECT * FROM activities ORDER BY start_time ASC`);
          client.setex('activities', 3600, JSON.stringify(activities.rows)); // Кеш на 1 час
          res.json(activities.rows);
      }
  });
};

const marathonRoutes = require('./routes/marathonApi'); // Импортируем маршруты марафона
app.use('/api/marathons', marathonRoutes); // Подключаем их к серверу

const permissionsRoutes = require('./routes/users');
app.use('/api/users', permissionsRoutes);

app.use((req, res, next) => {
  console.log("🔍 [DEBUG] req.user в middleware:", req.user);
  next();
});

