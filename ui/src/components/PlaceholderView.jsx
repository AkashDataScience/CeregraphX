
import React from 'react';
import { Construction } from 'lucide-react';

const PlaceholderView = ({ title, icon: Icon }) => {
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in">
            <div className="bg-gray-50 p-6 rounded-full mb-6">
                {Icon ? <Icon className="w-12 h-12 text-gray-400" /> : <Construction className="w-12 h-12 text-gray-400" />}
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
            <p className="text-gray-500 max-w-md">
                This module is currently under development. The <strong>{title}</strong> interface will allow you to manage {title.toLowerCase()} resources directly.
            </p>
        </div>
    );
};

export default PlaceholderView;
