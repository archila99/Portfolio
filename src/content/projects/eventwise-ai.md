---
title: EventWise AI
category: Document knowledge application
summary: An application that answers questions about PDF and DOCX files by finding relevant passages first, then asking a language model to answer from them.
problem: A language model cannot know what is in a private document, and it may answer confidently anyway. The application has to find the evidence before it generates an answer.
contentStatus: published
featured: true
demoUrl: https://eventwise.alibekkerimov.dev
demoLive: false
repositoryUrl: https://github.com/archila99/eventwise-ai
order: 2
preview: eventwise
team: individual
role: Design, retrieval, API, interface and tests
technologies:
  [Python, FastAPI, PostgreSQL, pgvector, PyMuPDF, Sentence Transformers, OpenAI API, Docker]
architecture:
  caption: From question to answer. Two different searches run over the ingested documents, and their rankings are merged before the model is called.
  stages:
    - label: Question
      detail: With the conversation so far
    - label: Hybrid search
      parallel:
        - label: BM25
          detail: Matches words
        - label: Embeddings
          detail: Match meaning
    - label: Rank fusion
      detail: One merged order
    - label: Language model
      detail: Answers from the retrieved text
---

## Overview

EventWise AI answers questions about documents a user provides. It is a Python application built with FastAPI, and it uses retrieval-augmented generation: search first, generate second.

It has had two lives:

- **The competition entry.** It began as my entry for the Hartree Centre Cardiff Hub AI Pollination Student Competition.
- **The personal library.** I then rebuilt it as a library for technical books, moving storage to PostgreSQL with pgvector and answers to the OpenAI API. That library holds more than 10,500 indexed chunks.

This page describes the second version.

## The application

The search results above and the library below are from the running application. The two short documents are samples written for this page. They are about how buildings stand up, a nod to my first degree.

<!-- figure: eventwise-library, eventwise-citation -->

## The challenge

A language model cannot know what is in a private document, and it may answer confidently anyway. So the evidence has to be found first. It is easy to say that "the AI reads your documents", but there are three distinct jobs:

- **Lexical retrieval** ranks text by the words it shares with the question. BM25 gives more weight to rare terms and corrects for length. It is strong on names, codes and exact phrases.
- **Semantic retrieval** compares embeddings, which are numerical representations of meaning. It can match a question to a passage that uses different words. The question above asks about churches and walls, and the best passage mentions neither.
- **Generation** writes the answer. The model receives the retrieved text with the question, and is asked to work from it.

Keeping them apart makes failures easier to diagnose. If the right passage was never retrieved, a better prompt will not help.

## Architecture

<!-- figure: architecture -->

PDF and DOCX files store text very differently. A PDF describes where characters sit on a page, while a DOCX file describes paragraphs and structure. The pipeline extracts text, tables and figures from both, and stores the results.

Indexing is incremental, so existing documents are not processed again when new ones arrive. This step sets the ceiling for everything after it. Text that is lost or scrambled here cannot be retrieved, and so cannot support an answer.

## Decisions and alternatives

### Combining two rankings

BM25 scores and embedding similarities are on unrelated scales, so adding them together means little. Reciprocal Rank Fusion avoids the problem by ignoring the scores and using only the positions. Each passage earns more credit the higher it appears in each list, and the credits are added up.

A passage ranked well by both searches rises to the top. One found by only a single search can still make the list. The code is in [retrieve.py](https://github.com/archila99/eventwise-ai/blob/main/eventwise/retrieval/retrieve.py).

### Where each part runs

| Part       | Choice                                | Why                                                      |
| ---------- | ------------------------------------- | -------------------------------------------------------- |
| Embeddings | A small model on the same computer    | Whole documents stay there, and indexing costs nothing   |
| Storage    | PostgreSQL with pgvector              | Text, vectors and conversations share one database       |
| Answers    | OpenAI API, with a monthly cost limit | A local model came first, but it overheated the computer |

The cost is that a question and its retrieved passages are sent to an outside service.

### Holding a conversation

Follow-up questions such as "and what about the second one?" make no sense alone, so a follow-up is read in light of what came before. That context shares limited space with the retrieved text, so it has a configurable budget. Older parts of a conversation are summarised step by step, and relevant earlier messages can be retrieved.

## Testing

- **236 automated tests pass.** Another 25 are skipped, because they need data files that are not in the repository. Browser tests use Playwright.
- **Citations are validated.** A reference to a source that does not exist is removed from the answer, and a warning is stored.
- **Duplicates are caught.** The same file uploaded twice at once is stored once.
- **Failures are handled.** The application recovers when a model call fails, and it monitors API cost.

## Results and limits

Retrieval makes an answer easier to ground in the source, but it does not guarantee that the answer is correct. A citation can exist and still support its sentence only weakly. The repository records such cases in its [test reports](https://github.com/archila99/eventwise-ai/blob/main/docs/testing/FINAL-REPORT.md).

The evaluation results come from small question sets on one computer, so I do not present them as general accuracy.

The application has no sign-in, so it runs only on my own computer for now.
