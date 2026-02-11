// Synthetic breast cancer dataset based on common features
export interface BreastCancerSample {
  id: number;
  features: number[];
  label: number; // 0 = benign, 1 = malignant
  diagnosis: string;
}

export const FEATURE_NAMES = [
  'Radius Mean',
  'Texture Mean', 
  'Perimeter Mean',
  'Area Mean',
  'Smoothness Mean',
  'Compactness Mean',
  'Concavity Mean',
  'Concave Points Mean',
  'Symmetry Mean',
  'Fractal Dimension Mean'
];

// Generate synthetic data based on Wisconsin Breast Cancer Dataset characteristics
function generateSample(isMalignant: boolean, id: number): BreastCancerSample {
  const features: number[] = [];
  
  if (isMalignant) {
    // Malignant characteristics (higher values)
    features.push(
      Math.random() * 10 + 15,      // radius_mean: 15-25
      Math.random() * 15 + 20,      // texture_mean: 20-35
      Math.random() * 50 + 100,     // perimeter_mean: 100-150
      Math.random() * 800 + 600,    // area_mean: 600-1400
      Math.random() * 0.05 + 0.1,   // smoothness_mean: 0.1-0.15
      Math.random() * 0.2 + 0.15,   // compactness_mean: 0.15-0.35
      Math.random() * 0.25 + 0.1,   // concavity_mean: 0.1-0.35
      Math.random() * 0.15 + 0.05,  // concave_points_mean: 0.05-0.2
      Math.random() * 0.1 + 0.15,   // symmetry_mean: 0.15-0.25
      Math.random() * 0.02 + 0.06   // fractal_dimension_mean: 0.06-0.08
    );
  } else {
    // Benign characteristics (lower values)
    features.push(
      Math.random() * 5 + 8,        // radius_mean: 8-13
      Math.random() * 10 + 12,      // texture_mean: 12-22
      Math.random() * 30 + 55,      // perimeter_mean: 55-85
      Math.random() * 300 + 200,    // area_mean: 200-500
      Math.random() * 0.03 + 0.08,  // smoothness_mean: 0.08-0.11
      Math.random() * 0.1 + 0.05,   // compactness_mean: 0.05-0.15
      Math.random() * 0.08 + 0.02,  // concavity_mean: 0.02-0.1
      Math.random() * 0.05 + 0.01,  // concave_points_mean: 0.01-0.06
      Math.random() * 0.05 + 0.12,  // symmetry_mean: 0.12-0.17
      Math.random() * 0.015 + 0.055 // fractal_dimension_mean: 0.055-0.07
    );
  }

  return {
    id,
    features,
    label: isMalignant ? 1 : 0,
    diagnosis: isMalignant ? 'Malignant' : 'Benign'
  };
}

export function generateBreastCancerDataset(size: number = 400): BreastCancerSample[] {
  const dataset: BreastCancerSample[] = [];
  const malignantCount = Math.floor(size * 0.37); // ~37% malignant (realistic ratio)
  
  // Generate malignant samples
  for (let i = 0; i < malignantCount; i++) {
    dataset.push(generateSample(true, i + 1));
  }
  
  // Generate benign samples
  for (let i = malignantCount; i < size; i++) {
    dataset.push(generateSample(false, i + 1));
  }
  
  // Shuffle the dataset
  for (let i = dataset.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [dataset[i], dataset[j]] = [dataset[j], dataset[i]];
  }
  
  return dataset;
}

export function normalizeFeatures(data: BreastCancerSample[]): BreastCancerSample[] {
  const featureCount = data[0].features.length;
  const mins = new Array(featureCount).fill(Infinity);
  const maxs = new Array(featureCount).fill(-Infinity);
  
  // Find min and max for each feature
  data.forEach(sample => {
    sample.features.forEach((value, index) => {
      mins[index] = Math.min(mins[index], value);
      maxs[index] = Math.max(maxs[index], value);
    });
  });
  
  // Normalize features to [0, 1]
  return data.map(sample => ({
    ...sample,
    features: sample.features.map((value, index) => 
      (value - mins[index]) / (maxs[index] - mins[index])
    )
  }));
}

export function splitDataset(data: BreastCancerSample[], trainRatio: number = 0.8) {
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  const trainSize = Math.floor(data.length * trainRatio);
  
  return {
    train: shuffled.slice(0, trainSize),
    test: shuffled.slice(trainSize)
  };
}