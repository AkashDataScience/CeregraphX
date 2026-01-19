
import React from 'react';
import Sidebar from '../components/Sidebar';

const DashboardLayout = ({ children, activeView, onNavigate }) => {
    return (
        <div className="flex h-screen bg-main-bg overflow-hidden text-gray-900 font-sans">
            <Sidebar activeView={activeView} onNavigate={onNavigate} />
            <main className="flex-1 flex flex-col relative overflow-hidden bg-white">
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;
