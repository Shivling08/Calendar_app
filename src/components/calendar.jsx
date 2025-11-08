import { useEffect, useState } from 'react';
import staticEvents from '../data/events.json';

const Calendar = ({ onEventsUpdate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  // events stored as { 'YYYY-MM-DD': [event, ...] }
  const [events, setEvents] = useState({});
  const [newEvent, setNewEvent] = useState({ title: '', description: '', startTime: '00:00', endTime: '01:00', color: '#2563eb' });

  // Get days in month
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  // Get first day of month (0 = Sunday)
  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  // Helper to format Date -> YYYY-MM-DD
  const formatKey = (date) => {
    const d = (date instanceof Date) ? date : new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const todayKey = formatKey(new Date());

  // load static events into state on mount
  useEffect(() => {
    const grouped = {};
    (staticEvents || []).forEach(ev => {
      const key = formatKey(ev.date);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(ev);
    });
    setEvents(grouped);
    onEventsUpdate?.(grouped);
  }, []);

  // Navigate months
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  // Handle date click for adding events
  const handleDateClick = (day) => {
    const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = formatKey(dateObj);
    setSelectedDate(dateStr);
    setShowEventModal(true);
  };

  // Handle event submission
  const handleEventSubmit = (e) => {
    e.preventDefault();
    if (selectedDate && newEvent.title) {
      const updatedEvents = {
        ...events,
        [selectedDate]: [...(events[selectedDate] || []), { ...newEvent }]
      };
      setEvents(updatedEvents);
      onEventsUpdate?.(updatedEvents);
      setNewEvent({ title: '', description: '', startTime: '00:00', endTime: '01:00', color: '#2563eb' });
      setShowEventModal(false);
    }
  };

  // Generate calendar grid
  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="day-cell empty"></div>);
    }

    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = formatKey(dateObj);
      const dayEvents = events[dateStr] || [];
      const hasEvents = dayEvents.length > 0;

      // detect conflicts for this day's events: map indexes that overlap
      const toMinutes = (t) => {
        if (!t) return 0;
        const [hh, mm] = String(t).split(':').map(Number);
        return hh * 60 + (mm || 0);
      };
      const sorted = dayEvents.map((ev, i) => ({ ...ev, __i: i })).sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
      const conflictMap = new Set();
      for (let i = 0; i < sorted.length; i++) {
        const a = sorted[i];
        const aStart = toMinutes(a.startTime);
        const aEnd = toMinutes(a.endTime);
        for (let j = i + 1; j < sorted.length; j++) {
          const b = sorted[j];
          const bStart = toMinutes(b.startTime);
          if (bStart < aEnd) {
            conflictMap.add(a.__i);
            conflictMap.add(b.__i);
          } else break;
        }
      }

      days.push(
        <div
          key={day}
          className={`day-cell ${hasEvents ? 'has-events' : ''} ${dateStr === todayKey ? 'today' : ''}`}
          onClick={() => handleDateClick(day)}
        >
          <span className="day-number">{day}</span>
          {hasEvents && (
            <div className="day-events">
              {dayEvents.map((event, idx) => (
                <div
                  key={idx}
                  className={`event-pill ${conflictMap.has(idx) ? 'conflict' : ''}`}
                  style={{ backgroundColor: event.color || '#2563eb' }}
                  title={`${event.title} (${event.startTime || ''}-${event.endTime || ''})`}
                >
                  {event.title}
                </div>
              ))}
              {conflictMap.size > 0 && <div className="conflict-indicator">⚠️</div>}
            </div>
          )}
        </div>
      );
    }

    return days;
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="calendar">
      <div className="calendar-nav">
        <button onClick={prevMonth}>&lt; Prev</button>
        <h2>{months[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
        <button onClick={nextMonth}>Next &gt;</button>
      </div>

      <div className="calendar-header">
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>

      <div className="calendar-grid">
        {renderCalendar()}
      </div>

      {showEventModal && (
        <div className="event-modal">
          <div className="modal-content">
            <h3>Add Event for {selectedDate}</h3>
            <form onSubmit={handleEventSubmit}>
              <input
                type="text"
                placeholder="Event Title"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              />
              <div className="time-inputs">
                <div className="form-group">
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Color</label>
                <input
                  type="color"
                  value={newEvent.color}
                  onChange={(e) => setNewEvent({ ...newEvent, color: e.target.value })}
                />
              </div>
              <textarea
                placeholder="Event Description"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              />
              <div className="modal-buttons">
                <button type="submit">Add Event</button>
                <button type="button" onClick={() => setShowEventModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;