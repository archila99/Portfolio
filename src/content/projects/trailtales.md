---
title: TrailTales
category: Client software engineering project
summary: A visitor trail application where families follow a mapped route, scan QR codes at checkpoints and collect points along the way.
problem: A trail happens outdoors, but its map, progress and points live in software. Each scan has to update what the visitor sees and what the system records, without the two drifting apart.
contentStatus: published
featured: true
order: 3
preview: trail
team: team
role: Software engineer, with Product Owner responsibilities
contributions:
  - Trail map and checkpoints
  - Points collection
  - Organisation administration
  - Accessibility information
technologies: [Java, Spring Boot, Thymeleaf, JavaScript, MariaDB, JDBC]
architecture:
  caption: The main parts of the application. Pages are rendered on the server, with JavaScript for the interactive map.
  stages:
    - label: Visitor
      detail: Follows the map, scans a QR code
    - label: Web pages
      detail: Thymeleaf and JavaScript
    - label: Spring Boot
      detail: Trails, progress and points
    - label: MariaDB
      detail: Accessed through JDBC
---

## Overview

TrailTales is a web application built by a team for a client. Visitors follow a trail on a map, scan QR codes at its checkpoints and see their progress. Children collect points as they go. Organisations manage their own side of the application.

## My contribution

This was a team project, and the application as a whole is the team's work. The areas I worked on were:

- **Trail map.** I implemented the map and the way visitors interact with its checkpoints, including showing which ones they have already visited.
- **Points.** I worked on the flows through which children collect points.
- **Organisation administration.** I worked on the features organisations use to manage their part of the application.
- **Accessibility information.** I worked on presenting accessibility details for trails, so visitors can judge whether a route suits them.
- **Product and team work.** I took on Product Owner activities, developed user stories and reviewed merge requests.

## A visit, step by step

<!-- figure: trail -->

This was work for a client, so the page describes the application without pictures of it.

## The challenge

A trail happens outdoors, but its map, progress and points live in software. Each scan has to update what the visitor sees and what the system records, without the two drifting apart.

The application manages points in database transactions, so an update that fails part-way is rolled back and does not leave a wrong total behind.

## Architecture

<!-- figure: architecture -->

## Decisions and alternatives

The project uses JDBC, not a full object-relational mapper. That means writing SQL directly, which takes more code but makes it plain which statements run together inside a transaction.

Pages are rendered on the server with Thymeleaf, and JavaScript is kept for the interactive map.

## Testing and review

The team worked in an Agile way, reviewed changes through merge requests and included automated tests in the project.

## Limits of this page

The source code is private, so this page describes the work without linking to it. I have no figures for how the application was used, so I give none.
