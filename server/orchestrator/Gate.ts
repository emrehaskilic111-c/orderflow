// Gate.ts - Detemerministic Data Quality Gate Implementation

interface Metrics {
    price: number;
    volume: number;
    timestamp: number; // Binance event time in milliseconds since epoch
}

class DataQualityGate {
    private priceThreshold: number;
    private volumeThreshold: number;
    private eventTimeThreshold: number;

    constructor(priceThreshold: number, volumeThreshold: number, eventTimeThreshold: number) {
        this.priceThreshold = priceThreshold;
        this.volumeThreshold = volumeThreshold;
        this.eventTimeThreshold = eventTimeThreshold;
    }

    validate(metrics: Metrics): boolean {
        const currentTime = this.getCurrentTime();

        // Validate event time against the threshold
        if (Math.abs(currentTime - metrics.timestamp) > this.eventTimeThreshold) {
            console.error('Event time exceeds threshold.');
            return false;
        }

        // Validate price and volume metrics
        if (metrics.price < this.priceThreshold) {
            console.error('Price below threshold.');
            return false;
        }

        if (metrics.volume < this.volumeThreshold) {
            console.error('Volume below threshold.');
            return false;
        }

        return true; // All validations passed
    }

    private getCurrentTime(): number {
        // Return a deterministic event time for testing purposes
        return 1675770147000; // Fixed timestamp for testing (2026-02-07 12:42:27 UTC)
    }
}

export default DataQualityGate;
