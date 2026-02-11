// Particle Swarm Optimization implementation
export interface Particle {
  position: number[];
  velocity: number[];
  bestPosition: number[];
  bestFitness: number;
}

export interface PSOParams {
  particleCount: number;
  dimensions: number;
  maxIterations: number;
  w: number; // inertia weight
  c1: number; // cognitive coefficient
  c2: number; // social coefficient
  bounds: [number, number];
}

export class PSO {
  private particles: Particle[];
  private globalBestPosition: number[];
  private globalBestFitness: number;
  private params: PSOParams;
  private fitnessFunction: (position: number[]) => number;

  constructor(params: PSOParams, fitnessFunction: (position: number[]) => number) {
    this.params = params;
    this.fitnessFunction = fitnessFunction;
    this.globalBestFitness = -Infinity;
    this.globalBestPosition = new Array(params.dimensions).fill(0);
    this.particles = [];
    this.initializeParticles();
  }

  private initializeParticles(): void {
    for (let i = 0; i < this.params.particleCount; i++) {
      const particle: Particle = {
        position: this.randomPosition(),
        velocity: this.randomVelocity(),
        bestPosition: [],
        bestFitness: -Infinity
      };
      
      particle.bestPosition = [...particle.position];
      particle.bestFitness = this.fitnessFunction(particle.position);
      
      if (particle.bestFitness > this.globalBestFitness) {
        this.globalBestFitness = particle.bestFitness;
        this.globalBestPosition = [...particle.position];
      }
      
      this.particles.push(particle);
    }
  }

  private randomPosition(): number[] {
    const [min, max] = this.params.bounds;
    return Array(this.params.dimensions).fill(0).map(() => 
      Math.random() * (max - min) + min
    );
  }

  private randomVelocity(): number[] {
    const [min, max] = this.params.bounds;
    const range = (max - min) * 0.1;
    return Array(this.params.dimensions).fill(0).map(() => 
      (Math.random() - 0.5) * 2 * range
    );
  }

  optimize(): { bestPosition: number[], bestFitness: number, history: number[] } {
    const history: number[] = [this.globalBestFitness];

    for (let iteration = 0; iteration < this.params.maxIterations; iteration++) {
      for (const particle of this.particles) {
        // Update velocity
        for (let d = 0; d < this.params.dimensions; d++) {
          const r1 = Math.random();
          const r2 = Math.random();
          
          particle.velocity[d] = 
            this.params.w * particle.velocity[d] +
            this.params.c1 * r1 * (particle.bestPosition[d] - particle.position[d]) +
            this.params.c2 * r2 * (this.globalBestPosition[d] - particle.position[d]);
        }

        // Update position
        for (let d = 0; d < this.params.dimensions; d++) {
          particle.position[d] += particle.velocity[d];
          
          // Bound checking
          const [min, max] = this.params.bounds;
          particle.position[d] = Math.max(min, Math.min(max, particle.position[d]));
        }

        // Evaluate fitness
        const fitness = this.fitnessFunction(particle.position);
        
        // Update personal best
        if (fitness > particle.bestFitness) {
          particle.bestFitness = fitness;
          particle.bestPosition = [...particle.position];
        }

        // Update global best
        if (fitness > this.globalBestFitness) {
          this.globalBestFitness = fitness;
          this.globalBestPosition = [...particle.position];
        }
      }
      
      history.push(this.globalBestFitness);
    }

    return {
      bestPosition: this.globalBestPosition,
      bestFitness: this.globalBestFitness,
      history
    };
  }

  getCurrentBest(): { position: number[], fitness: number } {
    return {
      position: [...this.globalBestPosition],
      fitness: this.globalBestFitness
    };
  }
}