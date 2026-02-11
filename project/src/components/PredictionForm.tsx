import React, { useState } from 'react';
import { FEATURE_NAMES } from '../data/breastCancerData';

interface PredictionFormProps {
  selectedFeatures: boolean[];
  onPredict: (features: number[]) => { prediction: number; confidence: number } | null;
}

export const PredictionForm: React.FC<PredictionFormProps> = ({
  selectedFeatures,
  onPredict
}) => {
  const [formData, setFormData] = useState<{ [key: number]: string }>({});
  const [prediction, setPrediction] = useState<{ prediction: number; confidence: number } | null>(null);

  const handleInputChange = (featureIndex: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [featureIndex]: value
    }));
  };

  const handlePredict = () => {
    const features = new Array(FEATURE_NAMES.length).fill(0);
    
    // Only use selected features
    selectedFeatures.forEach((isSelected, index) => {
      if (isSelected) {
        const value = parseFloat(formData[index] || '0');
        features[index] = isNaN(value) ? 0 : value;
      }
    });

    const result = onPredict(features);
    setPrediction(result);
  };

  const handleReset = () => {
    setFormData({});
    setPrediction(null);
  };

  const selectedFeatureIndices = selectedFeatures
    .map((selected, index) => selected ? index : -1)
    .filter(index => index !== -1);

  if (selectedFeatureIndices.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Make Prediction</h3>
        <div className="text-center py-8">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-gray-600">
            Please select features to enable predictions
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Make Prediction</h3>
      <p className="text-gray-600 mb-6">
        Enter normalized values (0-1) for the selected features
      </p>
      
      <div className="space-y-4 mb-6">
        {selectedFeatureIndices.map((featureIndex) => (
          <div key={featureIndex}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {FEATURE_NAMES[featureIndex]}
            </label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={formData[featureIndex] || ''}
              onChange={(e) => handleInputChange(featureIndex, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.0 - 1.0"
            />
          </div>
        ))}
      </div>
      
      <div className="flex space-x-3 mb-6">
        <button
          onClick={handlePredict}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          Predict
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Reset
        </button>
      </div>
      
      {prediction && (
        <div className={`p-4 rounded-lg border-2 ${
          prediction.prediction === 1 
            ? 'border-red-200 bg-red-50' 
            : 'border-green-200 bg-green-50'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-lg">
              {prediction.prediction === 1 ? '⚠️ Malignant' : '✅ Benign'}
            </span>
            <span className={`text-sm ${
              prediction.prediction === 1 ? 'text-red-600' : 'text-green-600'
            }`}>
              Confidence: {(prediction.confidence * 100).toFixed(1)}%
            </span>
          </div>
          <p className={`text-sm ${
            prediction.prediction === 1 ? 'text-red-700' : 'text-green-700'
          }`}>
            {prediction.prediction === 1 
              ? 'The model indicates this sample shows characteristics of malignant tissue. Further medical evaluation is recommended.'
              : 'The model indicates this sample shows characteristics of benign tissue.'
            }
          </p>
        </div>
      )}
    </div>
  );
};