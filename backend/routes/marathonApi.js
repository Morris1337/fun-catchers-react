const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authenticateToken');
const { checkPermission, requirePermission } = require('../middleware/roleMiddleware');
const marathonController = require('../controllers/marathonController');

// Добавить трансляцию
router.post('/stream', authenticateToken, requirePermission('manage_maratons'), marathonController.addStream);

// Получить список трансляций
router.get('/streams', marathonController.getStreams);

// Добавить запись тренировки
router.post('/recording', authenticateToken, requirePermission('manage_maratons'), marathonController.addRecording);

// Получить список записей тренировок
router.get('/recordings', marathonController.getRecordings);

// Добавить данные о питании
router.post('/meal', authenticateToken, requirePermission('manage_maratons'), marathonController.addMeal);

// Получить данные о питании
router.get('/meals', marathonController.getMeals);

router.post('/daily-task', authenticateToken, requirePermission('manage_maratons'), marathonController.addDailyTask);

// Получить список ежедневных заданий
router.get('/daily-tasks', marathonController.getDailyTasks);

// Отметить дейлик как выполненный
router.post('/complete-task', authenticateToken, marathonController.completeDailyTask);

// Получить список выполненных заданий
router.get('/completed-tasks', authenticateToken, marathonController.getCompletedTasks);

module.exports = router;
