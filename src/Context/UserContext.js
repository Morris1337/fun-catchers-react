import React, { createContext, useState, useEffect } from "react";
import API from "../utils/api";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [permissions, setPermissions] = useState([]); // ✅ Добавили permissions
    const [forceUpdate, setForceUpdate] = useState(false); // Флаг для перерисовки

    useEffect(() => {
        const storedUserId = localStorage.getItem("userId");
        const storedRole = localStorage.getItem("userRole");
        const storedUsername = localStorage.getItem("username") || "Неизвестный"; // ✅ Фикс
        const storedToken = localStorage.getItem("accessToken"); // ✅ Проверяем, есть ли сохраненный токен
        const storedMinecraftUuid = localStorage.getItem("minecraft_uuid");

        if (storedUserId && storedToken) {
            const initUser = {
              id: storedUserId,
              role: storedRole,
              username: storedUsername,
              token: storedToken,
            };
            // Загружаем базовые user-данные
            const fetchUserUUID = async () => {
              try {
                const res = await API.get('/users/minecraft-uuid', {
                  headers: { Authorization: `Bearer ${storedToken}` }
                });
        
                const minecraft_uuid = res.data.minecraft_uuid;
        
                setUser(prev => ({
                  ...prev,
                  minecraft_uuid
                }));
              } catch (err) {
                console.error("❌ Не удалось получить minecraft_uuid:", err);
                setUser(initUser); // Даже если UUID нет — устанавливаем пользователя

              }
            };
        
            fetchUserUUID();
          }        


        if (storedUserId && storedToken) {
            setUser({ id: storedUserId, role: storedRole, username: storedUsername, token: storedToken, minecraft_uuid: storedMinecraftUuid });
        }
    }, []);

    useEffect(() => {
        if (!user?.id) return;

        const fetchPermissions = async () => {
            try {
                const response = await API.get('/users/permissions', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
                });

                console.log("🔍 [DEBUG] Полученные разрешения с API:", response.data.permissions);
                setPermissions(response.data.permissions);
            } catch (error) {
                console.error('Ошибка загрузки разрешений:', error);
            }
        };

        fetchPermissions();
    }, [user?.id]); // ✅ permissions обновляются при изменении пользователя

    const loginUser = (id, role, token, minecraft_uuid) => {
        localStorage.setItem('accessToken', token);
        localStorage.setItem('userId', id);
        localStorage.setItem('role', role);
        localStorage.setItem('minecraft_uuid', minecraft_uuid); // ✅ добавлено


        setUser({ id, role, token, minecraft_uuid  }); // ✅ Обновляем состояние, чтобы не перезагружать страницу
    };

    const logoutUser = () => {
        localStorage.clear();
        setUser(null);
        setPermissions([]); // ✅ Очищаем permissions при выходе

    };

    const switchUser = (newUserId, newRole, newToken, newUsername) => {
        console.log("Переключение на пользователя:", newUserId, newRole, newUsername);

        // ✅ Фикс: проверяем `username`, если `undefined`, берем из `localStorage`
        const finalUsername = newUsername || localStorage.getItem("username") || "Неизвестный";

        localStorage.setItem("userId", newUserId);
        localStorage.setItem("userRole", newRole);
        localStorage.setItem("username", finalUsername);
        if (newToken) {
            localStorage.setItem("accessToken", newToken);
        } else {
            newToken = localStorage.getItem("accessToken"); // ✅ Берем старый токен, если нового нет
        }

        setUser({ id: newUserId, role: newRole, username: finalUsername, token: newToken });


        // 🔥 Форсируем обновление всех компонентов
        setForceUpdate((prev) => !prev);
    };

    return (
        <UserContext.Provider value={{ user, setUser, switchUser, permissions, forceUpdate, loginUser, logoutUser }}>
            {children}
        </UserContext.Provider>
    );
};
