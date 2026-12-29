import type { ImageMetadata } from 'astro'
import eventoraAdmin from '../assets/projects/eventora-admin.webp'
import eventoraEvent from '../assets/projects/eventora-event.webp'
import eventoraListing from '../assets/projects/eventora-listing.webp'
import eventoraListingMobile from '../assets/projects/eventora-listing-mobile.webp'
import eventoraReservations from '../assets/projects/eventora-reservations.webp'
import eventoraSoldOut from '../assets/projects/eventora-soldout.webp'
import eventwiseCitation from '../assets/projects/eventwise-citation.webp'
import eventwiseLibrary from '../assets/projects/eventwise-library.webp'
import eventwiseSearch from '../assets/projects/eventwise-search.webp'
import trailtalesChallenge from '../assets/projects/trailtales-challenge.webp'
import trailtalesDistance from '../assets/projects/trailtales-distance.webp'
import trailtalesEditor from '../assets/projects/trailtales-editor.webp'
import trailtalesMap from '../assets/projects/trailtales-map.webp'
import trailtalesModeration from '../assets/projects/trailtales-moderation.webp'
import trailtalesProgress from '../assets/projects/trailtales-progress.webp'
import trailtalesQuestion from '../assets/projects/trailtales-question.webp'
import trailtalesReview from '../assets/projects/trailtales-review.webp'

/**
 * Real screenshots of the running applications, holding only invented people, events and
 * documents. Never add a mock-up here, or a picture that shows real user data.
 */
export const shots = {
  'eventora-listing': {
    image: eventoraListing,
    alt: 'Eventora’s event listing, with a search box, filters and illustrated event cards',
    caption: 'Finding an event. Visitors can search, and filter by venue and date.',
  },
  'eventora-listing-mobile': {
    image: eventoraListingMobile,
    alt: 'The same event listing on a phone, with one event card per row',
    caption: 'The listing on a phone.',
  },
  'eventora-event': {
    image: eventoraEvent,
    alt: 'An event page confirming a new reservation, with the time left to buy the ticket',
    caption: 'A customer has just reserved a ticket for an event.',
  },
  'eventora-soldout': {
    image: eventoraSoldOut,
    alt: 'An event page showing 0 of 8 tickets available, with no way to reserve one',
    caption: 'A full event. The page explains that a reserved ticket may become available again.',
  },
  'eventora-reservations': {
    image: eventoraReservations,
    alt: 'A customer’s reservations: one active with a countdown, and two already purchased',
    caption:
      'A customer’s reservations: one still held, with the time left to buy it, and two already bought.',
  },
  'eventora-admin': {
    image: eventoraAdmin,
    alt: 'The administration page for events, listing tickets sold and reserved, with actions to hide, resize or cancel each event',
    caption: 'Administration. Each event shows what is sold and what is only reserved.',
  },
  'eventwise-library': {
    image: eventwiseLibrary,
    alt: 'The EventWise AI library with two documents, their page and chunk counts, and their status',
    caption: 'The document library, after processing two short sample documents.',
  },
  'eventwise-search': {
    image: eventwiseSearch,
    alt: 'A question typed into EventWise AI’s passage search, with matching passages, page numbers and chapters below it',
    caption: 'Passage search. Each result names its document, page and chapter.',
  },
  'eventwise-citation': {
    image: eventwiseCitation,
    alt: 'An answer about Gothic churches with two numbered sources, beside the document with the cited passage highlighted',
    caption:
      'Opening a citation shows its passage in the document. The search and the passage are real. The answer is test data, because no model was called.',
  },
  'trailtales-map': {
    image: trailtalesMap,
    alt: 'A TrailTales trail page, with its length, time and step-free access above a map of five numbered checkpoints, three of them visited',
    caption:
      'A trail through Bute Park. Purple squares are visited, green circles are still to come.',
  },
  'trailtales-question': {
    image: trailtalesQuestion,
    alt: 'A checkpoint on a phone in kid mode, with a fun fact about acorns and a question with three answers',
    caption: 'A checkpoint in kid mode.',
  },
  'trailtales-distance': {
    image: trailtalesDistance,
    alt: 'The trail map with one checkpoint open, giving its straight-line distance and a warning that the walk may be longer',
    caption:
      'The visitor is the blue dot. The next stop is 94 metres away in a straight line. Map © OpenStreetMap contributors.',
  },
  'trailtales-progress': {
    image: trailtalesProgress,
    alt: 'The active trail, with three of five checkpoints visited, two left and an estimated distance walked of 0.19 km',
    caption: 'Progress on the trail, with an estimate of the distance walked.',
  },
  'trailtales-editor': {
    image: trailtalesEditor,
    alt: 'The administrator’s form for a checkpoint question, with fields for the question and its answers',
    caption: 'An administrator adds a question to a checkpoint.',
  },
  'trailtales-challenge': {
    image: trailtalesChallenge,
    alt: 'The same question after a correct answer, with five extra points and a short explanation',
    caption: 'A child answers it, earns five points and learns why.',
  },
  'trailtales-review': {
    image: trailtalesReview,
    alt: 'The list of pending trail requests, with one opened to show who sent it, its three checkpoints, and buttons to approve or reject it',
    caption: 'A site administrator reviews a request. Rejecting it requires a reason.',
  },
  'trailtales-moderation': {
    image: trailtalesModeration,
    alt: 'The moderation page for one checkpoint, with one visible comment and one advertising comment that has been hidden',
    caption: 'An administrator has hidden an advert. It can be restored later.',
  },
} satisfies Record<string, { image: ImageMetadata; alt: string; caption: string }>

export type ShotId = keyof typeof shots
