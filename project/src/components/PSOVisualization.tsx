import React from 'react';

interface PSOVisualizationProps {
  optimizationHistory: number[];
  currentIteration: number;
  isOptimizing: boolean;
}

export const PSOVisualization: React.FC<PSOVisualizationProps> = ({
  optimizationHistory,
  currentIteration,
  isOptimizing
}) => {
  const maxFitness = Math.max(...optimizationHistory, 0);
  const minFitness = Math.min(...optimizationHistory, 0);
  const range = maxFitness - minFitness || 1;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">PSO Optimization Progress</h3>
      
      {isOptimizing ? (
        <div className="flex items-center justify-center py-4">
          <div className="animate-pulse flex items-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-500 mr-3"></div>
            <span className="text-gray-600">Optimizing features... Iteration {currentIteration}</span>
          </div>
        </div>
      ) : (
        <p className="text-gray-600 mb-4">
          Feature selection optimization using Particle Swarm Optimization
        </p>
      )}
      
      <div className="relative h-48 bg-gray-50 rounded-lg p-4 overflow-hidden">
        <svg className="w-full h-full">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((y) => (
            <line
              key={y}
              x1="0"
              y1={`${y * 100}%`}
              x2="100%"
              y2={`${y * 100}%`}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          ))}
          
          {/* Optimization curve */}
          {optimizationHistory.length > 1 && (
            <polyline
              fill="none"
              stroke="#0d9488"
              strokeWidth="2"
              points={optimizationHistory
                .map((fitness, index) => {
                  const x = (index / (optimizationHistory.length - 1)) * 100;
                  const y = (1 - (fitness - minFitness) / range) * 100;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
          )}
          
          {/* Current best point */}
          {optimizationHistory.length > 0 && (
            <circle
              cx={`${((optimizationHistory.length - 1) / Math.max(optimizationHistory.length - 1, 1)) * 100}%`}
              cy={`${(1 - (optimizationHistory[optimizationHistory.length - 1] - minFitness) / range) * 100}%`}
              r="4"
              fill="#0d9488"
              className="animate-pulse"
            />
          )}
        </svg>
        
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 -ml-12">
          <span>{maxFitness.toFixed(3)}</span>
          <span>{((maxFitness + minFitness) / 2).toFixed(3)}</span>
          <span>{minFitness.toFixed(3)}</span>
        </div>
      </div>
      
      <div className="mt-4 flex justify-between text-sm text-gray-500">
        <span>Iteration 0</span>
        <span>Current Best: {optimizationHistory[optimizationHistory.length - 1]?.toFixed(4) || 'N/A'}</span>
        <span>Iteration {optimizationHistory.length - 1}</span>
      </div>
    </div>
  );
};