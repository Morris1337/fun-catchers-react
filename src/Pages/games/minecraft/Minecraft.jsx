import React from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom';
import './mcWikiStyle.scss'; // Импортируем стили для Minecraft

export default function Minecraft() {
        const navigate = useNavigate();
  return (
     <>
        <div className="minecraft-wiki">
            <h2>Навигация по Minecraft</h2>
            <nav style={{ marginBottom: 20 }}>
                <button style={{ marginRight: 10 }} onClick={() => {navigate("start")}}>
                    Главная
                </button>
                <button style={{ marginRight: 10 }} onClick={() => {navigate("mcLogin")}}>
                    Вход
                </button>
                <button style={{ marginRight: 10 }} onClick={() => {navigate("mcStats")}}>
                    Характеристики
                </button>
                {/* Добавь ещё кнопки/ссылки для других серверов/игр */}
            </nav>
            <Outlet />
        </div>
     </>
  );
}
