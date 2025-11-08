import React from 'react';

const Events = ({ events }) => {
  // Convert events object to array of events with dates
  const eventsList = Object.entries(events).flatMap(([date, dateEvents]) =>
    dateEvents.map(event => ({
      date,
      ...event
    }))
  ).sort((a, b) => {
    // sort by date then by startTime
    const da = new Date(a.date);
    const db = new Date(b.date);
    if (da - db !== 0) return da - db;
    const ta = (a.startTime || '00:00').split(':').map(Number);
    const tb = (b.startTime || '00:00').split(':').map(Number);
    return ta[0]*60 + (ta[1]||0) - (tb[0]*60 + (tb[1]||0));
  });

  return (
    <div className="events-page">
      <h2>All Events</h2>
      <div className="events-list">
        {eventsList.length > 0 ? (
          eventsList.map((event, index) => (
            <div 
              key={index} 
              className="event-card"
              style={{ borderLeft: `4px solid ${event.color || '#2563eb'}` }}
            >
              <div className="event-date">{new Date(event.date).toLocaleDateString()}</div>
              <h3 className="event-title">{event.title}</h3>
              <div className="event-time">{event.startTime} - {event.endTime}</div>
              {event.description && (
                <p className="event-description">{event.description}</p>
              )}
            </div>
          ))
        ) : (
          <p className="no-events">No events scheduled</p>
        )}
      </div>
    </div>
  );
};

export default Events;