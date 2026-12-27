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

It began as my entry for the Hartree Centre Cardiff Hub AI Pollination Student Competition. I then rebuilt it as a personal library for technical books, moving storage to PostgreSQL with pgvector and answers to the OpenAI API. That library holds more than 10,500 indexed chunks.

## Ingesting documents

PDF and DOCX files store text very differently. A PDF describes where characters sit on a page, while a DOCX file describes paragraphs and structure. The pipeline extracts text, tables and figures from both, and stores the results.

Indexing is incremental, so existing documents are not processed again when new ones arrive. Duplicate detection is safe under concurrency: the same file uploaded twice at once is still recognised.

This step sets the ceiling for everything after it. Text that is lost or scrambled during ingestion cannot be retrieved, and so cannot support an answer.

## Three jobs, kept separate

It is easy to describe a system like this as "the AI reads your documents". In practice there are three distinct jobs:

- **Lexical retrieval** ranks text by the words it shares with the question. BM25 gives more weight to rare terms and corrects for length. It is strong on names, codes and exact phrases.
- **Semantic retrieval** compares embeddings, which are numerical representations of meaning. It can match a question to a passage that uses different words.
- **Generation** writes the answer. The model receives the retrieved text with the question, and is asked to work from it.

Keeping them apart makes failures easier to diagnose. If the right passage was never retrieved, a better prompt will not help.

## Combining two rankings

BM25 scores and embedding similarities are on unrelated scales, so adding them together means little. Reciprocal Rank Fusion avoids the problem by ignoring the scores and using only the positions. Each passage earns more credit the higher it appears in each list, and the credits are added up.

A passage ranked well by both searches rises to the top. One found by only a single search can still make the list.

## Holding a conversation

Follow-up questions such as "and what about the second one?" make no sense alone. The application manages conversation context so that a follow-up can be understood in light of what came before. That context shares limited space with the retrieved text, so it has a configurable budget. Conversations are stored, older parts are summarised step by step, and relevant earlier messages can be retrieved.

## Checking the result

- **Citations are validated,** so an answer's references are checked and not taken on trust.
- **Failures are handled.** The application recovers when a model call fails, and it monitors API cost.
- **Behaviour is tested** by 236 passing automated tests, plus browser tests with Playwright.

## Scope and limits

Retrieval makes an answer easier to ground in the source, but it does not guarantee that the answer is correct. The repository records the evaluation results. They come from small question sets on one computer, so I do not present them as general accuracy.

The application has no sign-in, so it runs only on my own computer for now.
