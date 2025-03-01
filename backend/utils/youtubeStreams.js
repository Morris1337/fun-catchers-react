const cron = require('node-cron');
const axios = require('axios');
const pool = require('../db');
// AIzaSyC37S_za3fcsPn5SugZqEu71p_gXnkzo_M
const YOUTUBE_API_KEY = 'AIzaSyC37S_za3fcsPn5SugZqEu71p_gXnkzo_M';
const CHANNEL_ID = 'UCZo0FXzlnMcSSa1XDvpG3NQ';

// Функция проверки активных трансляций на YouTube
const checkLiveStreams = async () => {
  try {
    // Запрос к YouTube API для получения активных трансляций
    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        channelId: CHANNEL_ID,
        eventType: 'live',
        type: 'video',
        key: YOUTUBE_API_KEY
      }
    });

    const liveStreams = response.data.items;

    for (const stream of liveStreams) {
      const youtube_url = `https://www.youtube.com/watch?v=${stream.id.videoId}`;
      const title = stream.snippet.title;

      // Проверяем, есть ли уже эта трансляция в БД
      const exists = await pool.query('SELECT * FROM marathon.streams WHERE youtube_url = $1', [youtube_url]);

      if (exists.rows.length === 0) {
        // Если трансляции нет, добавляем её в БД
        await pool.query(
          'INSERT INTO marathon.streams (youtube_url, title) VALUES ($1, $2)',
          [youtube_url, title]
        );
        // console.log('✅ Новая трансляция добавлена:', title);
      } else {
        // console.log('🔄 Трансляция уже существует:', title);
      }
    }
  } catch (error) {
    console.error('🚨 Ошибка при проверке трансляций:', error);
  }
};

// Запускаем CRON-задачу каждые 5 минут
cron.schedule('*/1 * * * *', () => {
  // console.log('🔍 Проверка активных трансляций на YouTube...');
  checkLiveStreams();
});
