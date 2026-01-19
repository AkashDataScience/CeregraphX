
import React, { useState } from 'react';
import {
  Database,
  BookOpen,
  Search,
  LayoutGrid,
  HelpCircle,
  Settings
} from 'lucide-react';
import DashboardLayout from './layouts/DashboardLayout';
import ChatInterface from './components/ChatInterface';
import PlaceholderView from './components/PlaceholderView';

function App() {
  const [activeView, setActiveView] = useState('runs');

  const renderContent = () => {
    switch (activeView) {
      case 'runs':
        return <ChatInterface />;
      case 'knowledge':
        return <PlaceholderView title="Knowledge Base" icon={Database} />;
      case 'notes':
        return <PlaceholderView title="Notes" icon={BookOpen} />;
      case 'explorer':
        return <PlaceholderView title="Data Explorer" icon={Search} />;
      case 'apps':
        return <PlaceholderView title="Apps Integration" icon={LayoutGrid} />;
      case 'help':
        return <PlaceholderView title="Help & Documentation" icon={HelpCircle} />;
      case 'settings':
        return <PlaceholderView title="Settings" icon={Settings} />;
      default:
        return <ChatInterface />;
    }
  };

  return (
    <DashboardLayout activeView={activeView} onNavigate={setActiveView}>
      {renderContent()}
    </DashboardLayout>
  );
}

export default App;
