const pool = require('../db');

// Добавить трансляцию
const addStream = async (req, res) => {
    const { bunny_url, title } = req.body;
    try {
      await pool.query(
        'INSERT INTO marathon.streams (bunny_url, title) VALUES ($1, $2)', 
        [bunny_url, title]
      );
      res.status(201).json({ message: 'Трансляция добавлена' });
    } catch (error) {
      console.error('Ошибка при добавлении трансляции:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  };
  

// Добавить запись тренировки
const addRecording = async (req, res) => {
    const { bunny_url, title, publish_at } = req.body;
    try {
      await pool.query(
        'INSERT INTO marathon.recordings (bunny_url, title, publish_at) VALUES ($1, $2, $3)', 
        [bunny_url, title, publish_at || null]
      );
      res.status(201).json({ message: 'Запись добавлена' });
    } catch (error) {
      console.error('Ошибка при добавлении записи:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  };
  

// Добавить данные о питании
const addMeal = async (req, res) => {
  let { id, meals, publish_at } = req.body;

  if (!id || !meals || typeof id !== 'number') {
    return res.status(400).json({ message: 'Неверные данные (id должен быть числом)' });
  }

  try {
    const query = `
      INSERT INTO marathon.meals (id, breakfast, lunch, dinner, snack, publish_at, created_at) 
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
    `;

    await pool.query(query, [
      id,
      JSON.stringify(meals.breakfast || []), 
      JSON.stringify(meals.lunch || []), 
      JSON.stringify(meals.dinner || []),
      JSON.stringify(meals.snack || []),
      publish_at || new Date().toISOString()  // Если нет времени, используем текущее
    ]);

    res.status(201).json({ message: 'Питание добавлено' });

  } catch (error) {
    console.error("❌ Ошибка при добавлении питания в БД:", error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};



// Получить данные о питании
const getMeals = async (req, res) => {
  const { id } = req.query;
  console.log("🔍 Запрос на получение питания с id:", id);

  try {
    const result = await pool.query('SELECT breakfast, lunch, dinner, snack FROM marathon.meals WHERE publish_at <= NOW() ORDER BY publish_at DESC');
    console.log("📊 Данные из БД:", result.rows);

    // res.json(result.rows.map(row => ({
    //   ...row,
    //   breakfast: JSON.parse(row.breakfast),
    //   lunch: JSON.parse(row.lunch),
    //   dinner: JSON.parse(row.dinner)
    // })));
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка при получении данных о питании:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

const getStreams = async (req, res) => {
    try {
      const result = await pool.query('SELECT * FROM marathon.streams ORDER BY created_at DESC');
      res.json(result.rows);
    } catch (error) {
      console.error('Ошибка при получении списка трансляций:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  };

  const getRecordings = async (req, res) => {
    try {
      const result = await pool.query('SELECT * FROM marathon.recordings WHERE publish_at <= NOW() ORDER BY publish_at DESC');
      res.json(result.rows);
    } catch (error) {
      console.error('Ошибка при получении списка записей тренировок:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  };
  
  // Добавление ежедневных заданий
const addDailyTask = async (req, res) => {
  const { tasks, publish_at } = req.body;
  if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({ message: 'Некорректные данные' });
  }

  try {
      const query = `INSERT INTO marathon.daily_tasks (task, amount, unit, publish_at) VALUES ($1, $2, $3, $4)`;
      for (const task of tasks) {
          await pool.query(query, [task.task, task.amount, task.unit, publish_at || null]);
      }
      res.status(201).json({ message: 'Задания добавлены' });
  } catch (error) {
      console.error('Ошибка при добавлении заданий:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение списка ежедневных заданий
const getDailyTasks = async (req, res) => {
  try {
      const result = await pool.query(
        `SELECT * FROM marathon.daily_tasks 
        WHERE (publish_at IS NOT NULL AND publish_at <= NOW()) 
        ORDER BY publish_at DESC`
      );
      res.json(result.rows);
  } catch (error) {
      console.error('Ошибка при получении заданий:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
  }
};

module.exports = { addStream, addRecording, addMeal, getMeals, getStreams, getRecordings, addDailyTask, getDailyTasks };
