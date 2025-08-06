import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../../../utils/api';
import './MainEventsPreview.scss';

export default function MainEventsPreview() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await API.get('/activities/main/public');
        const filtered = response.data.filter(
          (act) =>
            ['event', 'competition', 'events', 'competitions'].includes(act.status) &&
            act.show_on_main
        );
        setEvents(filtered);
      } catch (err) {
        console.error('Ошибка при загрузке публичных мероприятий:', err);
      }
    };

    fetchEvents();
  }, []);

  return (
    <section className="main-events-preview">
      <h2>🏆 Galvenie notikumi</h2>
      <div className="event-cards">
        {events.map((event) => (
          <div key={event.id} className="event-card">
            <Link to={`/activity/${event.id}`}>
              <img src={`https://fc-server.zapto.org${event.image_url}`} alt={event.title} />
              <h3>{event.title}</h3>
            </Link>
            <p>{event.description}</p>
          </div>
        ))}
        {events.length === 0 && <p>Nav pieejamu notikumu.</p>}
      </div>
    </section>
  );
}
