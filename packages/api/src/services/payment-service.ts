// ─── Payment Service ────────────────────────────────────
// Handles payment processing with simulated delays

import { v4 as uuid } from 'uuid';
import type { EventBus } from '../events/event-bus.js';
import {
  EVENT_CHANNELS,
  type DomainEvent,
  type OrderCreatedPayload,
  type OrderCancelledPayload,
  type PaymentRequestedPayload,
  type PaymentAuthorizedPayload,
  type PaymentFailedPayload,
  type PaymentCapturedPayload,
  type PaymentRefundedPayload,
} from '../events/types.js';
import { paymentRepository } from '../repositories/payment-repository.js';
import { eventRepository } from '../repositories/event-repository.js';

// Simulate 90% payment success rate
const PAYMENT_SUCCESS_RATE = 0.9;

export class PaymentService {
  constructor(private eventBus: EventBus) {}

  async registerSubscriptions(): Promise<void> {
    // Listen to order events
    await this.eventBus.subscribe(EVENT_CHANNELS.ORDER, async (event) => {
      switch (event.eventType) {
        case 'OrderCreated':
          await this.handleOrderCreated(event.payload as OrderCreatedPayload);
          break;
        case 'OrderCancelled':
          await this.handleOrderCancelled(event.payload as OrderCancelledPayload);
          break;
      }
    });

    console.log('[PaymentService] Subscriptions registered');
  }

  private async handleOrderCreated(payload: OrderCreatedPayload): Promise<void> {
    // Create payment record
    const payment = await paymentRepository.create({
      orderId: payload.orderId,
      amount: payload.totalAmount,
      method: 'credit_card',
    });

    // Emit PaymentRequested
    const requestedEvent: DomainEvent<PaymentRequestedPayload> = {
      eventId: uuid(),
      eventType: 'PaymentRequested',
      aggregateId: payment.id,
      aggregateType: 'payment',
      payload: {
        orderId: payload.orderId,
        amount: payload.totalAmount,
        method: 'credit_card',
      },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(requestedEvent);
    await this.eventBus.publish(EVENT_CHANNELS.PAYMENT, requestedEvent);

    // Simulate payment authorization (2s delay)
    setTimeout(() => {
      this.processPaymentAuthorization(payment.id, payload.orderId, payload.totalAmount);
    }, 2000);
  }

  private async processPaymentAuthorization(
    paymentId: string,
    orderId: string,
    amount: number,
  ): Promise<void> {
    const success = Math.random() < PAYMENT_SUCCESS_RATE;

    if (success) {
      const transactionId = `txn_${uuid().slice(0, 8)}`;
      await paymentRepository.updateStatus(paymentId, 'AUTHORIZED', transactionId);

      const event: DomainEvent<PaymentAuthorizedPayload> = {
        eventId: uuid(),
        eventType: 'PaymentAuthorized',
        aggregateId: paymentId,
        aggregateType: 'payment',
        payload: { orderId, paymentId, transactionId, amount },
        timestamp: new Date().toISOString(),
        version: 1,
      };
      await eventRepository.persist(event);
      await this.eventBus.publish(EVENT_CHANNELS.PAYMENT, event);

      // Auto-capture after authorization (1s delay)
      setTimeout(() => {
        this.capturePayment(paymentId, orderId, transactionId, amount);
      }, 1000);
    } else {
      await paymentRepository.updateStatus(paymentId, 'FAILED');

      const event: DomainEvent<PaymentFailedPayload> = {
        eventId: uuid(),
        eventType: 'PaymentFailed',
        aggregateId: paymentId,
        aggregateType: 'payment',
        payload: {
          orderId,
          paymentId,
          reason: 'Payment authorization declined by provider',
        },
        timestamp: new Date().toISOString(),
        version: 1,
      };
      await eventRepository.persist(event);
      await this.eventBus.publish(EVENT_CHANNELS.PAYMENT, event);
    }
  }

  private async capturePayment(
    paymentId: string,
    orderId: string,
    transactionId: string,
    amount: number,
  ): Promise<void> {
    await paymentRepository.updateStatus(paymentId, 'CAPTURED', transactionId);

    const event: DomainEvent<PaymentCapturedPayload> = {
      eventId: uuid(),
      eventType: 'PaymentCaptured',
      aggregateId: paymentId,
      aggregateType: 'payment',
      payload: { orderId, paymentId, transactionId, amount },
      timestamp: new Date().toISOString(),
      version: 1,
    };
    await eventRepository.persist(event);
    await this.eventBus.publish(EVENT_CHANNELS.PAYMENT, event);
  }

  private async handleOrderCancelled(payload: OrderCancelledPayload): Promise<void> {
    const payments = await paymentRepository.findByOrderId(payload.orderId);
    for (const payment of payments) {
      if (payment.status === 'AUTHORIZED' || payment.status === 'CAPTURED') {
        await paymentRepository.updateStatus(payment.id, 'REFUNDED');

        const event: DomainEvent<PaymentRefundedPayload> = {
          eventId: uuid(),
          eventType: 'PaymentRefunded',
          aggregateId: payment.id,
          aggregateType: 'payment',
          payload: {
            orderId: payload.orderId,
            paymentId: payment.id,
            amount: payment.amount,
          },
          timestamp: new Date().toISOString(),
          version: 1,
        };
        await eventRepository.persist(event);
        await this.eventBus.publish(EVENT_CHANNELS.PAYMENT, event);
      }
    }
  }
}
