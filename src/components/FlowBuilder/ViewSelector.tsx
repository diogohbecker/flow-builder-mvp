import React from 'react';
import { List } from 'lucide-react';

const ViewSelector: React.FC = () => {
  return (
    <div className="flex items-center space-x-2 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 transition-colors">
      <List className="w-4 h-4" />
      <span className="hidden xs:inline font-medium">List</span>
    </div>
  );
};

export default ViewSelector;
