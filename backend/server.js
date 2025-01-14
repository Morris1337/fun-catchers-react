const express = require('express');
const cron = require('node-cron');
const cors = require('cors');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts'); // Импорт маршрута для постов
const authenticateToken = require('./middleware/authenticateToken');
const redis = require('redis');
const client = redis.createClient();

const app = express();

app.use('/uploads', express.static('uploads'));

// Разрешаем CORS для фронтенда
app.use(cors({ origin: '*' })); // URL фронтенда

// Позволяем Express парсить JSON-тело запросов
app.use(express.json());

// Пример простого маршрута
app.get('/', (req, res) => {
  res.send('Hello from backend!');
});

// Подключение маршрутов (ниже мы создадим файлы в директории routes)
// const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes); // Подключение маршрута для постов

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



// CRON-задача для финализации активностей  
cron.schedule('0 * * * *', async () => {
  try {
    // Находим завершенные активности
    const completedActivities = await pool.query(`
      SELECT a.id, a.rating_points, a.currency_reward, ap.user_id
      FROM activities a
      JOIN activity_participants ap ON a.id = ap.activity_id
      WHERE a.end_time < NOW() AND ap.confirmed = TRUE
    `);

    // Распределяем награды
    for (const activity of completedActivities.rows) { // Здесь activity объявляется
      await pool.query(
        `UPDATE users SET 
            rating = rating + $1,
            currency = currency + $2
         WHERE id = $3`,
        [activity.rating_points, activity.currency_reward, activity.user_id]
      );

      await pool.query(
        `UPDATE users SET 
            notifications = COALESCE(notifications, '[]'::jsonb) || $1::jsonb
         WHERE id = $2`,
        [JSON.stringify({
            type: 'reward',
            message: `You received ${activity.rating_points} points and ${activity.currency_reward} currency for activity!`,
            date: new Date(),
        }), activity.user_id]
      );
    }

    // Удаляем завершенные активности
    await pool.query(`DELETE FROM activities WHERE end_time < NOW()`);
    console.log('Completed activities finalized and cleaned.');
  } catch (error) {
    console.error('Error finalizing activities:', error);
  }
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
