// Gate.ts

// Deteministic Data Quality Gate Validation

interface DataQualityGate {
    validate(data: any): boolean;
    getValidationErrors(): string[];
}

class DeterministicDataQualityGate implements DataQualityGate {
    private errors: string[] = [];
    
    validate(data: any): boolean {
        this.errors = [];

        // Example validation rules: 
        if (!data) {
            this.errors.push('Data cannot be null or undefined.');
        }
        if (typeof data !== 'object') {
            this.errors.push('Data must be an object.');
        }
        // Add more validation rules as needed

        return this.errors.length === 0;
    }
    
    getValidationErrors(): string[] {
        return this.errors;
    }
}

export default DeterministicDataQualityGate;
