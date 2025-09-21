import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Templates from './components/Templates';
import Meeting from './components/Meeting';
import History from './components/History';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshDashboard, setRefreshDashboard] = useState(0);

  const handleMeetingComplete = () => {
    setRefreshDashboard(prev => prev + 1);
    setActiveTab('dashboard');
  };
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard key={refreshDashboard} />;
      case 'templates':
        return <Templates />;
      case 'meeting':
        return <Meeting onMeetingComplete={handleMeetingComplete} />;
      case 'history':
        return <History />;
      default:
        return <Dashboard key={refreshDashboard} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default App;