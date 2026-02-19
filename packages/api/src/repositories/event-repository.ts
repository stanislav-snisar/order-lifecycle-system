// ─── Event Store Repository ─────────────────────────────

import { db } from '@app/database';
import type { Event } from '@app/database';
import type { DomainEvent } from '../events/types.js';

export const eventRepository = {
  async persist(event: DomainEvent): Promise<Event> {
    return db.events.create({
      data: {
        id: event.eventId,
        aggregateType: event.aggregateType,
        aggregateId: event.aggregateId,
        eventType: event.eventType,
        payload: JSON.parse(JSON.stringify(event.payload)),
        version: event.version,
      },
    });
  },

  async findByAggregateId(
    aggregateId: string,
    aggregateType?: string,
  ): Promise<Event[]> {
    return db.events.findMany({
      where: {
        aggregateId,
        ...(aggregateType ? { aggregateType } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  },

  async findAll(params?: {
    limit?: number;
    offset?: number;
  }): Promise<Event[]> {
    return db.events.findMany({
      orderBy: { createdAt: 'desc' },
      take: params?.limit || 50,
      skip: params?.offset || 0,
    });
  },
};
