// ─── Redis Pub/Sub Event Bus Implementation ─────────────

import Redis from 'ioredis';
import type { EventBus, EventHandler } from './event-bus.js';
import type { DomainEvent, EventChannel } from './types.js';
import { config } from '../config.js';

export class RedisEventBus implements EventBus {
  private publisher: Redis;
  private subscriber: Redis;
  private handlers: Map<EventChannel, EventHandler[]> = new Map();
  private processedEvents: Set<string> = new Set();
  private connected = false;

  constructor(redisUrl?: string) {
    const url = redisUrl || config.redisUrl;
    this.publisher = new Redis(url, { maxRetriesPerRequest: 3 });
    this.subscriber = new Redis(url, { maxRetriesPerRequest: 3 });
  }

  async connect(): Promise<void> {
    if (this.connected) return;

    await Promise.all([
      new Promise<void>((resolve, reject) => {
        this.publisher.on('ready', () => resolve());
        this.publisher.on('error', (err) => reject(err));
      }),
      new Promise<void>((resolve, reject) => {
        this.subscriber.on('ready', () => resolve());
        this.subscriber.on('error', (err) => reject(err));
      }),
    ]);

    this.subscriber.on('message', (channel: string, message: string) => {
      this.handleMessage(channel as EventChannel, message);
    });

    this.connected = true;
    console.log('[EventBus] Connected to Redis');
  }

  async disconnect(): Promise<void> {
    if (!this.connected) return;
    this.connected = false;
    this.handlers.clear();
    this.processedEvents.clear();
    await this.subscriber.quit();
    await this.publisher.quit();
    console.log('[EventBus] Disconnected from Redis');
  }

  async publish(channel: EventChannel, event: DomainEvent): Promise<void> {
    const message = JSON.stringify(event);
    await this.publisher.publish(channel, message);
    console.log(`[EventBus] Published ${event.eventType} to ${channel}`);
  }

  async subscribe(channel: EventChannel, handler: EventHandler): Promise<void> {
    const existing = this.handlers.get(channel) || [];
    existing.push(handler);
    this.handlers.set(channel, existing);

    // Only subscribe to Redis channel once
    if (existing.length === 1) {
      await this.subscriber.subscribe(channel);
      console.log(`[EventBus] Subscribed to ${channel}`);
    }
  }

  async unsubscribe(channel: EventChannel): Promise<void> {
    this.handlers.delete(channel);
    await this.subscriber.unsubscribe(channel);
    console.log(`[EventBus] Unsubscribed from ${channel}`);
  }

  private async handleMessage(channel: EventChannel, message: string): Promise<void> {
    const handlers = this.handlers.get(channel);
    if (!handlers || handlers.length === 0) return;

    let event: DomainEvent;
    try {
      event = JSON.parse(message) as DomainEvent;
    } catch {
      console.error(`[EventBus] Failed to parse message on ${channel}:`, message);
      return;
    }

    // Idempotency: skip already-processed events
    if (this.processedEvents.has(event.eventId)) {
      console.log(`[EventBus] Skipping duplicate event ${event.eventId}`);
      return;
    }
    this.processedEvents.add(event.eventId);

    // Cap the dedup set to prevent memory leaks
    if (this.processedEvents.size > 10000) {
      const first = this.processedEvents.values().next().value;
      if (first !== undefined) {
        this.processedEvents.delete(first);
      }
    }

    for (const handler of handlers) {
      try {
        await handler(event);
      } catch (err) {
        console.error(`[EventBus] Handler error for ${event.eventType}:`, err);
      }
    }
  }
}
