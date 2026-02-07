// Gate.ts

class DataQualityGate {
    private criteria: { [key: string]: (data: any) => boolean };

    constructor() {
        this.criteria = {};
    }

    addCriterion(name: string, check: (data: any) => boolean) {
        this.criteria[name] = check;
    }

    validate(data: any) {
        const results: { [key: string]: boolean } = {};
        for (const [name, check] of Object.entries(this.criteria)) {
            results[name] = check(data);
        }
        return results;
    }
}

// Example usage:
const gate = new DataQualityGate();

gate.addCriterion('isNotEmpty', (data: any) => data && data.length > 0);
gate.addCriterion('isValidNumber', (data: any) => typeof data === 'number');

const data = [1, 2, 3];
const validationResults = gate.validate(data);
console.log(validationResults); // { isNotEmpty: true, isValidNumber: true }
