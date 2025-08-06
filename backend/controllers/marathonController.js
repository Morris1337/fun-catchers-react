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
    const result = await pool.query('SELECT breakfast, lunch, dinner, snack, publish_at FROM marathon.meals WHERE publish_at <= NOW() ORDER BY publish_at DESC');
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

const completeDailyTask = async (req, res) => {
  const { user_id, task_id } = req.body;

  if (!user_id || !task_id) {
      return res.status(400).json({ message: "Отсутствуют user_id или task_id" });
  }

  try {
      // Получаем имя и фамилию пользователя
      const userResult = await pool.query(
          `SELECT first_name, last_name FROM users WHERE id = $1`,
          [user_id]
      );

      if (userResult.rows.length === 0) {
          return res.status(404).json({ message: "Пользователь не найден" });
      }

      const { first_name, last_name } = userResult.rows[0];

      await pool.query(
          `INSERT INTO marathon.daily_tasks_completion (user_id, task_id, first_name, last_name)
           VALUES ($1, $2, $3, $4) 
           ON CONFLICT (user_id, task_id) DO UPDATE SET completed_at = NOW()`,
          [user_id, task_id, first_name, last_name]
      );

      res.status(200).json({ message: "Задание отмечено как выполненное" });
  } catch (error) {
      console.error("Ошибка при сохранении выполнения задания:", error);
      res.status(500).json({ message: "Ошибка сервера" });
  }
};

const getCompletedTasks = async (req, res) => {
  const { user_id } = req.query;

  if (!user_id) {
      return res.status(400).json({ message: "user_id обязателен" });
  }

  try {
      const result = await pool.query(
          `SELECT dtc.task_id, dtc.completed_at, dtc.first_name, dtc.last_name, dt.task
           FROM marathon.daily_tasks_completion dtc
           JOIN marathon.daily_tasks dt ON dtc.task_id = dt.id
           WHERE dtc.user_id = $1`,
          [user_id]
      );

      res.json(result.rows);
  } catch (error) {
      console.error("Ошибка при получении выполненных заданий:", error);
      res.status(500).json({ message: "Ошибка сервера" });
  }
};


module.exports = { addStream, addRecording, addMeal, getMeals, getStreams, getRecordings, addDailyTask, 
  getDailyTasks, completeDailyTask, getCompletedTasks };
