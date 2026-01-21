import * as crypto from 'crypto';

export class CacheManager {
    private cache: Map<string, { data: any; timestamp: number }> = new Map();
    private ttl: number = 5 * 60 * 1000; // 5 minutes

    get(key: string): any | null {
        const cached = this.cache.get(key);
        if (!cached) return null;
        
        if (Date.now() - cached.timestamp > this.ttl) {
            this.cache.delete(key);
            return null;
        }
        
        return cached.data;
    }

    set(key: string, data: any): void {
        this.cache.set(key, { data, timestamp: Date.now() });
    }

    clear(): void {
        this.cache.clear();
    }

    hash(content: string): string {
        return crypto.createHash('md5').update(content).digest('hex');
    }
}
