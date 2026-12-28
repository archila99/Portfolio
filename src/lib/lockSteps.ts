/**
 * Two buyers and one ticket, step by step. Follows createReservation in Eventora's
 * bookingService.ts, simplified: the lock on the user's row, the two-second limit on waiting and
 * the clean-up of expired holds are left out.
 */
export type Buyer = 'A' | 'B'

type Side = {
  action: string
  sql: string
  state: 'working' | 'locked' | 'waiting' | 'reserved' | 'refused'
}

export type LockStep = {
  title: string
  text: string
  A: Side
  B: Side
  /** Who holds the lock on the event's row. */
  holder: Buyer | null
  /** Tickets left according to committed data, which is all that other requests can see. */
  left: 0 | 1
}

export const lockSteps: LockStep[] = [
  {
    title: 'Both buyers press Reserve',
    text: 'One ticket is left. Each request opens its own database transaction, and neither knows about the other.',
    A: { action: 'Starts a transaction', sql: 'BEGIN', state: 'working' },
    B: { action: 'Starts a transaction', sql: 'BEGIN', state: 'working' },
    holder: null,
    left: 1,
  },
  {
    title: 'Buyer A gets the lock',
    text: 'A’s request locks the event’s row. The database gives this lock to one transaction at a time.',
    A: { action: 'Locks the event', sql: 'SELECT … FOR UPDATE', state: 'locked' },
    B: { action: 'Has not asked yet', sql: 'BEGIN', state: 'working' },
    holder: 'A',
    left: 1,
  },
  {
    title: 'Buyer B has to wait',
    text: 'B asks for the same lock and is made to wait. B cannot count the tickets while A is still deciding.',
    A: { action: 'Finds one ticket free', sql: 'SELECT count(*) …', state: 'locked' },
    B: { action: 'Asks for the lock, waits', sql: 'SELECT … FOR UPDATE', state: 'waiting' },
    holder: 'A',
    left: 1,
  },
  {
    title: 'Buyer A’s reservation is written',
    text: 'A saves the reservation and its audit record. Other requests cannot see either until A commits.',
    A: { action: 'Writes the reservation', sql: 'INSERT …', state: 'locked' },
    B: { action: 'Still waiting', sql: 'SELECT … FOR UPDATE', state: 'waiting' },
    holder: 'A',
    left: 1,
  },
  {
    title: 'Buyer A commits',
    text: 'The commit makes the reservation permanent and releases the lock. The database hands the lock to B.',
    A: { action: 'Commits', sql: 'COMMIT', state: 'reserved' },
    B: { action: 'Gets the lock', sql: 'SELECT … FOR UPDATE', state: 'locked' },
    holder: 'B',
    left: 0,
  },
  {
    title: 'Buyer B checks availability',
    text: 'B counts the tickets only now, after the wait, so B sees what A committed. A count made earlier would be out of date.',
    A: { action: 'Has the ticket reserved', sql: '', state: 'reserved' },
    B: { action: 'Finds none left', sql: 'SELECT count(*) …', state: 'locked' },
    holder: 'B',
    left: 0,
  },
  {
    title: 'Buyer B gets a clear answer',
    text: 'B’s transaction ends without changing anything, and B is told that not enough tickets are available. A has ten minutes to buy. The ticket was never promised twice.',
    A: { action: 'Has the ticket reserved', sql: '', state: 'reserved' },
    B: { action: 'Is refused', sql: 'ROLLBACK', state: 'refused' },
    holder: null,
    left: 0,
  },
]
