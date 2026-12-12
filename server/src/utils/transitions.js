import { AppError } from './errors.js';

// Exact state machine transitions from SRS Section 6.6 (Table 23) & BR-13
export const ALLOWED_TRANSITIONS = {
  Proposal: {
    SUBMITTED: ['UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'],
    UNDER_REVIEW: ['ACCEPTED', 'REJECTED', 'WITHDRAWN'],
  },
  Challenge: {
    DRAFT: ['OPEN', 'CLOSED'],
    OPEN: ['CLOSED', 'ARCHIVED'],
    CLOSED: ['OPEN', 'ARCHIVED'],
  },
  Sponsorship: {
    PENDING: ['ACCEPTED', 'DECLINED', 'CANCELLED', 'EXPIRED'],
  },
  Project: {
    ACTIVE: ['COMPLETED'],
  },
  Milestone: {
    PENDING: ['SUBMITTED'],
    REVISION_REQUESTED: ['SUBMITTED'],
    SUBMITTED: ['APPROVED', 'REVISION_REQUESTED'],
  },
};

export function assertTransition(entity, from, to) {
  const allowed = ALLOWED_TRANSITIONS[entity]?.[from] || [];
  if (!allowed.includes(to)) {
    throw new AppError(
      400,
      'INVALID_STATUS_TRANSITION',
      `Cannot change ${entity} status from ${from} to ${to}.`
    );
  }
}
