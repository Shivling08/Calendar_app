import React, { useState } from 'react';

const Account = () => {
  const [settings, setSettings] = useState({
    name: localStorage.getItem('userName') || '',
    eventNotifications: localStorage.getItem('eventNotifications') === 'true',
    theme: localStorage.getItem('theme') || 'light'
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setSettings(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Save to localStorage
    localStorage.setItem(name === 'name' ? 'userName' : name, newValue);
  };

  return (
    <div className="account-page">
      <h2>Account Settings</h2>
      <div className="settings-form">
        <div className="form-group">
          <label htmlFor="name">Display Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={settings.name}
            onChange={handleChange}
            placeholder="Enter your name"
          />
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              name="eventNotifications"
              checked={settings.eventNotifications}
              onChange={handleChange}
            />
            Enable Event Notifications
          </label>
        </div>

        <div className="form-group">
          <label htmlFor="theme">Theme</label>
          <select
            id="theme"
            name="theme"
            value={settings.theme}
            onChange={handleChange}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default Account;