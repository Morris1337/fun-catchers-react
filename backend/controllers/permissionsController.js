    // Импортируем модули
    const _ = require('lodash'); // Если используешь lodash
    const pool = require('../db');
    const bcrypt = require('bcrypt');
    const jwt = require('jsonwebtoken');
    const { validationResult } = require('express-validator');
    const { rolePermissions, extraRolePermissions } = require('../middleware/roleMiddleware'); // ✅ Импортируем роли
    const { validateUserId } = require('../middleware/validateUserId'); // ✅ Импортируем middleware

    const getUserPermissions = async (req, res) => {
        try {
            console.log("🔍 [DEBUG] Запрос разрешений получен!");
            console.log("🔍 [DEBUG] req.user:", req.user);
    
            if (!req.user || !req.user.id) {
                console.error("❌ Ошибка: User ID отсутствует!");
                return res.status(400).json({ message: "User ID is missing in request" });
            }
    
            const userId = req.user.id;
            console.log("🔍 [DEBUG] ID пользователя:", userId);
    
            // 📌 Загружаем данные о пользователе
            const userQuery = await pool.query(`
                SELECT role, class, COALESCE(extra_roles, ARRAY[]::varchar[]) AS extra_roles
                FROM users WHERE id = $1`, [userId]);
    
            if (userQuery.rows.length === 0) {
                console.error("❌ Ошибка: Пользователь не найден!");
                return res.status(404).json({ message: "User not found" });
            }
    
            const { role, class: userClass, extra_roles } = userQuery.rows[0];
    
            if (!role) {
                console.error("❌ Ошибка: У пользователя нет роли!");
                return res.status(500).json({ message: "User role is undefined!" });
            }
    
            console.log(`🔍 [DEBUG] Пользователь: role=${role}, class=${userClass}, extra_roles=${extra_roles}`);
    
            // 📌 Проверка SQL-запросов
            console.log(`🔍 [DEBUG] SQL: Получаем разрешения для роли ${role}`);
            console.log(`🔍 [DEBUG] role =`, role, `Тип:`, typeof role);
console.log(`🔍 [DEBUG] userClass =`, userClass, `Тип:`, typeof userClass);
console.log(`🔍 [DEBUG] extra_roles =`, extra_roles, `Тип:`, typeof extra_roles);

    
            // 📌 Получаем разрешения для роли
            const rolePermissionsQuery = await pool.query(
                `SELECT permission FROM role_permissions WHERE role = $1::TEXT`,
                [role.toString()]
            );
            
            const rolePermissions = rolePermissionsQuery.rows.map(row => row.permission) || [];
            console.log(`✅ [DEBUG] Разрешения по роли:`, rolePermissions);
    
            // 📌 Получаем разрешения по классу
            console.log(`🔍 [DEBUG] SQL: Получаем разрешения для role=${role}, class=${userClass}`);
    
            let classPermissions = [];
            if (userClass) {
                const classPermissionsQuery = await pool.query(
                    `SELECT permission FROM role_class_permissions WHERE role = $1::TEXT AND class = $2::TEXT`,
                    [role.toString(), userClass.toString()]
                );               
                             
                classPermissions = classPermissionsQuery.rows.map(row => row.permission) || [];
            }
            console.log(`✅ [DEBUG] Разрешения по классу:`, classPermissions);
    
            // 📌 Получаем разрешения по дополнительным ролям
            console.log(`🔍 [DEBUG] SQL: Получаем разрешения для доп.ролей ${extra_roles}`);
    
            let extraPermissions = [];
            if (extra_roles.length > 0) {
                const extraRolesPermissionsQuery = await pool.query(
                    `SELECT permission FROM role_permissions WHERE role = ANY($1::TEXT[])`,
                    [extra_roles.map(r => r.toString())]
                );
                
                
                extraPermissions = extraRolesPermissionsQuery.rows.map(row => row.permission) || [];
            }
            console.log(`✅ [DEBUG] Разрешения для доп.ролей:`, extraPermissions);
    
            // 📌 Собираем итоговый список разрешений
            const allPermissions = [...new Set([...rolePermissions, ...classPermissions, ...extraPermissions])];
    
            console.log(`✅ [DEBUG] Итоговые permissions:`, allPermissions);
    
            res.json({ permissions: allPermissions });
    
        } catch (error) {
            console.error("❌ Ошибка при получении разрешений:", error.stack);
            res.status(500).json({ message: "Server error", error: error.message });
        }
    };
    
    const luckyPermsMinecraftPermissions = async (req, res) => {
        const { uuid } = req.params;
        try {
            const user = await pool.query(`SELECT id FROM users WHERE minecraft_uuid = $1`, [uuid]);
            if (user.rows.length === 0) return res.status(404).json({ message: 'Пользователь не найден' });

            req.user = { id: user.rows[0].id };

            // Используем уже существующий метод
            return await getUserPermissions(req, res);
        } catch (e) {
            console.error("❌ Ошибка получения прав для Minecraft:", e);
            return res.status(500).json({ message: 'Ошибка сервера' });
        }
    };

module.exports = { getUserPermissions, luckyPermsMinecraftPermissions };
