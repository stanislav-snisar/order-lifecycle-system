// ─── Event Bus Interface ─────────────────────────────────
// Abstraction for the event bus (Redis Pub/Sub implementation in Phase 3)

import type { DomainEvent, EventChannel } from './types.js';

export type EventHandler<T = unknown> = (event: DomainEvent<T>) => Promise<void>;

export interface EventBus {
  /** Publish a domain event to a channel */
  publish(channel: EventChannel, event: DomainEvent): Promise<void>;

  /** Subscribe to events on a channel */
  subscribe(channel: EventChannel, handler: EventHandler): Promise<void>;

  /** Unsubscribe from a channel */
  unsubscribe(channel: EventChannel): Promise<void>;

  /** Connect to the event bus */
  connect(): Promise<void>;

  /** Disconnect from the event bus */
  disconnect(): Promise<void>;
}
