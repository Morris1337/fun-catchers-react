const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts'); // Импорт маршрута для постов
const authenticateToken = require('./middleware/authenticateToken');

const app = express();

app.use('/uploads', express.static('uploads'));

// Разрешаем CORS для фронтенда
app.use(cors({ origin: 'http://localhost:3000' })); // URL фронтенда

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

