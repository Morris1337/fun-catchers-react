import React, { createContext, useState, useEffect } from "react";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [forceUpdate, setForceUpdate] = useState(false); // Флаг для перерисовки

    useEffect(() => {
        const storedUserId = localStorage.getItem("userId");
        const storedRole = localStorage.getItem("userRole");

        if (storedUserId) {
            setUser({ id: storedUserId, role: storedRole });
        }
    }, []);

    const switchUser = (newUserId, newRole, newToken) => {
        console.log("Переключение на пользователя:", newUserId, newRole);
      
        localStorage.setItem("userId", newUserId);
        localStorage.setItem("userRole", newRole);
        if (newToken) localStorage.setItem("accessToken", newToken);
      
        setUser({ id: newUserId, role: newRole });
      
        // 🔥 Форсируем обновление всех компонентов
        setForceUpdate((prev) => !prev);
      };
      
      
    return (
        <UserContext.Provider value={{ user, setUser, switchUser, forceUpdate }}>
            {children}
        </UserContext.Provider>
    );
};
