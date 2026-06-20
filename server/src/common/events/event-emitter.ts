import { EventEmitter } from 'node:events';
import { logger } from '../logging/index.js';
import type { EventType, DomainEvent } from './event-types.js';

class TypedEventEmitter {
  private emitter: EventEmitter;

  constructor() {
    this.emitter = new EventEmitter();
    this.emitter.setMaxListeners(50);
  }

  emit<T>(type: EventType, payload: T, userId?: number): void {
    const event: DomainEvent<T> = {
      type,
      payload,
      timestamp: new Date(),
      userId,
    };

    logger.debug(`Event emitted: ${type}`, { userId });
    this.emitter.emit(type, event);
  }

  on<T>(type: EventType, handler: (event: DomainEvent<T>) => void | Promise<void>): void {
    this.emitter.on(type, (event: DomainEvent<T>) => {
      Promise.resolve(handler(event)).catch((error: unknown) => {
        logger.error(`Event handler error for ${type}`, {
          error: error instanceof Error ? error.message : String(error),
        });
      });
    });
  }

  off(type: EventType, handler: (...args: unknown[]) => void): void {
    this.emitter.off(type, handler);
  }

  removeAllListeners(type?: EventType): void {
    if (type) {
      this.emitter.removeAllListeners(type);
    } else {
      this.emitter.removeAllListeners();
    }
  }
}

export const eventBus = new TypedEventEmitter();
