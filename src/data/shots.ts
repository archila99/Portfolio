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
    caption: 'A reservation has just been made. It holds the ticket for ten minutes.',
  },
  'eventora-soldout': {
    image: eventoraSoldOut,
    alt: 'An event page showing 0 of 8 tickets available, with no way to reserve one',
    caption: 'Buyer B sees that no tickets are available, and why one might return.',
  },
  'eventora-reservations': {
    image: eventoraReservations,
    alt: 'A customer’s reservations: one active with a countdown, and two already purchased',
    caption: 'Buyer A has the last ticket for Harbour Stories Live, with the time left to buy it.',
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
    alt: 'An answer with a numbered source, beside a panel showing the exact passage it cites',
    caption:
      'Opening a citation shows the passage behind it. This picture comes from the project’s browser test, where the answer is test data and no model was called.',
  },
} satisfies Record<string, { image: ImageMetadata; alt: string; caption: string }>

export type ShotId = keyof typeof shots
