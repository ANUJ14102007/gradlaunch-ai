import { useMemo } from 'react';

const empty = Symbol.for('react.memo_cache_sentinel');

function useCompilerCache(size: number) {
    return useMemo(() => {
        const cache = new Array(size) as unknown[] & Record<PropertyKey, unknown>;
        for (let index = 0; index < size; index += 1) cache[index] = empty;
        cache[empty] = true;
        return cache;
    }, [size]);
}

export { useCompilerCache as c };

export function $reset(cache: unknown[]) {
    for (let index = 0; index < cache.length; index += 1) cache[index] = empty;
}

export function $makeReadOnly() {
    throw new Error('React Compiler read-only cache access is unavailable.');
}

export function $dispatcherGuard() {}

export const renderCounterRegistry = new Map();
export function clearRenderCounterRegistry() {
    for (const counters of renderCounterRegistry.values()) {
        counters.forEach((counter: { count: number }) => { counter.count = 0; });
    }
}

export function useRenderCounter() {
    return undefined;
}
