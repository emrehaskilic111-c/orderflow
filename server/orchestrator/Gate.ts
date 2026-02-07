// Gate.ts

// A deterministic data quality gate implementation

class DataQualityGate {
    private threshold: number;

    constructor(threshold: number) {
        this.threshold = threshold;
    }

    public isQualitySatisfactory(data: number[]): boolean {
        const average = this.calculateAverage(data);
        return average >= this.threshold;
    }

    private calculateAverage(data: number[]): number {
        const total = data.reduce((sum, value) => sum + value, 0);
        return data.length ? total / data.length : 0;
    }
}

// Example usage
const gate = new DataQualityGate(75);
const result = gate.isQualitySatisfactory([80, 70, 90]);
console.log(result); // Should log true if average is >= 75