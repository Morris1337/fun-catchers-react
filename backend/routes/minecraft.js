// routes/minecraft.js

const express = require('express');
const router = express.Router();
const { getTotalEffects } = require('../services/effectsService');
const { getBalance, transferCurrency, updatePlayerStats, getPlayerStatsByUserId, getStatsByUuid, updateStatsByUuid,
    getAvailableStatPoints, distributeStatPoint, getFullStatPanel, getHealthStatsByUuid, playerStatsHandler, recalcBonusHealth,
    getUserIdByUsername, resolveUserIdByUsername, getPlayerClassByUuid, getPlayerExp, getPermissionsByExp,
    permissionCheck, getPermissionList, updateMana, getStatEffects 
  } = require('../controllers/minecraftController');
const { luckyPermsMinecraftPermissions } = require('../controllers/permissionsController');

router.post('/balance', getBalance);
router.post('/transfer', transferCurrency);
router.route('/player-stats/:uuid')
  .get(playerStatsHandler)
  .post(playerStatsHandler);
router.post('/player-stats', updatePlayerStats); // Берем данные из майнкрафта
router.get('/player-id/:userId', getPlayerStatsByUserId);
// router.get('/player-stats/:uuid', getPlayerStats); // закидываем на сайт
router.get('/stats/:uuid', getStatsByUuid);
router.put('/stats/:uuid', updateStatsByUuid);
router.post('/recalc-bonus/:uuid', recalcBonusHealth);

router.get('/available-points/:username', getAvailableStatPoints);
router.post('/distribute-stat', distributeStatPoint);

router.get('/full-stats/:userId', getFullStatPanel);
router.get('/effects/:uuid', getTotalEffects);
router.get('/health-stats/:uuid', getHealthStatsByUuid); // ✅ новый эндпоинт
router.get('/users/user-id/:username', getUserIdByUsername);
router.get('/resolve-user/:username', resolveUserIdByUsername);
// router.get('/permissions/:uuid', luckyPermsMinecraftPermissions);
router.get('/class/:uuid', getPlayerClassByUuid);
router.get('/exp/:uuid', getPlayerExp);
router.get('/permissions/:uuid', getPermissionsByExp);
router.get('/permission-check/:uuid', getPermissionList);
router.post('/update-mana', updateMana)
router.get('/stat-effects/:statName', getStatEffects);


module.exports = router;
