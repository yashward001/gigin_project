'use client';

import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

export default function GaugeChart({ value, title, color = 'blue', size = 'medium' }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const getColorScheme = () => {
    switch (color) {
      case 'green':
        return {
          main: '#4CAF50',
          light: 'rgba(76, 175, 80, 0.2)',
        };
      case 'red':
        return {
          main: '#FF5722',
          light: 'rgba(255, 87, 34, 0.2)',
        };
      case 'orange':
        return {
          main: '#FF9800',
          light: 'rgba(255, 152, 0, 0.2)',
        };
      default: // blue
        return {
          main: '#1E88E5',
          light: 'rgba(30, 136, 229, 0.2)',
        };
    }
  };

  const colorScheme = getColorScheme();
  
  useEffect(() => {
    const ctx = chartRef.current.getContext('2d');
    
    // Destroy any existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }
    
    // Create the new chart
    chartInstance.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [
          {
            data: [value, 100 - value],
            backgroundColor: [colorScheme.main, '#f0f0f0'],
            borderWidth: 0,
            circumference: 180,
            rotation: 270,
          },
        ],
      },
      options: {
        cutout: '75%',
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          tooltip: {
            enabled: false,
          },
          legend: {
            display: false,
          },
        },
      },
    });
    
    // Cleanup on unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [value, colorScheme]);
  
  // Determine size class
  const sizeClass = size === 'large' ? 'h-48' : size === 'small' ? 'h-32' : 'h-40';

  return (
    <div className="bg-white p-4 rounded-md shadow-sm flex flex-col items-center">
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <div className={`relative ${sizeClass} w-full`}>
        <canvas ref={chartRef}></canvas>
        <div className="absolute inset-0 flex items-center justify-center flex-col" style={{ marginTop: '20px' }}>
          <span className={`text-3xl font-bold ${value > 80 ? 'text-green-600' : value > 50 ? 'text-orange-600' : 'text-red-600'}`}>
            {value}
          </span>
          <span className="text-sm text-gray-500">out of 100</span>
        </div>
      </div>
    </div>
  );
}