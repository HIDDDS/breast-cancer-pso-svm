import { useState, useCallback } from 'react';
import { PSO } from '../algorithms/PSO';
import { SVM } from '../algorithms/SVM';
import { generateBreastCancerDataset, normalizeFeatures, splitDataset, BreastCancerSample } from '../data/breastCancerData';

interface ModelState {
  isTraining: boolean;
  isOptimizing: boolean;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  supportVectors: number;
  selectedFeatures: boolean[];
  featureScores: number[];
  optimizationHistory: number[];
  currentIteration: number;
}

export const useBreastCancerModel = () => {
  const [state, setState] = useState<ModelState>({
    isTraining: false,
    isOptimizing: false,
    accuracy: 0,
    precision: 0,
    recall: 0,
    f1Score: 0,
    supportVectors: 0,
    selectedFeatures: new Array(10).fill(true),
    featureScores: new Array(10).fill(0.5),
    optimizationHistory: [],
    currentIteration: 0
  });

  const [trainedSVM, setTrainedSVM] = useState<SVM | null>(null);
  const [testData, setTestData] = useState<BreastCancerSample[]>([]);

  const optimizeFeatures = useCallback(async () => {
    setState(prev => ({ ...prev, isOptimizing: true, currentIteration: 0 }));

    // Generate and normalize dataset
    const dataset = normalizeFeatures(generateBreastCancerDataset(400));
    const { train, test } = splitDataset(dataset, 0.8);
    setTestData(test);

    // Define fitness function for PSO
    const fitnessFunction = (position: number[]): number => {
      // Convert position to boolean feature selection
      const selectedFeatures = position.map(p => p > 0.5);
      const selectedCount = selectedFeatures.filter(Boolean).length;
      
      // Ensure at least one feature is selected
      if (selectedCount === 0) return 0;

      // Filter features based on selection
      const filteredTrain = train.map(sample => ({
        ...sample,
        features: sample.features.filter((_, index) => selectedFeatures[index])
      }));

      // Quick SVM training for fitness evaluation
      const svm = new SVM({
        C: 1.0,
        gamma: 0.1,
        tolerance: 1e-3,
        maxIterations: 50 // Reduced for faster optimization
      });

      const trainingData = {
        features: filteredTrain.map(s => s.features),
        labels: filteredTrain.map(s => s.label === 1 ? 1 : -1)
      };

      try {
        const result = svm.train(trainingData);
        // Penalize too many features to encourage feature reduction
        const featurePenalty = selectedCount > 5 ? (selectedCount - 5) * 0.05 : 0;
        return result.accuracy - featurePenalty;
      } catch {
        return 0;
      }
    };

    // Configure PSO
    const pso = new PSO({
      particleCount: 20,
      dimensions: 10,
      maxIterations: 30,
      w: 0.7,
      c1: 2.0,
      c2: 2.0,
      bounds: [0, 1]
    }, fitnessFunction);

    // Run optimization with progress updates
    const optimizationResult = pso.optimize();

    // Update selected features based on optimization result
    const optimizedFeatures = optimizationResult.bestPosition.map(p => p > 0.5);
    const featureScores = optimizationResult.bestPosition;

    setState(prev => ({
      ...prev,
      isOptimizing: false,
      selectedFeatures: optimizedFeatures,
      featureScores,
      optimizationHistory: optimizationResult.history
    }));

    // Train final SVM with optimized features
    await trainModel(optimizedFeatures, train, test);
  }, []);

  const trainModel = useCallback(async (
    selectedFeatures: boolean[], 
    trainData: BreastCancerSample[], 
    testData: BreastCancerSample[]
  ) => {
    setState(prev => ({ ...prev, isTraining: true }));

    // Filter features based on selection
    const filteredTrain = trainData.map(sample => ({
      ...sample,
      features: sample.features.filter((_, index) => selectedFeatures[index])
    }));

    const filteredTest = testData.map(sample => ({
      ...sample,
      features: sample.features.filter((_, index) => selectedFeatures[index])
    }));

    // Train SVM
    const svm = new SVM({
      C: 1.0,
      gamma: 0.1,
      tolerance: 1e-3,
      maxIterations: 200
    });

    const trainingData = {
      features: filteredTrain.map(s => s.features),
      labels: filteredTrain.map(s => s.label === 1 ? 1 : -1)
    };

    const trainResult = svm.train(trainingData);

    // Evaluate on test set
    let tp = 0, tn = 0, fp = 0, fn = 0;

    filteredTest.forEach(sample => {
      const predicted = svm.classify(sample.features);
      const actual = sample.label === 1 ? 1 : -1;

      if (predicted === 1 && actual === 1) tp++;
      else if (predicted === -1 && actual === -1) tn++;
      else if (predicted === 1 && actual === -1) fp++;
      else if (predicted === -1 && actual === 1) fn++;
    });

    const accuracy = (tp + tn) / (tp + tn + fp + fn);
    const precision = tp / (tp + fp) || 0;
    const recall = tp / (tp + fn) || 0;
    const f1Score = 2 * (precision * recall) / (precision + recall) || 0;

    setState(prev => ({
      ...prev,
      isTraining: false,
      accuracy,
      precision,
      recall,
      f1Score,
      supportVectors: trainResult.supportVectorCount
    }));

    setTrainedSVM(svm);
  }, []);

  const predict = useCallback((features: number[]) => {
    if (!trainedSVM) return null;

    // Filter features based on current selection
    const filteredFeatures = features.filter((_, index) => state.selectedFeatures[index]);
    
    if (filteredFeatures.length === 0) return null;

    try {
      const prediction = trainedSVM.classify(filteredFeatures);
      const rawScore = trainedSVM.predict(filteredFeatures);
      const confidence = Math.min(Math.abs(rawScore) / 2, 1); // Normalize confidence

      return {
        prediction: prediction === 1 ? 1 : 0,
        confidence
      };
    } catch {
      return null;
    }
  }, [trainedSVM, state.selectedFeatures]);

  const toggleFeature = useCallback((index: number) => {
    setState(prev => {
      const newSelected = [...prev.selectedFeatures];
      newSelected[index] = !newSelected[index];
      
      // Ensure at least one feature is selected
      if (!newSelected.some(Boolean)) {
        newSelected[index] = true;
      }
      
      return { ...prev, selectedFeatures: newSelected };
    });
  }, []);

  return {
    ...state,
    optimizeFeatures,
    predict,
    toggleFeature,
    hasTrainedModel: trainedSVM !== null
  };
};