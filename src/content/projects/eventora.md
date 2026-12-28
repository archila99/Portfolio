---
title: Eventora
category: Event and ticketing platform
summary: A full-stack ticketing platform that uses database transactions and row-level locks so the same ticket cannot be sold twice.
problem: When two people try to buy the last ticket at the same moment, checking that it is free and recording the sale must behave as a single step.
contentStatus: published
featured: true
demoUrl: https://eventora.alibekkerimov.dev
demoLive: false
repositoryUrl: https://github.com/archila99/eventora
order: 1
technologies: [Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, React, Docker]
preview: eventora
team: individual
role: Design, backend, interface and tests
architecture:
  caption: How a request reaches the data. The database has the final say on whether a ticket is available.
  stages:
    - label: React client
      detail: Browsing, reserving and buying
    - label: REST API
      detail: Express and TypeScript. Checks identity and role
    - label: Prisma ORM
      detail: Data access and transactions
    - label: PostgreSQL
      detail: Row locks and committed state
---

## Overview

Eventora lets people find events, reserve tickets and buy them. It covers venues, time slots and events, with separate permissions for administrators, artists and ordinary users.

I designed and built it on my own: the data model, the API, the interface and the tests. An earlier version was called EventBooking.

## The application

These are screenshots of the running application. The people, events and venues in them are invented.

<!-- figure: eventora-event, eventora-admin -->

## The challenge

Ticketing looks like simple data entry until two requests arrive together. Suppose one ticket is left:

1. Request A reads the database and sees one ticket available.
2. Request B reads the database and also sees one ticket available.
3. Both record a sale.

Each request behaved correctly on its own. The fault lies in the gap between checking and writing. More careful application code cannot close that gap, because each request has no knowledge of the other.

Eventora does the check and the write inside one database transaction, and locks the event's row first. A second request for the same event has to wait. Step through it here:

<!-- figure: lock-demo -->

This is the same situation in the application. One customer holds the last ticket, and another opens the same event:

<!-- figure: eventora-reservations, eventora-soldout -->

The rest of the flow builds on that:

- **Reservations expire.** A reservation holds a ticket for ten minutes, so an abandoned checkout does not keep it from other buyers.
- **Purchases are atomic.** The changes that make up a purchase are committed together or not at all, which avoids half-finished orders.

## Architecture

A React client talks to a REST API written in TypeScript with Express. The API reads and writes PostgreSQL through Prisma, and the application runs in Docker.

<!-- figure: architecture -->

- **Role-based access control.** What someone may do depends on their role: administrator, artist or user.
- **Email verification.** Signing up needs a code sent to the email address.
- **Audit logging.** A booking change and its audit record are saved in the same transaction, so neither exists without the other.

## Decisions and alternatives

### Why lock rows?

There are other ways to prevent overselling. Each has a cost.

| Approach           | How it behaves                                        | Cost                                                 |
| ------------------ | ----------------------------------------------------- | ---------------------------------------------------- |
| Row-level lock     | Competing requests queue for the same row             | Popular rows become a waiting point                  |
| Optimistic check   | Requests proceed, and a conflicting write is rejected | The application must retry, often under heavy demand |
| Lock in app memory | Requests queue inside one server process              | Stops working once there is a second server          |

Row-level locking suits ticketing because conflicts are expected, not rare: demand gathers around the same few events. The lock covers one event, so buyers for other events are not held up. It also makes short transactions important, since every moment a lock is held is a moment someone else waits.

### How authentication changed

The first version used two tokens. A signed access token (a JWT) was kept in the browser's local storage and sent with each request. A refresh token in a cookie renewed it, and was replaced every time it was used.

Preparing for production exposed two weaknesses:

- Any script running on the page could read the access token from local storage.
- The access token carried the user's role, and the API trusted it until it expired. A demoted or deactivated user kept their old access for a while.

Server-side sessions replaced both tokens. The browser now holds one cookie with a random value, and PostgreSQL stores the session with only a hash of that value.

| Concern            | Before                                              | Now                                                  |
| ------------------ | --------------------------------------------------- | ---------------------------------------------------- |
| Stolen by a script | Access token readable in local storage              | Cookie is HttpOnly, so scripts cannot read it        |
| Role changes       | Took effect when the token expired                  | Checked on every protected request                   |
| Signing out        | A copied access token stayed valid until it expired | The session is deleted, so it ends at once           |
| Forged requests    | Other sites could not add the token                 | Changes are accepted only from Eventora's own origin |
| Cost               | No database lookup to check the token               | A lookup on every protected request                  |

The last two rows are the price. Browsers attach cookies by themselves, so requests from other sites have to be refused, and every check needs the database. For a ticketing system, ending access immediately is worth that.

Sessions also expire after a period without use, sooner for administrators, and users can see and end their own.

## In the code

This is the core of a reservation, shortened from the repository. The lock comes first and the count comes second. In the other order, the count could already be out of date.

```ts
const event = await lockEvent(tx, eventId) // SELECT … FOR UPDATE
// …
const taken = await tx.ticket.count({ where: { eventId, status: { in: occupied } } })
if (taken + quantity > event.capacity) {
  throw new BookingError(409, 'Not enough tickets available')
}
```

Waiting has a limit of two seconds, so one slow request cannot hold up the others for long. A transaction is retried only when the database reports that it was cancelled, for example by a deadlock. Then it is certain that nothing was saved.

Read the full version in [bookingService.ts](https://github.com/archila99/eventora/blob/main/backend/src/services/bookingService.ts).

## Testing

The booking rules are tested against a real PostgreSQL database, with requests sent at the same time. All 19 tests in the concurrency suite passed on 28 December 2026. They include:

- **The last ticket.** Two buyers compete for one ticket, 20 times over. Each time exactly one succeeds.
- **A rush.** Up to 50 requests arrive at once for ten tickets. Ten succeed and the rest are refused.
- **Failure part-way.** If writing the audit record fails, the booking is undone as well.
- **Contention.** Waiting too long, and a real deadlock in the database, both end safely.

The [concurrency tests](https://github.com/archila99/eventora/blob/main/backend/tests/concurrency.test.ts) are in the repository.

## Results and limits

The same ticket cannot be reserved twice, and the tests above check it. Some things are deliberately outside that claim:

- Purchases are simulated. No payment is taken.
- Performance measurements are in the repository. They come from one laptop, not from a real server under load.
- All buyers for one event share one lock, so a very popular event is limited by how fast its bookings can follow one another.
