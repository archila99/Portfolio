---
title: Self-Hosted Application Infrastructure
shortTitle: Infrastructure
category: Infrastructure engineering project
summary: A Linux server I configured and secured to host this portfolio and my full-stack applications, each at its own address.
problem: A static site, a ticketing platform and an AI application need very different things to run. One server has to keep them separate, serve them over HTTPS and be hard to break into.
contentStatus: published
featured: true
order: 4
team: individual
role: Setup, security and deployment design
technologies: [Ubuntu 24.04 LTS, Nginx, Docker, SSH, Let’s Encrypt, Certbot]
preview: hosts
---

## Overview

I configured and secured a virtual private server (VPS) from OVHcloud to host my own software: this portfolio, Eventora and EventWise AI.

The server, its access rules, the domain names and HTTPS are in place. Applications move onto it one at a time, and Eventora was the first.

<!-- figure: status -->

## Architecture

Web requests arrive at Nginx, which reads the requested host name and chooses where to send them:

- **Static site.** Nginx sends the files straight from disk.
- **Full-stack application.** Nginx passes the request to that application and returns its answer. This is a reverse proxy.

Adding an application means adding a host name and a route. The others do not change.

<!-- figure: infrastructure -->

### Names and certificates

DNS records point the domain and its subdomains at the server. A subdomain for each application means it can be moved or replaced without affecting the rest.

Let's Encrypt issues the HTTPS certificates after checking that I control each name. Certbot requests them and renews them automatically, which matters because they are short-lived. HTTPS ends at Nginx, so no application has to manage certificates.

### Static and full-stack are different

| Aspect          | Static portfolio           | Full-stack application                                   |
| --------------- | -------------------------- | -------------------------------------------------------- |
| Release         | A folder of finished files | A container image                                        |
| Running process | None of its own            | An application server                                    |
| Data            | None                       | A database and persistent storage                        |
| What can fail   | A missing or outdated file | The process, the database or the connection between them |

This portfolio is built with Astro and TypeScript into plain files. On the server it needs no Node.js, database or container.

## Securing access

- **Keys instead of passwords.** Signing in needs a private key that never leaves my side. The server holds only the matching public key and checks a signature, so no secret crosses the network. Password sign-in is turned off, which makes guessing passwords pointless.
- **No direct root login.** The account with full control cannot sign in over SSH. An attacker would need a valid key for another account first, and administrative work has to be a deliberate step.

Addresses, account names and exact settings are left out of this page on purpose.

## Decisions and alternatives

### Why run a server

Managed platforms such as Render and Vercel run the server for you, which is a sensible choice for many projects. I chose my own because the parts they hide are parts I want to understand and work with: Linux administration, networking, security and deployment.

It also suits this group of projects. Applications with different needs can share one machine, with one entrance and one set of rules.

The price is responsibility. Updates, access, backups and recovery are no longer someone else's job.

### Sizing the server

Each resource limits something different:

| Resource  | This server     | What depends on it                                                                           |
| --------- | --------------- | -------------------------------------------------------------------------------------------- |
| CPU       | 6 virtual cores | Processing documents and computing embeddings is the heaviest work                           |
| Memory    | 12 GB           | Applications, databases and embedding models all hold memory, even when idle                 |
| Storage   | 100 GB NVMe SSD | Databases benefit from fast disks, while container images and earlier releases take up space |
| Bandwidth | 2 Gbps          | The least likely limit here, because the pages are small                                     |

Cost works differently too. A VPS has a fixed size at a fixed price, so spending is predictable, but idle capacity is still paid for. Platforms that charge per service can start cheaper and grow with every application and database added.

### Containers for the applications

Eventora runs as Docker containers, and EventWise AI is planned to do the same. An image packages an application with its runtime and dependencies, so the version that was tested is the version that runs. Each application can also be updated or restarted alone.

Two limits shape the design. Containers are replaced, not repaired, so data must live in storage outside them. They also share the server's kernel, so they separate applications but do not replace securing the server.

## What comes next

### Releases and rollback

Every release is meant to be kept as its own version: a tagged image for each application and a dated folder for the static site. Releasing means pointing to the new version, and rolling back means pointing to the previous one. Eventora and this portfolio already work this way. EventWise AI is planned to.

Databases need more care. Returning to older code does not undo a change to the data structure, so those changes have to work with both versions.

### Cloudflare

Cloudflare could keep copies of static files closer to visitors and filter unwanted traffic. It would also add another party between visitors and the server, a second place where HTTPS is handled, and caching rules that must not hide a new release. It is a later step and is not set up.

## Testing and limits

The Nginx configuration for this portfolio was tested on my own computer, by running the site's browser tests against it in a container, before it was used on the server.

This is one server, so it is also a single point of failure. I have not published uptime or load figures.
