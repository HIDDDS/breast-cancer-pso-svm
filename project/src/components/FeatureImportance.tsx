import React from 'react';
import { FEATURE_NAMES } from '../data/breastCancerData';

interface FeatureImportanceProps {
  selectedFeatures: boolean[];
  featureScores: number[];
  onFeatureToggle: (index: number) => void;
}

export const FeatureImportance: React.FC<FeatureImportanceProps> = ({
  selectedFeatures,
  featureScores,
  onFeatureToggle
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Feature Selection</h3>
      <p className="text-gray-600 mb-6">
        PSO-optimized feature selection for improved model performance
      </p>
      
      <div className="space-y-3">
        {FEATURE_NAMES.map((name, index) => {
          const score = featureScores[index] || 0;
          const isSelected = selectedFeatures[index];
          
          return (
            <div
              key={index}
              className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                isSelected 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
              onClick={() => onFeatureToggle(index)}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`font-medium ${isSelected ? 'text-blue-800' : 'text-gray-700'}`}>
                  {name}
                </span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    Score: {score.toFixed(3)}
                  </span>
                  <div className={`w-4 h-4 rounded border-2 ${
                    isSelected 
                      ? 'bg-blue-500 border-blue-500' 
                      : 'border-gray-300'
                  }`}>
                    {isSelected && (
                      <svg className="w-3 h-3 text-white m-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all ${
                    isSelected ? 'bg-blue-500' : 'bg-gray-400'
                  }`}
                  style={{ width: `${Math.max(score * 100, 5)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>{selectedFeatures.filter(Boolean).length}</strong> features selected out of {FEATURE_NAMES.length}
        </p>
      </div>
    </div>
  );
};