import { useState } from 'react'
import './App.css'
import Calendar from './components/calendar'
import Events from './components/Events'
import Account from './components/Account'

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [events, setEvents] = useState({});

  const handleEventAdd = (newEvents) => {
    setEvents(newEvents);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'events':
        return <Events events={events} />;
      case 'account':
        return <Account />;
      default:
        return <Calendar onEventsUpdate={handleEventAdd} />;
    }
  };

  return (
    <div className="App app-center">
      <header className="app-header">
        <h1 className="app-title">Calendar App</h1>
        <nav className="nav">
          <button 
            className={`nav-link ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            Home
          </button>
          <button 
            className={`nav-link ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            Events
          </button>
          <button 
            className={`nav-link ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            Account
          </button>
        </nav>
      </header>

      {renderContent()}
    </div>
  )
}

export default App
