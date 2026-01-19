
import React from 'react';
import {
    Ghost,
    Settings,
    BookOpen,
    HelpCircle,
    Plus,
    Database,
    Search,
    LayoutGrid
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, id, activeView, onNavigate }) => (
    <button
        onClick={() => onNavigate(id)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium
    ${activeView === id
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
    >
        <Icon className="w-5 h-5" />
        <span className="truncate">{label}</span>
    </button>
);

const Sidebar = ({ activeView, onNavigate }) => {
    return (
        <aside className="w-64 h-screen bg-sidebar-bg border-r border-sidebar-border flex flex-col flex-shrink-0">
            {/* Brand Header */}
            <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
                <div className="flex items-center gap-2 text-blue-600 font-semibold tracking-tight">
                    <Plus className="w-5 h-5" />
                    <span>CeregraphX</span>
                </div>
            </div>

            {/* Action Button */}
            <div className="p-4">
                <button
                    onClick={() => onNavigate('runs')}
                    className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 shadow-sm hover:bg-gray-50 text-gray-700 py-2 rounded-lg text-sm font-medium transition-colors">
                    <Plus className="w-4 h-4" />
                    <span>New Run</span>
                </button>
            </div>

            {/* Main Navigation */}
            <nav className="flex-1 px-2 space-y-1 overflow-y-auto">
                <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Workspace
                </div>
                <SidebarItem icon={Ghost} label="Agent Runs" id="runs" activeView={activeView} onNavigate={onNavigate} />
                <SidebarItem icon={Database} label="Knowledge" id="knowledge" activeView={activeView} onNavigate={onNavigate} />
                <SidebarItem icon={BookOpen} label="Notes" id="notes" activeView={activeView} onNavigate={onNavigate} />

                <div className="mt-6 px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Tools
                </div>
                <SidebarItem icon={Search} label="Explorer" id="explorer" activeView={activeView} onNavigate={onNavigate} />
                <SidebarItem icon={LayoutGrid} label="Apps" id="apps" activeView={activeView} onNavigate={onNavigate} />
            </nav>

            {/* Footer / User */}
            <div className="p-4 border-t border-sidebar-border space-y-1">
                <SidebarItem icon={HelpCircle} label="Help & Docs" id="help" activeView={activeView} onNavigate={onNavigate} />
                <SidebarItem icon={Settings} label="Settings" id="settings" activeView={activeView} onNavigate={onNavigate} />
            </div>
        </aside>
    );
};

export default Sidebar;
