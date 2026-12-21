export type EventCategory = 'All' | 'Social Sports' | 'Nightlife' | 'Unfiltered';
export type EventStatus = 'open' | 'waitlist' | 'upcoming' | 'past';

/**
 * Full event record stored on the server / database.
 * `exactAddress` is NEVER sent in public listings or SSR page props — it is
 * returned strictly to guests with a confirmed RSVP.
 */
export interface ServerTribeEvent {
  id: string;
  title: string;
  summary: string;
  category: Exclude<EventCategory, 'All'>;
  status: EventStatus;
  /** Keep null when unconfirmed — UI automatically renders "To be announced" */
  dateLabel: string | null;
  timeLabel: string | null;
  neighborhood: string | null;
  publicAreaHint: string;
  /** Private address — revealed only after a confirmed RSVP */
  exactAddress: string | null;
  dressCode: string | null;
  /** Venue entry age enforced under local alcohol / venue licensing rules (min 21) */
  entryAge: number;
  ageNote: string | null;
  /** Keep null when unconfirmed — UI renders "To be announced" */
  capacity: number | null;
  priceNote: string | null;
  description: string;
  highlights: string[];
  imageUrl: string;
  imageAlt: string;
  sortOrder: number;
}

/**
 * Safe public projection of an event sent to the browser.
 * Excludes `exactAddress`.
 */
export interface PublicTribeEvent extends Omit<ServerTribeEvent, 'exactAddress'> {
  confirmedCount: number;
  waitlistCount: number;
  hasExactAddress: boolean;
}

export interface UnfilteredEpisode {
  id: string;
  title: string;
  tagline: string;
  runtime: string | null;
  status: 'available' | 'upcoming';
  location: string | null;
  posterUrl: string;
  posterAlt: string;
  /**
   * Leave empty until the final video is hosted.
   * Video is never preloaded — it only mounts and fetches after the user taps Play.
   */
  videoUrl: string;
}

export interface HouseRule {
  title: string;
  description: string;
}

export interface PartnerVenue {
  name: string;
  handle: string;
  neighborhood: string;
}

export interface NightScene {
  id: string;
  sectionId: string;
  label: string;
  desktopVideoUrl: string;
  mobileVideoUrl: string;
  desktopPosterUrl: string;
  mobilePosterUrl: string;
  alt: string;
  objectPosition?: string;
}

export interface HeroPhoto {
  id: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
}

export const BRAND = {
  name: 'TRIBE',
  domain: 'tribeyours.com',
  handle: '@tribe.yours',
  instagramUrl: 'https://instagram.com/tribe.yours',
  youtubeUrl: 'https://youtube.com/@tribe.yours',
  email: 'door@tribeyours.com',
  city: 'Mumbai',
};

export const NEIGHBORHOODS = [
  'Bandra',
  'Khar',
  'Lower Parel',
  'Juhu',
  'Worli',
  'Colaba',
  'Andheri',
  'Other',
] as const;

export const FRIDAY_VIBE_OPTIONS = [
  'Bar hopping',
  'Pickleball & drinks',
  'House party',
  'Live music',
  'Rooftop session',
] as const;

/**
 * Six-chapter background slideshow telling one night at TRIBE.
 */
export const NIGHT_SCENES: NightScene[] = [
  {
    id: 'scene-arrival',
    sectionId: 'hero',
    label: 'Arrival',
    desktopVideoUrl: '',
    mobileVideoUrl: '',
    desktopPosterUrl:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1920&h=1080&q=80',
    mobilePosterUrl:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&h=1600&q=80',
    alt: 'Guests gathering under warm low light as the night starts',
    objectPosition: '50% 45%',
  },
  {
    id: 'scene-events',
    sectionId: 'events',
    label: 'Warm-up',
    desktopVideoUrl: '',
    mobileVideoUrl: '',
    desktopPosterUrl:
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1920&h=1080&q=80',
    mobilePosterUrl:
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=900&h=1600&q=80',
    alt: 'Lit court and early evening atmosphere before the crowd peaks',
    objectPosition: '50% 50%',
  },
  {
    id: 'scene-unfiltered',
    sectionId: 'unfiltered',
    label: 'Inside the room',
    desktopVideoUrl: '',
    mobileVideoUrl: '',
    desktopPosterUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1920&h=1080&q=80',
    mobilePosterUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&h=1600&q=80',
    alt: 'People laughing and reacting inside a dimly lit room',
    objectPosition: '50% 45%',
  },
  {
    id: 'scene-rules',
    sectionId: 'rules',
    label: 'At the table',
    desktopVideoUrl: '',
    mobileVideoUrl: '',
    desktopPosterUrl:
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1920&h=1080&q=80',
    mobilePosterUrl:
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&h=1600&q=80',
    alt: 'Warmly lit bar tables full of evening conversation',
    objectPosition: '50% 50%',
  },
  {
    id: 'scene-partners',
    sectionId: 'partners',
    label: 'Peak set',
    desktopVideoUrl: '',
    mobileVideoUrl: '',
    desktopPosterUrl:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1920&h=1080&q=80',
    mobilePosterUrl:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&h=1600&q=80',
    alt: 'DJ booth and late-night crowd bathed in muted light',
    objectPosition: '50% 45%',
  },
  {
    id: 'scene-closing',
    sectionId: 'closing',
    label: 'Last call',
    desktopVideoUrl: '',
    mobileVideoUrl: '',
    desktopPosterUrl:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1920&h=1080&q=80',
    mobilePosterUrl:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=900&h=1600&q=80',
    alt: 'Soft fading room lights at the end of the night',
    objectPosition: '50% 50%',
  },
];

/**
 * Photo slideshow cards shown directly below the hero.
 */
export const HERO_POLAROIDS: HeroPhoto[] = [
  {
    id: 'polaroid-court',
    caption: 'Pickleball nights',
    // TODO_REPLACE_IMAGE: Replace with real candid photo from a TRIBE pickleball session
    imageUrl:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    imageAlt: 'Evening court lighting during a social pickleball match',
  },
  {
    id: 'polaroid-room',
    caption: 'Late-night rooms',
    // TODO_REPLACE_IMAGE: Replace with real candid bar / DJ room shot
    imageUrl:
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80',
    imageAlt: 'Warm dimly lit bar room with crowded tables',
  },
  {
    id: 'polaroid-live',
    caption: 'Unfiltered tapings',
    // TODO_REPLACE_IMAGE: Replace with real TRIBE Unfiltered behind-the-scenes frame
    imageUrl:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
    imageAlt: 'Small live crowd silhouetted under sparse evening lighting',
  },
];

/**
 * Default seed events.
 * Notice: No invented dates, no invented guest counts, no fake sellout claims.
 * Update these directly here (or via Supabase / /admin) once real details are locked.
 */
export const SEED_EVENTS: ServerTribeEvent[] = [
  {
    id: 'pickleball-rave',
    title: 'Pickleball Rave',
    summary: 'Social doubles, live selectors, and drinks courtside.',
    category: 'Social Sports',
    status: 'open',
    dateLabel: null, // Shows "To be announced"
    timeLabel: null, // Shows "To be announced"
    neighborhood: null, // Shows "To be announced"
    publicAreaHint: 'Mumbai — exact venue shared with confirmed guests only',
    // TODO_REPLACE_ADDRESS: Put the real confirmed venue address here or in Supabase `events.exact_address`
    exactAddress: null,
    dressCode: 'Court-ready, comfortable shoes.',
    entryAge: 21,
    ageNote: '21+ minimum. Venue alcohol licensing rules may require valid government photo ID aged 25+ for hard liquor.',
    capacity: 48,
    priceNote: 'To be announced',
    description:
      'Rotating doubles matches paired with music and an easy social floor. Come with friends or solo — pairs shuffle through the evening so you meet more than one table.',
    highlights: [
      'Shuffled doubles mixer',
      'Music courtside throughout the session',
      'Exact venue address released only after confirmation',
    ],
    // TODO_REPLACE_IMAGE: Swap with real Pickleball Rave photography
    imageUrl:
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Evening court surface lit for social doubles play',
    sortOrder: 1,
  },
  {
    id: 'secret-room-session',
    title: 'Secret Room Session',
    summary: 'A small room, a live set, and phones mostly in pockets.',
    category: 'Nightlife',
    status: 'open',
    dateLabel: null,
    timeLabel: null,
    neighborhood: null,
    publicAreaHint: 'Mumbai — exact address shared with confirmed guests only',
    // TODO_REPLACE_ADDRESS: Put the real confirmed venue address here or in Supabase `events.exact_address`
    exactAddress: null,
    dressCode: 'Dark, relaxed, unfussy.',
    entryAge: 25,
    ageNote: 'This venue serves hard liquor under Maharashtra permit room rules — entry is strictly 25+ with valid government photo ID.',
    capacity: 40,
    priceNote: 'To be announced',
    description:
      'An intimate night out focused on music and real conversation instead of overcrowded club floors. Guestlist stays capped to keep the room comfortable.',
    highlights: [
      'Curated room capacity with waitlist once full',
      'Entry age strictly enforced by venue security',
      'Exact door address sent only to confirmed guests',
    ],
    // TODO_REPLACE_IMAGE: Swap with real Secret Room Session photography
    imageUrl:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Intimate low-lit dancefloor and bar interior',
    sortOrder: 2,
  },
  {
    id: 'tribe-unfiltered-taping',
    title: 'TRIBE Unfiltered Live Taping',
    summary: 'Sit in the room while our next episode is filmed live.',
    category: 'Unfiltered',
    status: 'upcoming',
    dateLabel: null,
    timeLabel: null,
    neighborhood: null,
    publicAreaHint: 'Mumbai — exact studio location shared after confirmation',
    exactAddress: null,
    dressCode: 'To be announced',
    entryAge: 21,
    ageNote: '21+ minimum with valid government photo ID. On-camera release required at check-in if seated in frame.',
    capacity: null, // Shows "To be announced"
    priceNote: 'To be announced',
    description:
      'Join the live audience for an unscripted TRIBE Unfiltered recording. Date, venue, and seating capacity will be announced to approved applicants first.',
    highlights: [
      'Unscripted live filming session',
      'Opt-out seating available if you prefer staying off camera',
      'Exact address shared only with confirmed attendees',
    ],
    // TODO_REPLACE_IMAGE: Swap with real TRIBE Unfiltered taping still
    imageUrl:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Warm ambient lighting inside a live evening venue',
    sortOrder: 3,
  },
];

/**
 * TRIBE Unfiltered series.
 * No fake runtimes or fake release claims. Videos mount strictly when tapped.
 */
export const UNFILTERED_EPISODES: UnfilteredEpisode[] = [
  {
    id: 'episode-01',
    title: 'Episode 01 — Pilot',
    tagline: 'Unscripted room games and candid conversations filmed in Mumbai.',
    runtime: null,
    status: 'upcoming',
    location: 'Mumbai',
    // TODO_REPLACE_IMAGE: Replace with real Episode 01 poster still
    posterUrl:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1400&q=85',
    posterAlt: 'Studio microphone in warm low light',
    // TODO_REPLACE_VIDEO: Paste your direct MP4/WebM URL here when Episode 01 is ready
    videoUrl: '',
  },
  {
    id: 'episode-02',
    title: 'Episode 02 — To be announced',
    tagline: 'Filming details and release date will be shared with members first.',
    runtime: null,
    status: 'upcoming',
    location: null,
    // TODO_REPLACE_IMAGE: Replace with real Episode 02 poster still
    posterUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=85',
    posterAlt: 'Audience gathered inside a dimly lit room',
    // TODO_REPLACE_VIDEO: Paste your direct MP4/WebM URL here when Episode 02 is ready
    videoUrl: '',
  },
  {
    id: 'episode-03',
    title: 'Episode 03 — To be announced',
    tagline: 'Next live taping format to be announced.',
    runtime: null,
    status: 'upcoming',
    location: null,
    // TODO_REPLACE_IMAGE: Replace with real Episode 03 poster still
    posterUrl:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1400&q=85',
    posterAlt: 'Evening decks silhouetted under muted lighting',
    // TODO_REPLACE_VIDEO: Paste your direct MP4/WebM URL here when Episode 03 is ready
    videoUrl: '',
  },
];

export const HOUSE_RULES: HouseRule[] = [
  {
    title: 'Show up present',
    description:
      'Come to talk to people in the room, not to stand behind a phone screen or pitch a business deck.',
  },
  {
    title: 'Respect the room and the staff',
    description:
      'No unwanted persistence, no filming strangers without asking, and treat bartenders, hosts, and security well.',
  },
  {
    title: 'Carry valid ID and respect age rules',
    description:
      'TRIBE memberships are 21+. Some partner venues set entry higher under Maharashtra liquor licensing rules.',
  },
];

/**
 * Confirmed venue & brand partnerships only.
 * Intentionally empty so we never invent partnerships — add confirmed partners here:
 *
 *   { name: 'Venue Name', handle: '@venuehandle', neighborhood: 'Bandra West' },
 */
export const PARTNER_VENUES: PartnerVenue[] = [];
