import React from 'react';

export default function MetricCard({ title, value, icon, description, color }) {
  const getColorClass = () => {
    if (!color) return 'text-gray-800';
    
    switch (color) {
      case 'green':
        return 'text-green-600';
      case 'red':
        return 'text-red-600';
      case 'orange':
        return 'text-orange-600';
      case 'blue':
        return 'text-blue-600';
      default:
        return 'text-gray-800';
    }
  };

  return (
    <div className="bg-white p-4 rounded-md shadow-sm">
      <div className="flex items-center mb-2">
        {icon && <span className="mr-2 text-blue-500">{icon}</span>}
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <div className={`text-2xl font-bold mb-1 ${getColorClass()}`}>{value}</div>
      {description && <p className="text-sm text-gray-500">{description}</p>}
    </div>
  );
}