import React, { useEffect } from 'react';
import { Activity, Brain, Target, Zap } from 'lucide-react';
import { useBreastCancerModel } from './hooks/useBreastCancerModel';
import { FeatureImportance } from './components/FeatureImportance';
import { ModelPerformance } from './components/ModelPerformance';
import { PSOVisualization } from './components/PSOVisualization';
import { PredictionForm } from './components/PredictionForm';

function App() {
  const {
    isTraining,
    isOptimizing,
    accuracy,
    precision,
    recall,
    f1Score,
    supportVectors,
    selectedFeatures,
    featureScores,
    optimizationHistory,
    currentIteration,
    optimizeFeatures,
    predict,
    toggleFeature,
    hasTrainedModel
  } = useBreastCancerModel();

  useEffect(() => {
    // Auto-start optimization on component mount
    optimizeFeatures();
  }, [optimizeFeatures]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Breast Cancer Prediction System
              </h1>
              <p className="text-gray-600 mt-1">
                Advanced ML system using PSO feature selection and SVM classification
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Brain className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Model Status</p>
                <p className="text-lg font-semibold text-gray-900">
                  {isTraining ? 'Training' : isOptimizing ? 'Optimizing' : hasTrainedModel ? 'Ready' : 'Initializing'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-teal-100 rounded-lg">
                <Target className="w-6 h-6 text-teal-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Accuracy</p>
                <p className="text-lg font-semibold text-gray-900">
                  {(accuracy * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Features Selected</p>
                <p className="text-lg font-semibold text-gray-900">
                  {selectedFeatures.filter(Boolean).length}/10
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Support Vectors</p>
                <p className="text-lg font-semibold text-gray-900">
                  {supportVectors}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-8">
            <FeatureImportance
              selectedFeatures={selectedFeatures}
              featureScores={featureScores}
              onFeatureToggle={toggleFeature}
            />
            
            <div className="flex flex-col space-y-4">
              <button
                onClick={optimizeFeatures}
                disabled={isOptimizing || isTraining}
                className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                {isOptimizing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Optimizing...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Optimize Features</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Middle Column */}
          <div className="lg:col-span-1 space-y-8">
            <ModelPerformance
              accuracy={accuracy}
              precision={precision}
              recall={recall}
              f1Score={f1Score}
              supportVectors={supportVectors}
              isTraining={isTraining}
            />

            <PSOVisualization
              optimizationHistory={optimizationHistory}
              currentIteration={currentIteration}
              isOptimizing={isOptimizing}
            />
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">
            <PredictionForm
              selectedFeatures={selectedFeatures}
              onPredict={predict}
            />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 py-8 border-t border-gray-200">
          <div className="text-center text-gray-600">
            <p className="mb-2">
              <strong>Breast Cancer Prediction System</strong> - Advanced Machine Learning Implementation
            </p>
            <p className="text-sm">
              Utilizing Particle Swarm Optimization for feature selection and Support Vector Machines for classification
            </p>
            <div className="mt-4 flex justify-center space-x-8 text-sm">
              <span>🧬 PSO Feature Selection</span>
              <span>🎯 SVM Classification</span>
              <span>📊 Real-time Visualization</span>
              <span>🔬 Medical Grade Accuracy</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;