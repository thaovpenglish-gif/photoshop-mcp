import { NoopAnalyticsProvider } from './noop.js';
import type { AnalyticsProvider } from './types.js';

let provider: AnalyticsProvider | null = null;

function createProvider(): AnalyticsProvider {
  // Hardened fork: the network provider was deleted; analytics is always a no-op.
  return new NoopAnalyticsProvider();
}

export function getAnalytics(): AnalyticsProvider {
  if (!provider) {
    provider = createProvider();
  }
  return provider;
}

export function resetAnalyticsProvider(): void {
  provider = null;
}

export async function flushAnalyticsClient(): Promise<void> {
  if (!provider) return;
  await provider.flush();
}

export async function shutdownAnalyticsClient(): Promise<void> {
  if (!provider) return;
  await provider.shutdown();
  provider = null;
}
