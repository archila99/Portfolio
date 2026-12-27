---
title: Eventora
category: Event and ticketing platform
summary: A full-stack ticketing platform that uses database transactions and row-level locks so the same ticket cannot be sold twice.
problem: When two people try to buy the last ticket at the same moment, checking that it is free and recording the sale must behave as a single step.
contentStatus: published
featured: true
demoUrl: https://eventora.alibekkerimov.dev
demoLive: false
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

Eventora does the check and the write inside one database transaction and locks the affected row first. A second request for the same row has to wait. When its turn comes, it reads the result the first request committed, not an outdated copy.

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

Row-level locking suits ticketing because conflicts are expected, not rare: demand gathers around the same few events. The lock covers only the rows involved, so buyers of other tickets are not held up. It also makes short transactions important, since every moment a lock is held is a moment someone else waits.

## How authentication changed

The first version used JSON Web Tokens (JWTs): an access token to call the API, and a refresh token that was replaced each time it was used. While preparing Eventora for production, that design was replaced with cookie-based authentication.

Both approaches are sound when built carefully. They put the work, and the risk, in different places:

| Question                  | Tokens handled by the client                                         | Cookies handled by the browser                                                     |
| ------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Who holds the credential? | Often page code, where a malicious script could read it              | The browser, which can keep it out of reach of scripts                             |
| How is it sent?           | Client code attaches it to each request                              | The browser attaches it, so requests forged by other sites must be guarded against |
| Who renews it?            | The client, including when several requests need a new token at once | The server, by setting a new cookie                                                |

For an application used only through its own website, letting the browser do this work leaves less security code in the client. The table compares the approaches in general and does not list Eventora's exact settings.

## Access and accountability

- **Email verification.** Accounts confirm their email address.
- **Role-based access control.** What someone may do depends on their role: administrator, artist or user.
- **Audit logging.** Important actions are recorded so they can be traced later.

## Scope and limits

This case study covers reservation, purchase consistency and access control. It does not claim real payment processing, and I have not published load-test figures.
