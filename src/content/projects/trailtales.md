---
title: TrailTales
category: Client software engineering project
summary: A web application where families follow a mapped trail, scan QR codes at its checkpoints and answer questions to collect points.
problem: Families follow whatever the application shows them. So every trail has to be reviewed before it goes public, and the map must not promise more than it knows.
contentStatus: published
featured: true
order: 3
preview: trailtales
team: team
role: Software engineer, with Product Owner responsibilities
contributions:
  - Trail map and distances
  - Questions for children
  - Checkpoint content and QR codes
  - Organisations and trail approval
  - Comment moderation
technologies: [Java, Spring Boot, Spring Security, Thymeleaf, JavaScript, Leaflet, MariaDB, JDBC]
architecture:
  caption: The main parts of the application. Pages are rendered on the server, and JavaScript adds the interactive map.
  stages:
    - label: Visitors and administrators
      detail: On a phone or a computer
    - label: Web pages
      detail: Thymeleaf, with Leaflet for the map
    - label: Spring Boot
      detail: Checks the role, then applies the rules
    - label: MariaDB
      detail: SQL through JDBC, with constraints
---

## Overview

TrailTales replaces the paper leaflets used for walks in parks. Visitors choose a trail, follow it on a map and scan the QR code at each checkpoint. Adults read about the place. Children get a fun fact and a question, and collect points as they go.

A team of four built it for a client during my MSc, in about four weeks. It is a Spring Boot application with a MariaDB database of 18 tables.

## The application

These are screenshots of the running application. The trail, the organisation and the people are invented, and the maps are from OpenStreetMap.

<!-- figure: trailtales-distance, trailtales-progress -->

## My contribution

The application as a whole is the team's work. These are the parts I wrote:

- **Trail map.** Visited and unvisited checkpoints, the visitor's own position, and the distance to each stop.
- **Distance walked.** An estimate based on the order in which checkpoints were scanned.
- **Questions for children.** Administrators can add one to a checkpoint. A correct answer earns five points, once.
- **Checkpoint content and QR codes.** An editor for the adult and child texts, and a printable code for each stop.
- **Organisations and approval.** Who owns a trail, and the review it needs before the public sees it.
- **Comment moderation.** Hiding a visitor's comment and photo without deleting them.

I also took on Product Owner activities, developed user stories and reviewed merge requests.

My teammates' work includes trail creation, the in-app scanner, badges, rewards, the leaderboard, events, visitor comments and accessibility information.

## The challenge

### A trail must be checked before the public sees it

Any administrator can propose a trail, but a site administrator has to approve it. Nobody can approve their own, not even a site administrator. Approval does not publish the trail either. That is a separate decision.

<!-- figure: trail -->

<!-- figure: trailtales-review, trailtales-moderation -->

### A map must not promise more than it knows

The application knows where the checkpoints are, but not the paths between them. So it calls each distance a straight-line estimate, and says that the walk may be longer.

## Architecture

<!-- figure: architecture -->

## Decisions and alternatives

### Four questions kept apart

One "administrator" flag could decide everything, but it would give people more access than they need. The application asks four separate questions:

| Question                    | What decides it                                              |
| --------------------------- | ------------------------------------------------------------ |
| What kind of account is it? | The role: visitor, administrator or site administrator       |
| Who do they work with?      | The organisation. It gives no access to a colleague's trails |
| Who may change this trail?  | Its owner, or a site administrator                           |
| Can the public see it?      | Approval and publication. Both are needed                    |

The database guards the last answer too. It refuses to store a trail as published unless it is approved.

### Location stays in the browser

The map shows visitors where they are, but never sends their position to the TrailTales server. The browser works out the distances itself. If a visitor refuses to share their location, or the map cannot load, the list of checkpoints still works.

### Questions that can change

An administrator may rewrite a question while a child is reading it. Each question therefore has a version number. An answer to the old wording is not marked against the new one, and the child is asked to read the question again. The reward is stored once for each visitor and checkpoint, however many times the answer is sent.

<!-- figure: trailtales-editor, trailtales-challenge -->

### SQL, not an object mapper

The team used Spring JDBC. Writing SQL directly takes more code, but it is plain which statements run together, and the database constraints can carry some of the rules.

## Testing and review

- **586 automated tests.** 510 are in Java, many of them against a real MariaDB database, and 76 are in JavaScript.
- **585 passed in a run on 29 December 2026.** The other one looks for a comment form after reopening the page signed out, when only signed-in visitors see that form. The feature itself works.
- **Merge requests.** The team worked from user stories and reviewed changes before merging them.
- **AI assistance.** The team used AI coding assistants and marked where in the code. I used OpenAI Codex.

## Results and limits

- A scan shows that someone opened a checkpoint's code. It does not prove that they were standing there.
- I have no figures for how the application was used, so I give none.
- The source code is in the team's university repository, so this page describes it without a link.
