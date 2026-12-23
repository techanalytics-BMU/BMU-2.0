import type { DubaiAreaSlug, MarketSlug } from './abroad';
import type { CityBase } from './sheet/cities';
import type { BusinessSlug, IndustrySlug, LocalitySlug } from './slugs';

// Which programmatic pages Google may index right now. Every page is built and can be previewed,
// but pages outside the current batch get "noindex" and are left out of the sitemap. To publish
// in smaller batches, replace an 'all' with a list of slugs and widen it once Search Console
// shows most of the last batch indexed.

type Batch<T extends string> = readonly T[] | 'all';

export const launch: {
  serviceHubs: boolean;
  industryHubs: boolean;
  serviceIndustry: Batch<IndustrySlug>; // /[service]-for-[industry], by industry
  serviceBusiness: Batch<BusinessSlug>; // /[service]-for-[business], by business type
  serviceLocality: Batch<LocalitySlug>; // /[service]/bengaluru/[area], by area
  serviceCityTiers: readonly CityBase['tier'][]; // /[service]/[city], by the sheet's city tier
  serviceDubaiArea: Batch<DubaiAreaSlug>; // /[service]/dubai/[area], by area
  serviceMarket: Batch<MarketSlug>; // /[service]/[market] – Dubai and cities abroad
  industryLocality: Batch<LocalitySlug>; // /industries/[industry]/bengaluru/[area], by area
  // On top of the batches above, for every location page (Bengaluru areas, cities, Dubai, abroad):
  // 'all' – the batch decides alone; 'shown' – only the pages Google has already shown in search
  // (src/data/pseo/shown.json, from `npm run search:shown`) stay open to Google
  locationPages: 'all' | 'shown';
} = {
  // Phase 1 of the sheet's plan (patterns 1, 2a, 3 and 5), plus the high-priority business types
  serviceHubs: true,
  industryHubs: true,
  serviceIndustry: 'all',
  serviceBusiness: 'all',
  serviceLocality: 'all',
  serviceCityTiers: [1, 2], // Tier 3 cities are Phase 3
  // Dubai and the UAE & GCC / USA & Canada cities (not on the sheet – added for the footer)
  serviceDubaiArea: 'all',
  serviceMarket: 'all',
  // Industry pages for each Bangalore area (not in the sheet's plan) – published November 2026
  industryLocality: 'all',
  // December 2026: Google had never shown 3,534 of the ~6,000 location pages in 90 days, and was
  // leaving main service, industry and blog pages unvisited while it crawled them. So only the
  // location pages it already shows stay open; the rest are noindex and out of the sitemap until
  // the main pages are indexed and ranking. Widen again in batches, not all at once.
  locationPages: 'shown',
};
