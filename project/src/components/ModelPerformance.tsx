import React from 'react';

interface ModelPerformanceProps {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  supportVectors: number;
  isTraining: boolean;
}

export const ModelPerformance: React.FC<ModelPerformanceProps> = ({
  accuracy,
  precision,
  recall,
  f1Score,
  supportVectors,
  isTraining
}) => {
  const metrics = [
    { label: 'Accuracy', value: accuracy, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Precision', value: precision, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Recall', value: recall, color: 'text-yellow-600', bg: 'bg-yellow-100' },
    { label: 'F1-Score', value: f1Score, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Model Performance</h3>
      
      {isTraining ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-600">Training model...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {metrics.map((metric, index) => (
              <div key={index} className={`p-4 rounded-lg ${metric.bg}`}>
                <div className="text-2xl font-bold mb-1" style={{ color: metric.color.replace('text-', '') }}>
                  {(metric.value * 100).toFixed(1)}%
                </div>
                <div className="text-sm font-medium text-gray-700">{metric.label}</div>
                <div className="w-full bg-white bg-opacity-50 rounded-full h-2 mt-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500`}
                    style={{ 
                      width: `${metric.value * 100}%`,
                      backgroundColor: metric.color.replace('text-', '').replace('-600', '-500')
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-gray-700 font-medium">Support Vectors</span>
              <span className="text-xl font-bold text-gray-800">{supportVectors}</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Fewer support vectors indicate better generalization
            </p>
          </div>
        </>
      )}
    </div>
  );
};