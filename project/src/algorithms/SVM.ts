import { rbfKernel, dotProduct } from '../utils/mathematics';

export interface SVMParams {
  C: number; // regularization parameter
  gamma: number; // RBF kernel parameter
  tolerance: number;
  maxIterations: number;
}

export interface TrainingData {
  features: number[][];
  labels: number[]; // -1 or 1
}

export class SVM {
  private params: SVMParams;
  private alphas: number[] = [];
  private bias: number = 0;
  private supportVectors: number[][] = [];
  private supportLabels: number[] = [];
  private supportAlphas: number[] = [];
  private trainingData: TrainingData | null = null;

  constructor(params: SVMParams) {
    this.params = params;
  }

  train(data: TrainingData): { accuracy: number, supportVectorCount: number } {
    this.trainingData = data;
    const { features, labels } = data;
    const n = features.length;
    
    // Initialize alphas
    this.alphas = new Array(n).fill(0);
    this.bias = 0;

    // Simplified SMO algorithm
    let changed = 0;
    let examineAll = true;

    for (let iter = 0; iter < this.params.maxIterations; iter++) {
      changed = 0;

      if (examineAll) {
        for (let i = 0; i < n; i++) {
          changed += this.examineExample(i, features, labels);
        }
      } else {
        for (let i = 0; i < n; i++) {
          if (this.alphas[i] > 0 && this.alphas[i] < this.params.C) {
            changed += this.examineExample(i, features, labels);
          }
        }
      }

      if (examineAll) {
        examineAll = false;
      } else if (changed === 0) {
        examineAll = true;
      }

      if (examineAll && changed === 0) break;
    }

    // Extract support vectors
    this.extractSupportVectors(features, labels);

    // Calculate accuracy
    const accuracy = this.calculateAccuracy(features, labels);
    
    return {
      accuracy,
      supportVectorCount: this.supportVectors.length
    };
  }

  private examineExample(i: number, features: number[][], labels: number[]): number {
    const y_i = labels[i];
    const alpha_i = this.alphas[i];
    const E_i = this.getError(i, features, labels);

    const r_i = E_i * y_i;

    if ((r_i < -this.params.tolerance && alpha_i < this.params.C) ||
        (r_i > this.params.tolerance && alpha_i > 0)) {
      
      // Find j using heuristic
      let j = this.selectSecondAlpha(i, E_i, features, labels);
      
      if (j >= 0 && this.takeStep(i, j, features, labels)) {
        return 1;
      }

      // If heuristic fails, try all non-bound examples
      const nonBound = [];
      for (let k = 0; k < features.length; k++) {
        if (this.alphas[k] > 0 && this.alphas[k] < this.params.C) {
          nonBound.push(k);
        }
      }

      for (const k of this.shuffleArray([...nonBound])) {
        if (this.takeStep(i, k, features, labels)) {
          return 1;
        }
      }

      // Try all examples
      for (const k of this.shuffleArray(Array.from({length: features.length}, (_, i) => i))) {
        if (this.takeStep(i, k, features, labels)) {
          return 1;
        }
      }
    }

    return 0;
  }

  private selectSecondAlpha(i: number, E_i: number, features: number[][], labels: number[]): number {
    let maxDiff = 0;
    let j = -1;

    for (let k = 0; k < features.length; k++) {
      if (k === i) continue;
      
      const E_k = this.getError(k, features, labels);
      const diff = Math.abs(E_i - E_k);
      
      if (diff > maxDiff) {
        maxDiff = diff;
        j = k;
      }
    }

    return j;
  }

  private takeStep(i: number, j: number, features: number[][], labels: number[]): boolean {
    if (i === j) return false;

    const alpha_i = this.alphas[i];
    const alpha_j = this.alphas[j];
    const y_i = labels[i];
    const y_j = labels[j];

    const E_i = this.getError(i, features, labels);
    const E_j = this.getError(j, features, labels);

    const s = y_i * y_j;
    let L, H;

    if (y_i !== y_j) {
      L = Math.max(0, alpha_j - alpha_i);
      H = Math.min(this.params.C, this.params.C + alpha_j - alpha_i);
    } else {
      L = Math.max(0, alpha_i + alpha_j - this.params.C);
      H = Math.min(this.params.C, alpha_i + alpha_j);
    }

    if (L === H) return false;

    const k11 = rbfKernel(features[i], features[i], this.params.gamma);
    const k12 = rbfKernel(features[i], features[j], this.params.gamma);
    const k22 = rbfKernel(features[j], features[j], this.params.gamma);

    const eta = k11 + k22 - 2 * k12;

    let alpha_j_new;
    if (eta > 0) {
      alpha_j_new = alpha_j + y_j * (E_i - E_j) / eta;
      alpha_j_new = Math.max(L, Math.min(H, alpha_j_new));
    } else {
      alpha_j_new = L; // Simplified for this implementation
    }

    if (Math.abs(alpha_j_new - alpha_j) < 1e-5) return false;

    const alpha_i_new = alpha_i + s * (alpha_j - alpha_j_new);

    // Update bias
    const b1 = E_i + y_i * (alpha_i_new - alpha_i) * k11 + y_j * (alpha_j_new - alpha_j) * k12 + this.bias;
    const b2 = E_j + y_i * (alpha_i_new - alpha_i) * k12 + y_j * (alpha_j_new - alpha_j) * k22 + this.bias;

    if (alpha_i_new > 0 && alpha_i_new < this.params.C) {
      this.bias = b1;
    } else if (alpha_j_new > 0 && alpha_j_new < this.params.C) {
      this.bias = b2;
    } else {
      this.bias = (b1 + b2) / 2;
    }

    this.alphas[i] = alpha_i_new;
    this.alphas[j] = alpha_j_new;

    return true;
  }

  private getError(i: number, features: number[][], labels: number[]): number {
    return this.predict(features[i]) - labels[i];
  }

  private extractSupportVectors(features: number[][], labels: number[]): void {
    this.supportVectors = [];
    this.supportLabels = [];
    this.supportAlphas = [];

    for (let i = 0; i < features.length; i++) {
      if (this.alphas[i] > 1e-5) {
        this.supportVectors.push([...features[i]]);
        this.supportLabels.push(labels[i]);
        this.supportAlphas.push(this.alphas[i]);
      }
    }
  }

  predict(sample: number[]): number {
    let result = 0;

    for (let i = 0; i < this.supportVectors.length; i++) {
      result += this.supportAlphas[i] * this.supportLabels[i] * 
                rbfKernel(sample, this.supportVectors[i], this.params.gamma);
    }

    return result - this.bias;
  }

  classify(sample: number[]): number {
    return this.predict(sample) >= 0 ? 1 : -1;
  }

  private calculateAccuracy(features: number[][], labels: number[]): number {
    let correct = 0;
    for (let i = 0; i < features.length; i++) {
      if (this.classify(features[i]) === labels[i]) {
        correct++;
      }
    }
    return correct / features.length;
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  getModelInfo(): {
    supportVectorCount: number;
    bias: number;
    params: SVMParams;
  } {
    return {
      supportVectorCount: this.supportVectors.length,
      bias: this.bias,
      params: this.params
    };
  }
}