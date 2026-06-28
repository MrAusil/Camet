import type { EscrowStatus } from '@prisma/client';

interface StateTransition {
  allowed: EscrowStatus[];
  actors: ('buyer' | 'seller' | 'admin' | 'system')[];
}

const ESCROW_TRANSITIONS: Record<string, StateTransition> = {
  escrow_pending: {
    allowed: ['funded', 'escrow_cancelled'],
    actors: ['buyer', 'system'],
  },
  funded: {
    allowed: ['locked', 'escrow_refunded', 'escrow_cancelled'],
    actors: ['system', 'admin'],
  },
  locked: {
    allowed: ['partially_released', 'released', 'escrow_disputed', 'escrow_refunded'],
    actors: ['buyer', 'admin', 'system'],
  },
  partially_released: {
    allowed: ['released', 'escrow_disputed', 'escrow_refunded'],
    actors: ['buyer', 'admin', 'system'],
  },
  released: {
    allowed: [], // Terminal state
    actors: [],
  },
  escrow_refunded: {
    allowed: [], // Terminal state
    actors: [],
  },
  escrow_cancelled: {
    allowed: [], // Terminal state
    actors: [],
  },
  escrow_disputed: {
    allowed: ['released', 'escrow_refunded', 'partially_released'],
    actors: ['admin'],
  },
  expired: {
    allowed: ['escrow_refunded'],
    actors: ['admin', 'system'],
  },
};

export function canTransition(fromStatus: string, toStatus: string): boolean {
  const transition = ESCROW_TRANSITIONS[fromStatus];
  if (!transition) return false;
  return transition.allowed.includes(toStatus as EscrowStatus);
}

export function getAllowedTransitions(status: string): string[] {
  const transition = ESCROW_TRANSITIONS[status];
  return transition ? [...transition.allowed] : [];
}

export function getAllowedActors(fromStatus: string, toStatus: string): string[] {
  const transition = ESCROW_TRANSITIONS[fromStatus];
  if (!transition || !transition.allowed.includes(toStatus as EscrowStatus)) return [];
  return [...transition.actors];
}

export function isTerminalState(status: string): boolean {
  const transition = ESCROW_TRANSITIONS[status];
  return !transition || transition.allowed.length === 0;
}

export function validateActorForTransition(
  fromStatus: string,
  toStatus: string,
  actorRole: 'buyer' | 'seller' | 'admin' | 'system',
): boolean {
  const actors = getAllowedActors(fromStatus, toStatus);
  return actors.includes(actorRole);
}
