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
figure: ticket-lock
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

A React client talks to a REST API written in TypeScript with Express. The API reads and writes PostgreSQL through Prisma, and the application runs in Docker. An earlier version was called EventBooking.

## The problem

Ticketing looks like simple data entry until two requests arrive together. Suppose one ticket is left:

1. Request A reads the database and sees one ticket available.
2. Request B reads the database and also sees one ticket available.
3. Both record a sale.

Each request behaved correctly on its own. The fault lies in the gap between checking and writing. More careful application code cannot close that gap, because each request has no knowledge of the other.

## Reserving a ticket

Eventora does the check and the write inside one database transaction and locks the event's row first. A second request for the same event has to wait. When its turn comes, it reads the result the first request committed, not an outdated copy.

The rest of the flow builds on that:

- **Reservations expire.** A reservation holds a ticket for a limited time, so an abandoned checkout does not keep it from other buyers.
- **Purchases are atomic.** The changes that make up a purchase are committed together or not at all, which avoids half-finished orders.

## Why lock rows?

There are other ways to prevent overselling. Each has a cost.

| Approach           | How it behaves                                        | Cost                                                 |
| ------------------ | ----------------------------------------------------- | ---------------------------------------------------- |
| Row-level lock     | Competing requests queue for the same row             | Popular rows become a waiting point                  |
| Optimistic check   | Requests proceed, and a conflicting write is rejected | The application must retry, often under heavy demand |
| Lock in app memory | Requests queue inside one server process              | Stops working once there is a second server          |

Row-level locking suits ticketing because conflicts are expected, not rare: demand gathers around the same few events. The lock covers one event, so buyers for other events are not held up. It also makes short transactions important, since every moment a lock is held is a moment someone else waits.

## How authentication changed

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

## Access and accountability

- **Email verification.** Signing up needs a code sent to the email address.
- **Role-based access control.** What someone may do depends on their role: administrator, artist or user.
- **Audit logging.** A booking change and its audit record are saved in the same transaction, so neither exists without the other.

## Scope and limits

This case study covers reservation, purchase consistency and access control. Purchases are simulated: no payment is taken. Performance measurements are in the repository, and they come from one laptop, not from a real server under load.
