// 本地内存缓存 (替代 Redis)
// 注意：在 Serverless 环境下不持久，但在本地单机版(长运行进程)中有效

class LocalStore {
  private cache: Map<string, { value: any; expiry: number }> = new Map();

  set(key: string, value: any, ttlSeconds: number = 300) {
    const expiry = Date.now() + ttlSeconds * 1000;
    this.cache.set(key, { value, expiry });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    return item.value as T;
  }

  del(key: string) {
    this.cache.delete(key);
  }

  // 简单的键匹配，支持前缀
  keys(pattern: string): string[] {
    const prefix = pattern.replace('*', '');
    return Array.from(this.cache.keys()).filter(k => k.startsWith(prefix));
  }
}

export const store = new LocalStore();
