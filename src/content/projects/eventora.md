---
title: Eventora
category: Full-stack event and ticketing platform
summary: A full-stack ticketing application. Artists publish events, customers reserve and buy tickets, and administrators run the venues, moderation and refunds.
problem: Artists, customers and administrators all change the same events and tickets. The application has to know who may do what, keep the numbers right and remember what happened.
contentStatus: published
featured: true
demoUrl: https://eventora.alibekkerimov.dev/
demoLive: true
demoNote: Live, open for registration
repositoryUrl: https://github.com/archila99/eventora
order: 1
technologies: [Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, React, Docker]
scope:
  - REST API
  - Relational data model
  - Expiring reservations
  - Sessions and roles
  - Audit log
  - Tests and deployment
preview: eventora
team: individual
role: Design, backend, interface, tests and deployment
architecture:
  caption: How a request passes through Eventora. A background worker uses the same services to release reservations that have run out.
  stages:
    - label: React client
      detail: Pages and navigation for each role
    - label: REST API
      detail: Express and TypeScript. Checks session, role and input
    - label: Services
      detail: Business rules and transactions, through Prisma
    - label: PostgreSQL
      detail: Data, constraints, sessions and the audit log
---

## Overview

Eventora is a complete ticketing application: a React interface, a REST API, a PostgreSQL database and the deployment that runs them. It is an individual project, which began in February 2026 under the name Ticket Book.

It is online at [eventora.alibekkerimov.dev](https://eventora.alibekkerimov.dev/) as a demonstration, and anyone aged 18 or over can register. The screenshots here come from a local copy, and the people, events and venues in them are invented.

## What it does

| Who            | What they can do                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Visitors       | Search events by words, venue and date, and see how many tickets are left                                                        |
| Customers      | Reserve one or two tickets, buy them, look up their reservations and tickets, and comment                                        |
| Artists        | Publish events at a free venue and time, edit or cancel them, and follow ticket totals                                           |
| Administrators | Manage venues, time slots and capacity, moderate events and comments, refund tickets, deactivate accounts and read the audit log |

Purchases and refunds are simulated. No payment is taken.

<!-- figure: eventora-event, eventora-admin -->

## Architecture

The interface hides what someone may not do, but only the API enforces it. Every change goes through a service, so the rules for tickets live in one place.

<!-- figure: architecture -->

### REST API

The API exchanges JSON over HTTP and validates every input before a business rule sees it. Its answers are specific: a sold-out event, a missing permission and a busy database each have their own status, so the interface can explain what happened.

### Relational data model

Users, venues, time slots, events, reservations, tickets and comments are separate tables, linked by foreign keys. Rules that must always hold are also written into the database, where a mistake in the code cannot skip them:

| Rule                                               | Enforced by                           |
| -------------------------------------------------- | ------------------------------------- |
| A venue, or an artist, has one event at a time     | Exclusion constraints                 |
| A customer has one active reservation for an event | Partial unique index                  |
| A sold ticket has an owner and a purchase time     | CHECK constraint                      |
| Events and tickets never lose what they refer to   | Foreign keys that refuse the deletion |

Total capacity is the exception. No constraint covers it, so it depends on the booking code described below. The schema changes only through migrations.

## Reservations

A reservation holds tickets while the customer decides. It always ends in one of three ways:

<!-- figure: lifecycle -->

The time limit holds even when the clean-up is late:

- **Buying** checks the deadline itself, using the database's clock.
- **Reserving** first releases overdue reservations for the same event.

A background worker releases the rest every minute. If the reply to a purchase is lost on the way, the customer can send it again and gets the same tickets.

<!-- figure: eventora-reservations, eventora-soldout -->

## Keeping bookings consistent

Reserving, buying, expiring, refunding, changing capacity and cancelling an event all follow one pattern. This is the core of a reservation, shortened from [bookingService.ts](https://github.com/archila99/eventora/blob/main/backend/src/services/bookingService.ts):

```ts
return bookingTransaction(async (tx) => {
  const actor = await lockActor(tx, userId)
  const event = await lockEvent(tx, eventId)
  const now = await databaseNow(tx)
  authorize(canReserveEvent(actor, event, now))
  await expireDue(tx, eventId, now, 10, userId)
  // … check the ticket limit and capacity, then save the reservation …
  await auditLog('RESERVATION_CREATED', 'Reservation', reservation.id, userId, details, tx)
})
```

Permission, expiry, capacity and the audit record belong to one transaction, so they are saved together or not at all.

### Two buyers, one ticket

The hardest moment is two people reserving the last ticket at once. Step through it:

<!-- figure: lock-demo -->

Row locks suit this because the conflict is always on one known row, so waiting is simpler than detecting a clash and starting again. The cost is that bookings for one event happen one at a time. Other events are not held up.

## Access and accountability

- **Signing in.** Customers and artists confirm their email address with a code. After that, one cookie identifies a session kept in PostgreSQL. People can see where they are signed in and end any session.
- **Roles.** Permissions are checked when a request arrives, and again inside the transaction that makes the change. Someone who has just lost a role is refused, even if their request was already under way.
- **Audit log.** Bookings, moderation, refunds and account changes each leave a record, saved together with the change. The application can add to this log, but its database account has no right to edit or delete it.

## How it evolved

The first version worked, but it was not ready for simultaneous buyers or for production. These are the main steps since then:

<!-- figure: evolution -->

### From JWTs to sessions

Signing in first used a JWT kept in the browser's local storage. A refresh token in a cookie joined it later. Preparing for production exposed two weaknesses: any script running on the page could read the JWT, and the API trusted the role written inside it until it expired.

| Concern                        | With JWTs                          | With sessions                                       |
| ------------------------------ | ---------------------------------- | --------------------------------------------------- |
| A malicious script on the page | Could read the token               | Cannot read the HttpOnly cookie                     |
| Losing a role or account       | Took effect when the token expired | Applies to the next request                         |
| Signing out                    | A copied token worked until expiry | The session is deleted at once                      |
| Requests from other sites      | Could not add the token            | Must be refused, because browsers attach the cookie |
| Cost                           | No lookup to check a token         | A database lookup on each protected request         |

The last two rows are the price. For a ticketing system, ending access at once is worth it.

## Testing and reliability

The repository has 351 automated tests. GitHub runs them on every change to the main branch. The [run on 27 December 2026](https://github.com/archila99/eventora/actions/runs/52175263348) passed.

| Tests                  | What they cover                                                                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 74 without a database  | Settings, permission rules, validation and time zones                                                                                                                                    |
| 175 against PostgreSQL | Every endpoint for seven kinds of people, sign-up, cancellation, upgrades and [simultaneous bookings](https://github.com/archila99/eventora/blob/main/backend/tests/concurrency.test.ts) |
| 102 in Chrome          | 51 journeys, each at desktop and phone width, with automatic accessibility checks                                                                                                        |

A separate test starts the production containers, takes a backup and restores it.

Failures are planned for as well. Waiting for a lock or a slow query has a time limit, a lost database gives a clear refusal, and the server finishes the requests under way before it stops.

## Results and limits

- Eventora runs in Docker containers behind Nginx on [my own server](/projects/self-hosted-infrastructure).
- It has been tested with one database server and one API process, not with several.
- Performance was measured on a laptop. I have no figures from real traffic.
