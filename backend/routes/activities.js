const express = require('express');
const { createActivity, getActivities, participateInActivity, confirmParticipation, 
    getStatuses, addStatus, leaveActivity, finalizeActivity, getMonthlyActivityStats,
    getUserStatistics, joinActivity, getParticipants, getFullStatistics, getStatistics,
    toggleGymState, gymVisit, getGymState, getGymActivity, deleteOldActivities   } = require('../controllers/activitiesController');
const authenticateToken = require('../middleware/authenticateToken');
const { checkRoles } = require('../middleware/roleMiddleware');


const router = express.Router();

// Только администратор, тренер или модератор могут создавать активности
router.post('/create', authenticateToken, checkRoles(['superadmin', 'admin', 'coach', 'moderator']), createActivity);

// Только администратор может добавлять статусы
router.post('/add-status', authenticateToken, checkRoles(['superadmin']), addStatus);

  
// Получить все активности
router.get('/', authenticateToken, getActivities);

// Участвовать в активности
router.post('/participate', authenticateToken, participateInActivity);
// router.get('/participants/:activityId', authenticateToken, checkRoles(['admin', 'coach', 'moderator']), getParticipants);
router.get('/participants/:activityId', authenticateToken, getParticipants);
// Обновление данных об участии
router.post('/confirm', authenticateToken, confirmParticipation);

// router.post('/api/activities/create', authenticateToken, checkRoles(['superadmin', 'admin', 'coach', 'moderator']), async (req, res) => {
//     const { title, description, start_time, end_time, max_participants, rating_points, currency_reward, status } = req.body;

//     if (!title || !description || !start_time || !end_time || !max_participants || !rating_points || !currency_reward || !status) {
//         return res.status(400).json({ message: 'All fields are required' });
//     }

//     try {
//         await pool.query(
//             `INSERT INTO activities (title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, created_by) 
//              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
//             [title, description, start_time, end_time, max_participants, rating_points, currency_reward, status, req.user.id]
//         );
//         res.status(201).json({ message: 'Activity created successfully' });
//     } catch (error) {
//         console.error('Error creating activity:', error);
//         res.status(500).json({ message: 'Server error' });
//     }
// });


// Подтвердить участие (только для админов/тренеров)
router.post('/confirm', authenticateToken, checkRoles(['superadmin', 'admin', 'coach']), confirmParticipation);

router.get('/statistics', authenticateToken, getUserStatistics);

router.get('/admin/statuses', authenticateToken, getStatuses);
router.post('/admin/statuses', authenticateToken, checkRoles(['superadmin', 'admin']), addStatus);

router.post('/leave', authenticateToken, leaveActivity);

router.post('/finalize/:activityId', authenticateToken, checkRoles(['superadmin', 'admin', 'moderator', 'trainer']), finalizeActivity);

router.get('/statistics/monthly', authenticateToken, getMonthlyActivityStats);

router.get('/statistics/full', authenticateToken, getStatistics);

router.post('/gym-visit', authenticateToken, gymVisit);
router.get('/gym-state', authenticateToken, getGymState);
router.post('/toggle-gym', authenticateToken, checkRoles(['superadmin', 'admin', 'trainer']), toggleGymState);
router.get('/gym', authenticateToken, getGymActivity);

router.delete('/delete-old', authenticateToken, checkRoles(['superadmin','admin']), deleteOldActivities);


module.exports = router;
