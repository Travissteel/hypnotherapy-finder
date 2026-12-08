import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PractitionerCard } from '@/components/search/PractitionerCard';
import { getAllCities, getCityBySlug, getPractitionersByCity, getCityStats } from '@/lib/data/practitioners';
import { getSpanishCityBySlug } from '@/lib/data/spanish';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { MapPin } from 'lucide-react';
import { stateAbbr } from '@/lib/seo';

interface LocationPageProps {
  params: Promise<{ slug: string }>;
}

// City pages are compiled from the checked-in directory and rarely change.
// Keep them fully static so crawlers are served from the CDN instead of the
// durable ISR cache. Slugs outside the directory 404 without a render.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const revalidate = false;

export async function generateStaticParams() {
  const cities = getAllCities();
  return cities.map((city) => ({ slug: city.slug }));
}

export async function generateMetadata({ params }: LocationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) return { title: 'Location Not Found' };

  // Leads with "<City> Hypnotherapy", not "Hypnotherapists in <City>". The bare
  // plural is the exact query /find-a-hypnotherapist is trying to own, and 27 of
  // the 31 city pages fall through to this default — so the template itself, not
  // any individual page, was the thing competing with the national directory.
  // Eight nightly runs added body copy and links to fix this and moved nothing,
  // because the title and H1 kept asserting the term the links disclaimed.
  let title = `${city.name} Hypnotherapy | ${city.practitionerCount} Hypnotherapist Profiles in ${stateAbbr(city.state)}`;
  if (slug === 'los-angeles') title = `Los Angeles Hypnotherapy | ${city.practitionerCount} Hypnotherapists & Hypnotists in LA`;
  else if (slug === 'chicago') title = `Chicago Hypnotherapy | ${city.practitionerCount} Local Profiles in Chicago, IL`;
  else if (slug === 'dallas') title = `Dallas Hypnotherapy | Clinical Hypnotherapist Directory`;
  else if (slug === 'austin') title = `Austin Hypnotherapist | Local Directory & Profiles`;
  else if (slug === 'fort-worth') title = `Clinical Hypnotherapy Sessions Fort Worth, TX | Directory`;
  else if (slug === 'atlanta') title = `Atlanta Hypnotherapy Directory | ${city.practitionerCount} Local Hypnotherapist Profiles`;
  else if (slug === 'columbus') title = `Hypnotherapy Columbus Ohio | Columbus Ohio Hypnosis Directory`;
  else if (slug === 'detroit') title = `Detroit Hypnotherapy | Smoking Cessation Hypnosis & Local Profiles`;
  else if (slug === 'baltimore') title = `Baltimore Hypnotherapy | Hypnosis Baltimore & Local Profiles`;
  else if (slug === 'boston') title = `Boston Hypnotherapy | Local Hypnotherapist Profiles`;

  let description = `Find hypnotherapy in ${city.name}, ${city.state}. Browse ${city.practitionerCount} local practitioner profiles by location and contact details.`;
  if (slug === 'los-angeles') description = `Find hypnotherapy in Los Angeles. Browse ${city.practitionerCount} LA hypnotherapist profiles — Santa Monica to Pasadena.`;
  else if (slug === 'chicago') description = `Find hypnotherapy in Chicago. Browse ${city.practitionerCount} hypnotherapist profiles — Downtown, Lincoln Park & suburbs.`;
  else if (slug === 'dallas') description = `Find Dallas hypnotherapy and clinical hypnotherapist profiles. Compare ${city.practitionerCount} local listings, then confirm services, training, and session fit directly.`;
  else if (slug === 'austin') description = `Looking for an Austin hypnotherapist? Compare local profile basics, contact details, session-format questions and what to verify directly before booking.`;
  else if (slug === 'fort-worth') description = `Compare Fort Worth clinical hypnotherapy sessions and local hypnotherapist profiles. Check location and contact details, then confirm session format, training, fees, and availability directly.`;
  else if (slug === 'atlanta') description = `Find hypnotherapy in Atlanta, GA. Browse ${city.practitionerCount} local hypnotherapist profiles and use a safer checklist before contacting practitioners.`;
  else if (slug === 'columbus') description = `Find hypnotherapy in Columbus, Ohio. Compare ${city.practitionerCount} local profiles for Columbus Ohio hypnosis, clinical hypnosis, and nearby hypnotherapist searches.`;
  else if (slug === 'detroit') description = `Find Detroit hypnotherapy and smoking cessation hypnosis profiles. Compare ${city.practitionerCount} local listings, then confirm services and session fit directly.`;
  else if (slug === 'baltimore') description = `Find Baltimore hypnotherapy and hypnosis profiles. Compare ${city.practitionerCount} local listings, including named-practice searches, then confirm fit directly.`;
  else if (slug === 'boston') description = `Find Boston hypnotherapy and compare ${city.practitionerCount} local profiles by location and contact details before confirming session fit directly.`;

  const url = `https://hypnotherapy-finder.com/location/${slug}`;

  // hreflang must be reciprocal — Google discards one-way annotations, so a city
  // with a Spanish page at /es/<slug> has to point back at it from here.
  const hasSpanish = Boolean(getSpanishCityBySlug(slug));
  const languages = hasSpanish
    ? { 'en-US': url, 'es-US': `https://hypnotherapy-finder.com/es/${slug}` }
    : undefined;

  return {
    // absolute: skip the "| Hypnotherapy Finder" template — location titles are keyword-tuned and already ~60 chars
    title: { absolute: title }, description,
    keywords: slug === 'los-angeles' ? 'hypnotherapy los angeles, los angeles hypnotherapy, hypnotherapist los angeles, hypnotists los angeles, LA hypnotherapy, hypnosis los angeles, hypnotherapist near me los angeles'
      : slug === 'chicago' ? 'hypnotherapy chicago, chicago hypnotherapy, hypnotherapist chicago, hypnotists chicago, chicago hypnosis, hypnotherapist near me chicago, quit smoking hypnosis chicago'
      : slug === 'dallas' ? 'dallas hypnotherapy, clinical hypnotherapist near me dallas, hypnotherapy near me dallas, hypnosis near me dallas, find a hypnotherapist near me dallas, hipnosis terapeutica regresiva dallas'
      : slug === 'austin' ? 'austin hypnotherapist, hypnotherapist austin tx, hypnotherapy austin, austin hypnotherapy, hypnotherapist austin, anxiety hypnosis austin, clinical hypnotherapy austin, hypnotherapy to quit smoking austin, south austin hypnotherapy, austin tx hypnosis'
      : slug === 'fort-worth' ? 'hypnotherapy fort worth, clinical hypnotherapist fort worth tx, clinical hypnotherapy sessions fort worth tx, hypnosis fort worth, fort worth tx hypnotherapy'
      : slug === 'atlanta' ? 'atlanta hypnotherapy, hypnotherapists atlanta, hypnotherapists directory atlanta, hypnosis therapy near me atlanta, hypnotherapist near me atlanta'
      : slug === 'columbus' ? 'hypnotherapy columbus ohio, columbus ohio hypnosis, columbus hypnotherapy, hypnosis therapy near me columbus, clinical hypnosis near me columbus, hypnotherapist near me columbus'
      : slug === 'detroit' ? 'detroit hypnosis, detroit hypnotherapy, smoking cessation hypnosis detroit, smoking cessation hypnotherapy detroit, hypnotherapist near me detroit'
      : slug === 'baltimore' ? 'hypnosis baltimore, hypnotherapy baltimore, hypnotherapy finder baltimore, from the heart hypnotherapy baltimore, baltimore hypnosis'
      : slug === 'boston' ? 'boston hypnotherapy, boston hypnotherapist, hypnotherapy near me boston, hypnotherapist near me boston, hypnosis therapy near me boston'
      : `hypnotherapy ${city.name}, hypnotherapist ${city.name}, ${city.name} hypnosis, ${city.name} hypnotherapy directory`,
    alternates: { canonical: url, ...(languages && { languages }) },
    openGraph: {
      url, title, description, siteName: 'Hypnotherapy Finder', locale: 'en_US', type: 'website',
      images: [{ url: '/logo.png', width: 1200, height: 630, alt: `Hypnotherapists in ${city.name}, ${city.state}` }],
    },
  };
}

export default async function LocationPage({ params }: LocationPageProps) {
  const { slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) notFound();

  const practitioners = getPractitionersByCity(slug);
  const cityStats = getCityStats(slug);

  const itemListSchema = {
    '@context': 'https://schema.org', '@type': 'ItemList',
    '@id': `https://hypnotherapy-finder.com/location/${slug}#listing`,
    name: `${city.name} Hypnotherapy`,
    description: `Directory of hypnotherapist profiles in ${city.name}`,
    numberOfItems: practitioners.length,
    itemListElement: practitioners.slice(0, 10).map((p, index) => ({
      '@type': 'ListItem', position: index + 1,
      item: { '@type': 'MedicalBusiness', name: p.name, address: { '@type': 'PostalAddress', addressLocality: p.city, addressRegion: p.state, addressCountry: 'US' } },
    })),
  };

  const faqSchema = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: `How many hypnotherapists are in ${city.name}?`, acceptedAnswer: { '@type': 'Answer', text: `There are ${city.practitionerCount} hypnotherapist profiles in ${city.name}, ${city.state} listed in our directory.` } },
      { '@type': 'Question', name: `What does hypnotherapy cost in ${city.name}?`, acceptedAnswer: { '@type': 'Answer', text: `Hypnotherapy fees in ${city.name}, ${city.state} vary by practitioner, session format, and session length. Contact practitioners directly for current pricing.` } },
      { '@type': 'Question', name: `How do I choose a hypnotherapist in ${city.name}?`, acceptedAnswer: { '@type': 'Answer', text: `When choosing a hypnotherapist in ${city.name}, ask about certification, training background, experience with your concern, session format, and whether you feel comfortable with their approach.` } },
      ...(slug === 'dallas' ? [
        { '@type': 'Question', name: 'Where can I find a clinical hypnotherapist near me in Dallas?', acceptedAnswer: { '@type': 'Answer', text: `Use this Dallas directory to compare ${city.practitionerCount} local profiles by name, address, phone, website, and category. Before booking, ask directly about training, certification, professional scope, session format, current fees, and availability.` } },
        { '@type': 'Question', name: 'Is hypnosis near me the same as hypnotherapy in Dallas?', acceptedAnswer: { '@type': 'Answer', text: 'Not always. Hypnosis can refer to entertainment, self-hypnosis, coaching, or hypnotherapy support. If you are seeking practitioner support in Dallas, ask whether the person offers hypnotherapy, what the first session includes, and what their professional boundaries are.' } },
        { '@type': 'Question', name: 'How can I find a hypnotherapist near me in Dallas?', acceptedAnswer: { '@type': 'Answer', text: 'Start by comparing practical local details such as address, phone, website, and category. Then contact practitioners directly to confirm what concerns they work with, session format, training, current fees, availability, and whether their approach fits your needs.' } },
        { '@type': 'Question', name: '¿Dónde puedo encontrar hipnosis terapéutica regresiva en Dallas, Texas?', acceptedAnswer: { '@type': 'Answer', text: 'Use local profiles as a starting point, then contact each practice directly to ask whether regression-focused hypnotherapy is currently offered, what the session format includes, and what training and professional scope the practitioner has. A directory listing is not an endorsement or proof of credentials.' } },
      ] : []),
      ...(slug === 'fort-worth' ? [
        { '@type': 'Question', name: 'Where can I find clinical hypnotherapy sessions in Fort Worth, TX?', acceptedAnswer: { '@type': 'Answer', text: `Use the Fort Worth directory to compare ${city.practitionerCount} local hypnotherapist profiles by location, phone, website, and category, then contact practitioners directly to confirm training, services, session format, current fees, and availability.` } },
        { '@type': 'Question', name: 'What should I ask a clinical hypnotherapist in Fort Worth, TX?', acceptedAnswer: { '@type': 'Answer', text: 'Ask about certification, training background, professional scope, experience with your concern, intake process, referral boundaries, and whether sessions are online, in-person, or both. Do not infer credentials or clinical scope from a directory listing alone.' } },
        { '@type': 'Question', name: 'Is hypnosis near me the same as hypnotherapy in Fort Worth?', acceptedAnswer: { '@type': 'Answer', text: 'Not always. Hypnosis can refer to entertainment, self-hypnosis, coaching, or hypnotherapy support. If you are looking for practitioner support in Fort Worth, ask directly whether the practitioner offers hypnotherapy, what their session structure includes, and what training or certification they hold.' } },
      ] : []),
      ...(slug === 'atlanta' ? [
        { '@type': 'Question', name: 'Where can I find hypnotherapists in Atlanta?', acceptedAnswer: { '@type': 'Answer', text: `Use the Atlanta directory to compare ${city.practitionerCount} local hypnotherapist profiles by name, location, phone, website, and category. Contact practitioners directly to confirm training, services, session format, current fees, and availability.` } },
        { '@type': 'Question', name: 'Is this a hypnotherapists directory?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Hypnotherapy Finder lists hypnotherapist profiles so searchers can build a shortlist. Directory listings are not endorsements, and credentials, insurance, pricing, availability, and scope should be confirmed directly with each practitioner.' } },
        { '@type': 'Question', name: 'How should I use an Atlanta hypnotherapist near me search?', acceptedAnswer: { '@type': 'Answer', text: 'Use near-me results to check geography first, then verify session format, training, fees, availability, and fit directly with each practitioner. A city listing is a shortlist tool, not proof that a practitioner is right for a specific concern.' } },
        { '@type': 'Question', name: 'What does hypnosis near me mean in Atlanta?', acceptedAnswer: { '@type': 'Answer', text: 'A hypnosis near me search can include entertainment, self-hypnosis resources, coaching, and hypnotherapy. If you are looking for practitioner support in Atlanta, use local profiles as a shortlist and ask directly whether they offer hypnotherapy, what the first session includes, and what training and professional boundaries they have.' } },
        { '@type': 'Question', name: 'Can I search for hypnotherapy weight loss near me in Atlanta?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Start with Atlanta profiles that are practical to contact, then ask each practitioner how they support habit change, eating patterns, motivation, or body-image concerns. Hypnotherapy is complementary and should not replace medical, nutrition, or mental-health care when those are needed.' } },
      ] : []),
      ...(slug === 'columbus' ? [
        { '@type': 'Question', name: 'Where can I find hypnotherapy in Columbus, Ohio?', acceptedAnswer: { '@type': 'Answer', text: `Use the Columbus directory to compare ${city.practitionerCount} local hypnotherapist profiles by name, location, phone, website, and category. Contact practitioners directly to confirm training, services, session format, current fees, and availability.` } },
        { '@type': 'Question', name: 'What is the difference between hypnosis therapy and clinical hypnosis near me?', acceptedAnswer: { '@type': 'Answer', text: 'Searchers use these phrases in different ways. When contacting a practitioner, ask whether they offer hypnotherapy, what their intake process includes, what training or certification they hold, and when they would refer a client to a licensed healthcare provider instead.' } },
        { '@type': 'Question', name: 'How should I compare Columbus Ohio hypnosis profiles?', acceptedAnswer: { '@type': 'Answer', text: 'Start with practical listing details: name, address, phone, website, category, and whether the location works for you. Then contact practitioners directly to confirm services, training, certification, session format, current fees, availability, and fit for your concern.' } },
      ] : []),
      ...(slug === 'detroit' ? [
        { '@type': 'Question', name: 'Where can I find Detroit hypnotherapy?', acceptedAnswer: { '@type': 'Answer', text: `Use the Detroit directory to compare ${city.practitionerCount} local hypnotherapist profiles by name, address, phone, website, and category. Contact practitioners directly to confirm services, training, session format, current fees, and availability.` } },
        { '@type': 'Question', name: 'How should I compare smoking cessation hypnosis in Detroit?', acceptedAnswer: { '@type': 'Answer', text: 'For smoking cessation hypnosis or hypnotherapy in Detroit, ask each practitioner how they structure habit-change sessions, whether follow-up sessions are common, what between-session practice they suggest, and when they would refer someone to a qualified healthcare provider.' } },
        { '@type': 'Question', name: 'Is hypnosis near me the same as Detroit hypnotherapy?', acceptedAnswer: { '@type': 'Answer', text: 'Not always. A hypnosis near me search can include stage hypnosis, self-hypnosis resources, coaching, or therapeutic hypnotherapy. If you want practitioner support in Detroit, use local profiles as a shortlist and ask directly about session structure, training, professional scope, and referral boundaries.' } },
        { '@type': 'Question', name: 'What should I ask before booking smoking cessation hypnosis near me?', acceptedAnswer: { '@type': 'Answer', text: 'Ask whether the practitioner works with smoking or vaping habits, what the first session includes, whether follow-up sessions are recommended, what between-session practice is used, what current fees and availability are, and when medical or licensed support should be involved.' } },
      ] : []),
      ...(slug === 'baltimore' ? [
        { '@type': 'Question', name: 'Where can I find hypnosis Baltimore profiles?', acceptedAnswer: { '@type': 'Answer', text: `Use the Baltimore directory to compare ${city.practitionerCount} local hypnotherapist and hypnosis-related profiles by name, address, phone, website, and category. Contact practitioners directly to confirm services, training, session format, current fees, and availability.` } },
        { '@type': 'Question', name: 'How should I use Hypnotherapy Finder for Baltimore?', acceptedAnswer: { '@type': 'Answer', text: 'Use Hypnotherapy Finder as a shortlist tool, not an endorsement engine. Compare local profile details, then verify credentials, scope, pricing, availability, and fit directly with each practitioner before booking.' } },
      ] : []),
      ...(slug === 'boston' ? [
        { '@type': 'Question', name: 'Where can I find hypnotherapy near me in Boston?', acceptedAnswer: { '@type': 'Answer', text: `Use this Boston directory to compare ${city.practitionerCount} local profiles by name, address, phone, website, and category. Then contact practitioners directly to confirm training, professional scope, session format, current fees, availability, and fit.` } },
        { '@type': 'Question', name: 'How should I compare a hypnotherapist near me in Boston?', acceptedAnswer: { '@type': 'Answer', text: 'Start with practical fit: location, contact details, website, and category. Ask the same questions of each practitioner about their approach, first-session structure, training, current fees, availability, and referral boundaries before choosing whom to contact again.' } },
        { '@type': 'Question', name: 'Is hypnosis therapy near me the same as hypnotherapy?', acceptedAnswer: { '@type': 'Answer', text: 'Searchers often use hypnosis therapy to mean hypnotherapy, but hypnosis can also refer to entertainment, self-hypnosis, or coaching. Ask directly whether the practitioner offers hypnotherapy, what their intake includes, and what concerns fall within their professional scope.' } },
      ] : []),
      ...(slug === 'austin' ? [
        { '@type': 'Question', name: 'Where can I find an Austin hypnotherapist?', acceptedAnswer: { '@type': 'Answer', text: `Use this Austin hypnotherapist directory to compare ${city.practitionerCount} local profiles by name, address, phone, website, and category. Then contact practitioners directly to confirm training, certification, professional scope, session format, current fees, and availability.` } },
        { '@type': 'Question', name: 'How should I use a hypnotherapist Austin TX search?', acceptedAnswer: { '@type': 'Answer', text: 'A hypnotherapist Austin TX search should produce a shortlist, not a final decision. Compare practical details first, then ask each practitioner what the first session includes, whether sessions are online or in person, and how they explain their approach without promising outcomes.' } },
        { '@type': 'Question', name: 'How to choose a hypnotherapist Austin?', acceptedAnswer: { '@type': 'Answer', text: `Use the Austin directory to compare ${city.practitionerCount} local hypnotherapist profiles by address, phone, website, category, and practical fit. Then contact practitioners directly to confirm training, certification, professional scope, current fees, availability, and whether their session format fits your concern.` } },
        { '@type': 'Question', name: 'What should I ask before booking hypnotherapy in Austin?', acceptedAnswer: { '@type': 'Answer', text: 'Ask how the practitioner structures sessions for your concern, whether they work online, in person, or both, what a first session includes, what between-session practice is expected, and when they would refer someone to a qualified healthcare provider.' } },
      ] : []),
    ],
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://hypnotherapy-finder.com' },
      { '@type': 'ListItem', position: 2, name: 'Locations', item: 'https://hypnotherapy-finder.com/locations' },
      { '@type': 'ListItem', position: 3, name: `${city.name}, ${city.state}`, item: `https://hypnotherapy-finder.com/location/${slug}` },
    ],
  };

  // Was a LocalBusiness named "Hypnotherapy in <City>" with a city-level
  // PostalAddress. No such business exists — this is a directory listing, and
  // cities.json carries only name/state/slug/count, so there was never a street
  // address, phone or opening hours to give it. That markup asserted a fake
  // entity, could not earn a LocalBusiness rich result while incomplete, and
  // conflicted with the site's no-fabricated-business-data rule. CollectionPage
  // is what the page actually is.
  const collectionPageSchema = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    '@id': `https://hypnotherapy-finder.com/location/${slug}#page`,
    name: `${city.name} Hypnotherapy`,
    description: `Directory of ${city.practitionerCount} hypnotherapist profiles in ${city.name}, ${city.state}`,
    url: `https://hypnotherapy-finder.com/location/${slug}`,
    about: { '@type': 'Thing', name: `Hypnotherapy in ${city.name}, ${city.state}` },
    mainEntity: { '@id': `https://hypnotherapy-finder.com/location/${slug}#listing` },
  };

  const cityHeading = slug === 'los-angeles' ? 'Los Angeles Hypnotherapy & Hypnotherapists'
    : slug === 'chicago' ? 'Chicago Hypnotherapy Profiles'
    : slug === 'dallas' ? 'Dallas Hypnotherapy and Clinical Hypnotherapist Profiles'
    : slug === 'austin' ? 'Austin Hypnotherapist Directory'
    : slug === 'fort-worth' ? 'Clinical Hypnotherapy in Fort Worth, TX'
    : slug === 'atlanta' ? 'Atlanta Hypnotherapy Directory'
    : slug === 'columbus' ? 'Hypnotherapy Columbus Ohio: Local Hypnosis Profiles'
    : slug === 'detroit' ? 'Detroit Hypnotherapy and Smoking Cessation Hypnosis'
    : slug === 'baltimore' ? 'Baltimore Hypnotherapy and Hypnosis Profiles'
    : slug === 'boston' ? 'Boston Hypnotherapy and Local Profiles'
    : `${city.name} Hypnotherapy`;

  const citySubheading = slug === 'los-angeles' ? `Connect with ${city.practitionerCount} LA hypnotherapist and hypnotist profiles in Los Angeles, California`
    : slug === 'chicago' ? `Compare ${city.practitionerCount} Chicago hypnotherapy profiles by location, contact details, category, and questions to confirm directly`
    : slug === 'dallas' ? `Compare ${city.practitionerCount} Dallas hypnotherapy profiles for clinical hypnotherapist and near-me searches, then confirm details directly`
    : slug === 'austin' ? `Compare ${city.practitionerCount} Austin hypnotherapist profiles by location, contact details, category, session-format questions, and what to verify directly`
    : slug === 'fort-worth' ? `Compare ${city.practitionerCount} Fort Worth hypnotherapist profiles for clinical hypnotherapy, local hypnosis searches, and the questions to confirm directly before booking`
    : slug === 'atlanta' ? `Compare ${city.practitionerCount} Atlanta hypnotherapist profiles by location, contact details, category, and the questions to confirm directly`
    : slug === 'columbus' ? `Compare ${city.practitionerCount} Columbus hypnotherapist profiles for local hypnotherapy, hypnosis therapy, and clinical hypnosis searches`
    : slug === 'detroit' ? `Compare ${city.practitionerCount} Detroit hypnotherapist profiles for local hypnotherapy, Detroit hypnosis, and smoking cessation hypnosis searches`
    : slug === 'baltimore' ? `Compare ${city.practitionerCount} Baltimore hypnotherapist profiles for hypnotherapy Baltimore, hypnosis Baltimore, and named-practice searches`
    : slug === 'boston' ? `Compare ${city.practitionerCount} Boston hypnotherapist profiles for local hypnotherapy, near-me, and hypnosis therapy searches`
    : `Connect with ${city.practitionerCount} hypnotherapy practitioner profiles in ${city.name}, ${city.state}`;

  // These were three independently-gated blocks. Cities sat in more than one set
  // (Atlanta, Boston, Baltimore, Detroit, Columbus all in two), so those pages
  // rendered two or three stacked cards each pointing somewhere different — noise
  // to a reader and a muddled signal to a crawler. Now: one list, ordered by how
  // much traffic the destination is trying to reclaim, deduped by destination.
  const consolidationTargets = [
    {
      cities: new Set(['chicago', 'dallas', 'atlanta', 'boston', 'memphis', 'baltimore']),
      href: '/find-a-hypnotherapist',
      anchor: 'hypnotherapists',
      note: `in general, use the national directory to compare profiles by location, focus area, contact details, and session format. This ${city.name} page is for people who already know they want ${city.name} profiles.`,
    },
    {
      cities: new Set(['detroit', 'fort-worth', 'columbus', 'charlotte', 'atlanta', 'boston', 'baltimore']),
      href: '/hypnotherapy-near-me',
      anchor: 'hypnotherapist near me',
      note: 'That national checklist is the better fit for comparing nearby options across cities, asking credential questions, and checking session format before you contact anyone.',
    },
    {
      cities: new Set(['detroit', 'columbus', 'atlanta']),
      href: '/hypnotherapy-near-me',
      anchor: 'certified hypnotherapist near me',
      note: 'Use the national checklist to verify certification, training, scope, fees, and availability directly rather than inferring them from a city listing.',
    },
  ].filter((target) => target.cities.has(slug));

  const seenConsolidationHrefs = new Set<string>();
  const consolidationLinks = consolidationTargets.filter((target) => {
    if (seenConsolidationHrefs.has(target.href)) return false;
    seenConsolidationHrefs.add(target.href);
    return true;
  });

  return (
    <>
      <JsonLd id="schema-itemlist" data={itemListSchema} />
      <JsonLd id="schema-faq" data={faqSchema} />
      <JsonLd id="schema-breadcrumb" data={breadcrumbSchema} />
      <JsonLd id="schema-collection-page" data={collectionPageSchema} />

      <div style={{ minHeight: '100vh', background: 'var(--hf-bg)', display: 'flex', flexDirection: 'column' }}>
        <Header />

        <main style={{ flex: 1, paddingTop: 80 }}>
          {/* Header */}
          <section style={{ background: 'var(--hf-bg-mid)', padding: '56px 24px 48px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ maxWidth: 760, margin: '0 auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
                <MapPin style={{ width: 18, height: 18, color: 'var(--hf-accent)' }} />
                <span style={{ fontSize: 14, color: 'var(--hf-accent)', fontWeight: 500 }}>{city.state}</span>
              </div>
              <h1 className="font-serif-display" style={{ fontSize: 'clamp(28px, 4vw, 44px)', color: 'var(--hf-fg)', lineHeight: 1.15, marginBottom: 14 }}>{cityHeading}</h1>
              <p style={{ fontSize: 17, color: 'var(--hf-fg-dim)', lineHeight: 1.6 }}>{citySubheading}</p>
            </div>
          </section>

          {/* SEO Content */}
          <section style={{ padding: '48px 24px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <div style={{ maxWidth: 860, margin: '0 auto' }}>
              <div className="glass-card" style={{ padding: '40px' }}>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 16 }}>
                  {slug === 'los-angeles' ? 'Find the Best Hypnotherapy in Los Angeles, CA'
                    : slug === 'chicago' ? 'Find the Best Hypnotherapy in Chicago, IL'
                    : slug === 'dallas' ? 'Find Dallas Hypnotherapy and Clinical Hypnotherapist Profiles'
                    : slug === 'austin' ? 'Find the Best Hypnotherapy in Austin, TX'
                    : slug === 'fort-worth' ? 'Find Clinical Hypnotherapy in Fort Worth, TX'
                    : slug === 'columbus' ? 'Find Hypnotherapy in Columbus, Ohio'
                    : slug === 'detroit' ? 'Find Detroit Hypnotherapy and Hypnosis Profiles'
                    : slug === 'baltimore' ? 'Find Hypnotherapy and Hypnosis Profiles in Baltimore'
                    : `Find Hypnotherapist Profiles in ${city.name}, ${city.state}`}
                </h2>

                {slug === 'los-angeles' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy in Los Angeles?</strong> Our directory features {city.practitionerCount} LA hypnotherapist and hypnotist profiles across Los Angeles neighbourhoods including <strong style={{ color: 'var(--hf-fg)' }}>Santa Monica, Beverly Hills, Pasadena, West Hollywood, Burbank, Glendale, and Downtown LA</strong>. Use profiles to compare location and contact details, then confirm services and credentials directly.
                  </p>
                ) : slug === 'chicago' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy in Chicago?</strong> Our directory features {city.practitionerCount} Chicago hypnotherapist and hypnotist profiles across Chicago neighbourhoods including <strong style={{ color: 'var(--hf-fg)' }}>Downtown, Lincoln Park, Lakeview, Oak Park, Evanston, Naperville, and the greater Chicagoland area</strong>.
                  </p>
                ) : slug === 'dallas' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy in Dallas?</strong> Our directory features {city.practitionerCount} Dallas-area profiles. Use the listing details to compare names, addresses, phone numbers, websites, and categories, then confirm training, professional scope, session format, current fees, availability, and fit directly with each practitioner.
                  </p>
                ) : slug === 'austin' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy in Austin?</strong> Our directory features {city.practitionerCount} Austin hypnotherapist profiles across <strong style={{ color: 'var(--hf-fg)' }}>South Austin, Downtown, North Austin, Round Rock, Cedar Park, and the surrounding areas</strong>. Use this page to compare practical details first, then ask each practitioner directly about training, session format, current fees, availability, and whether their approach fits your concern.
                  </p>
                ) : slug === 'fort-worth' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for clinical hypnotherapy in Fort Worth?</strong> Our directory features {city.practitionerCount} Fort Worth hypnotherapist profiles. Browse practitioners across <strong style={{ color: 'var(--hf-fg)' }}>Downtown Fort Worth, the Cultural District, Near Southside, Tanglewood, the TCU area, and the greater Fort Worth-Arlington metroplex</strong>, then contact them directly to confirm training, services, session format, current fees, and availability.
                  </p>
                ) : slug === 'atlanta' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy in Atlanta?</strong> Our directory features {city.practitionerCount} Atlanta hypnotherapist profiles across <strong style={{ color: 'var(--hf-fg)' }}>Midtown, Buckhead, Downtown, Decatur, Sandy Springs, and the greater Atlanta metro area</strong>. Use this page to compare practical details first, then confirm training, session format, current fees, availability, and fit directly with each practitioner.
                  </p>
                ) : slug === 'columbus' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy in Columbus, Ohio?</strong> Our directory features {city.practitionerCount} Columbus hypnotherapist profiles across <strong style={{ color: 'var(--hf-fg)' }}>Downtown Columbus, Short North, German Village, Clintonville, Dublin, Westerville, and the wider central Ohio area</strong>. Use the listings to compare practical contact details first, then confirm training, session format, current fees, availability, and fit directly with each practitioner.
                  </p>
                ) : slug === 'detroit' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for Detroit hypnotherapy or Detroit hypnosis?</strong> Our directory features {city.practitionerCount} Detroit hypnotherapist profiles across the local area. Use the listings to compare names, addresses, phone numbers, websites, and categories first, then confirm smoking cessation support, session format, current fees, availability, and fit directly with each practitioner.
                  </p>
                ) : slug === 'baltimore' ? (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy Baltimore or hypnosis Baltimore?</strong> Our directory features {city.practitionerCount} Baltimore hypnotherapist profiles across the local area. Use the listings to compare names, addresses, phone numbers, websites, and categories first, then confirm services, session format, current fees, availability, and fit directly with each practitioner.
                  </p>
                ) : (
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 16, fontWeight: 300 }}>
                    <strong style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>Looking for hypnotherapy in {city.name}?</strong> Our directory features {city.practitionerCount} hypnotherapist profiles in the {city.name} area. Whether you're researching support for anxiety, weight loss, smoking cessation, pain, or habit change, use the listings to create a shortlist and confirm details directly.
                  </p>
                )}

                {/*
                  Cannibalization fix. Search Console showed non-local, directory-intent
                  queries resolving to arbitrary city pages instead of the national
                  pages built for them — "hypnotherapist near me" ranked /location/detroit
                  at 9.5 and /location/baltimore at 11, while /hypnotherapy-near-me sat
                  at 36.6. Google was splitting the signal across ~30 city pages.
                  These links point the national terms at the pages that should own them,
                  using the query wording as anchor text.
                */}
                <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.7, marginTop: 20, fontWeight: 300 }}>
                  Not based in {city.name}? Search for{' '}
                  <Link href="/hypnotherapy-near-me" className="hf-link-hover" style={{ color: 'var(--hf-accent)', textDecoration: 'none', fontWeight: 500 }}>hypnotherapy near me</Link>
                  {' '}nationwide, or{' '}
                  <Link href="/find-a-hypnotherapist" className="hf-link-hover" style={{ color: 'var(--hf-accent)', textDecoration: 'none', fontWeight: 500 }}>find a hypnotherapist</Link>
                  {' '}in the national directory by concern and session type. You can also{' '}
                  <Link href="/locations" className="hf-link-hover" style={{ color: 'var(--hf-accent)', textDecoration: 'none', fontWeight: 500 }}>browse every city we cover</Link>.
                </p>

                {/* Was only on the 6 cities with a large custom content block —
                    the underlying risk (unverified directory listings for a
                    health-adjacent service) is identical on every city page. */}
                <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, marginTop: 14, fontWeight: 300 }}>
                  Hypnotherapy is a complementary approach. If you&apos;re experiencing significant symptoms, please consult a qualified healthcare provider.
                </p>

                {consolidationLinks.length > 0 && (
                  <div style={{ marginTop: 18, padding: '18px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Searching more broadly than {city.name}?</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {consolidationLinks.map((target) => (
                        <p key={target.anchor} style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>
                          If your search was <Link href={target.href} className="hf-link-hover" style={{ color: 'var(--hf-accent)', textDecoration: 'none', fontWeight: 600 }}>{target.anchor}</Link>, {target.note}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {slug === 'austin' && (
                <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Austin hypnotherapist: compare local profiles before booking</h3>
                  <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                    If you searched “austin hypnotherapist” or “hypnotherapist Austin TX,” you probably need a local shortlist before you need one individual listing. Use this page to compare Austin profiles side by side, then open practitioner pages only after the location, contact route, and basic fit are clear.
                  </p>
                  <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                    Austin searches are often specific: South Austin smoking support, anxiety hypnosis, stress sessions, or a general question about choosing the right person. Start by deciding whether location, concern fit, or session format matters most, then use the profiles below to build a shortlist instead of treating the first result as the answer.
                  </p>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      A useful Austin shortlist starts with facts this directory can safely show: name, address, phone, website, category, and whether the profile is actually in the part of the metro you want. The decision-making details — training, certification, insurance questions, pricing, availability, session length, and fit for your concern — still need to be confirmed directly with the practitioner before booking.
                    </p>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Austin hypnotherapist comparison checklist</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Confirm whether the location works for South Austin, Downtown, North Austin, Round Rock, Cedar Park, or online sessions.</li>
                        <li>Ask what the first session includes: intake, goal-setting, hypnosis work, practice instructions, or a separate consultation.</li>
                        <li>Ask how they explain their approach for smoking cessation, stress, anxiety-related searches, sleep, habits, or confidence without promising outcomes.</li>
                        <li>Verify certification, training background, current fees, availability, cancellation rules, and referral boundaries directly.</li>
                      </ul>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'For South Austin quit-smoking searches', body: 'If you searched for “hypnotherapy to quit smoking South Austin” or “stop smoking hypnotherapy Austin TX,” shortlist nearby profiles first, then ask how they usually structure smoking-cessation support, whether follow-up sessions are common, and what between-session practice they suggest.' },
                        { title: 'For stress hypnotherapy Austin', body: 'For stress-focused sessions, ask whether the practitioner works with body calming, habit triggers, self-talk, future rehearsal, or another method. Hypnotherapy may help some people practise calmer responses, but it should not replace medical or mental-health care when symptoms are significant.' },
                        { title: 'For anxiety hypnosis Austin', body: 'For anxiety-related searches, ask about intake, professional scope, referral boundaries, online versus in-person fit, and what a first session usually includes. The useful question is not whether a profile sounds impressive; it is whether the practitioner can explain their process clearly and safely.' },
                        { title: 'For Austin hypnotherapy solutions', body: 'If your query was broader, compare names, addresses, websites, phone numbers, categories, and session format. Then contact practitioners directly to confirm certification, training background, current fees, availability, and fit for your concern.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slug === 'fort-worth' && (
                  <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Clinical hypnotherapy sessions Fort Worth TX</h3>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      Fort Worth searchers are not all asking the same thing. Some want a local clinical hypnotherapist, some want hypnosis in Fort Worth more broadly, and some are still comparing nearby options. Use this page to move from a vague search result to a safer shortlist: location, phone, website, category, session format questions, and the details to confirm directly before booking.
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      A useful shortlist separates what this directory can show from what only the practitioner can confirm. The profile can show a name, address, phone number, website, and listed category. The call or website check should confirm training, certification, current fees, availability, online versus in-person sessions, cancellation rules, and whether the practitioner works within an appropriate professional scope for your concern.
                    </p>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Before booking clinical hypnotherapy sessions in Fort Worth, TX</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Ask whether the first appointment includes intake, goal-setting, hypnosis work, home practice, or a separate consultation.</li>
                        <li>Ask how the practitioner explains their method in plain language, especially for anxiety-related searches, habits, smoking, sleep, confidence, or stress.</li>
                        <li>Confirm whether sessions are offered near Downtown Fort Worth, the Cultural District, Near Southside, TCU, Arlington, online, or in a hybrid format.</li>
                        <li>Ask when they would refer someone to a qualified healthcare provider instead of continuing with hypnotherapy alone.</li>
                      </ul>
                    </div>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Clinical hypnotherapist Fort Worth TX: a practical first-contact checklist</h4>
                      <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, marginBottom: 10, fontWeight: 300 }}>
                        A directory profile is a starting point, not proof of clinical scope. When you contact a Fort Worth practitioner, make the conversation specific enough to compare answers rather than relying on labels alone.
                      </p>
                      <ol style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Describe the support you are seeking in one sentence and ask whether it is within their professional scope.</li>
                        <li>Ask what training or certification they hold, how the intake works, and what a typical first session may include.</li>
                        <li>Confirm practical fit: in-person or online format, location, current fees, cancellation terms, and availability.</li>
                        <li>Ask what referral boundaries they use when someone needs medical, mental-health, or other licensed support.</li>
                      </ol>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'Clinical hypnotherapist Fort Worth TX', body: 'For this search, do not assume a profile has clinical training just because it appears in a directory. Ask the practitioner directly about certification, training background, supervision, professional scope, intake process, and whether they commonly work with your specific concern.' },
                        { title: 'Hypnotherapy Fort Worth', body: 'If your query was simply “hypnotherapy Fort Worth,” start with geography and fit. Compare profiles near Downtown Fort Worth, Near Southside, TCU, Arlington, the Cultural District, and nearby areas, then confirm session format, current fees, availability, and referral boundaries directly.' },
                        { title: 'Hypnosis Fort Worth', body: '“Hypnosis” can mean stage entertainment, self-hypnosis, coaching, or therapeutic support. For personal concerns, ask whether the practitioner offers hypnotherapy, what the intake process includes, how they structure sessions, and how they explain their method without promising outcomes.' },
                        { title: 'Hypnotherapist near me', body: 'If you are still in “near me” mode, use the national near-me checklist first, then come back to the Fort Worth listings once you know what to ask. Distance matters, but clear scope, safe language, and direct answers matter more.' },
                        { title: 'Hypnosis near me', body: 'For “hypnosis near me,” decide whether you mean entertainment, self-hypnosis resources, or hypnotherapy support. If you mean practitioner support, compare nearby Fort Worth profiles, then verify training, session format, pricing, availability, and fit directly before booking.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>What to clarify about hypnotherapy sessions in Fort Worth</h4>
                      <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, marginBottom: 10, fontWeight: 300 }}>
                        “Clinical hypnotherapy sessions Fort Worth TX” is a session-format question as much as a local search. A profile can help you find a practical contact route, but it cannot tell you what a current appointment includes. Before choosing from a Fort Worth shortlist, ask the same questions of each practitioner so the answers are comparable.
                      </p>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Is the first contact a consultation, an intake, or a full session, and what happens in each?</li>
                        <li>What is the expected session format: in person, online, hybrid, individual, or another arrangement?</li>
                        <li>What should you prepare or practise between sessions, if anything, and when would a referral to qualified healthcare or mental-health support be appropriate?</li>
                      </ul>
                    </div>
                  </div>
                )}

                {slug === 'dallas' && (
                  <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Dallas hypnotherapy: turn a near-me search into a useful shortlist</h3>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      Search Console shows this page for “clinical hypnotherapist near me,” “hypnotherapy near me,” “hypnosis near me,” and “find a hypnotherapist near me.” Those phrases can return a mix of entertainment, self-hypnosis resources, coaching, and practitioner profiles. This page is for the last category: Dallas-area profiles you can compare before making direct contact.
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      A directory can safely help with the practical first pass: name, address, phone number, website, listed category, and whether a location works for you. It cannot establish what a practitioner currently offers or whether they are the right fit. Ask directly about training, certification, professional scope, first-session structure, session format, current fees, availability, and referral boundaries.
                    </p>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Before contacting a Dallas hypnotherapist</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Decide whether an in-person Dallas location, an online session, or either format would work for you.</li>
                        <li>Describe the support you want in one sentence and ask whether it is within the practitioner&apos;s professional scope.</li>
                        <li>Ask what an initial appointment includes: intake, goal-setting, hypnosis work, between-session practice, or a separate consultation.</li>
                        <li>Confirm training, certification, current fees, availability, cancellation terms, and when they would refer someone to qualified healthcare or mental-health support.</li>
                      </ul>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'Clinical hypnotherapist near me', body: '“Clinical” is not something a directory listing can prove. Use nearby Dallas profiles as a shortlist, then ask directly about training, certification, professional scope, experience with your concern, and when the practitioner would recommend licensed support instead.' },
                        { title: 'Hypnotherapy near me', body: 'For a local hypnotherapy search, start with practical fit: address, phone, website, category, and session format. Then ask what the first session includes and how the practitioner explains their approach without making promises about outcomes.' },
                        { title: 'Hypnosis near me', body: '“Hypnosis” can mean stage work, self-hypnosis, coaching, or therapeutic hypnotherapy. If you are looking for practitioner support, ask whether hypnotherapy is offered, how sessions are structured, and what concerns fall inside or outside their scope.' },
                        { title: 'Find a hypnotherapist near me', body: 'A near-me search is useful when it gives you a comparison process, not just the first name on a map. Shortlist a few Dallas profiles, ask the same practical questions of each, and compare the answers before deciding whom to contact again.' },
                        { title: 'Hipnosis terapéutica regresiva en Dallas, Texas', body: 'Si buscas hipnosis terapéutica regresiva en Dallas, usa los perfiles locales como punto de partida y pregunta directamente si ese enfoque se ofrece actualmente. Confirma la formación, el alcance profesional, el formato de la sesión y qué incluye la primera consulta; un perfil no es una recomendación ni una prueba de credenciales.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slug === 'atlanta' && (
                  <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Find a hypnotherapist in Atlanta: directory searches and what to verify</h3>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      Search Console shows this Atlanta page appearing for “find a hypnotherapist,” “hypnotherapists,” “hypnotherapists directory,” “hypnotherapist near me,” “hypnosis therapy near me,” and “hypnotherapy weight loss near me.” Those searches all sound similar, but they do different jobs. This page is strongest when the location is already Atlanta; the national directory and near-me checklist are better when you are still comparing broadly.
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      A useful Atlanta shortlist starts with the facts a directory can safely show: practitioner name, address, phone, website, and category. Before booking, confirm the details that listings should not guess — training, certification, professional scope, session format, current fees, availability, and whether their approach fits your concern.
                    </p>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Atlanta hypnotherapist shortlist checklist</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Check whether the address works for Midtown, Buckhead, Downtown, Decatur, Sandy Springs, or the wider metro area.</li>
                        <li>Ask whether sessions are in person, online, or both, and what the first appointment actually includes.</li>
                        <li>Ask how the practitioner explains their method for anxiety, habits, smoking, sleep, confidence, weight-related goals, or another concern without promising outcomes.</li>
                        <li>Confirm training, certification, professional scope, current fees, availability, cancellation terms, and referral boundaries directly.</li>
                      </ul>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'Find a hypnotherapist', body: 'If your search was the broad “find a hypnotherapist,” decide whether geography or concern fit matters most. Use this Atlanta page when location is the filter; use the full directory if you are still comparing across cities or online options.' },
                        { title: 'Hypnotherapists', body: 'For the broad plural term, avoid choosing from a single profile too quickly. Compare names, addresses, websites, phone numbers, and categories, then ask each practitioner directly about training, scope, session format, and fit for your concern.' },
                        { title: 'Hypnotherapists directory', body: 'A directory helps you create a shortlist; it is not an endorsement engine. Treat each profile as a starting point, then verify credentials, fees, availability, session format, and services directly before booking.' },
                        { title: 'Hypnotherapist near me', body: 'Near-me searches can mix national pages, city pages, and individual listings. If you specifically want Atlanta profiles, stay here; if distance is still unclear, use the national near-me checklist linked above before contacting anyone.' },
                        { title: 'Hypnosis near me', body: '“Hypnosis near me” can mean stage entertainment, self-hypnosis resources, coaching, or hypnotherapy support. If you are looking for practitioner support in Atlanta, use the local profiles as a shortlist, then ask whether the practitioner offers hypnotherapy, what the first session includes, how they describe their approach, and when they refer to qualified healthcare or mental-health support.' },
                        { title: 'Hypnosis therapy near me', body: '“Hypnosis therapy” is often used by searchers who mean hypnotherapy. Ask whether the practitioner offers therapeutic hypnotherapy, what intake includes, how sessions are structured, and when they would refer you to a qualified healthcare provider instead.' },
                        { title: 'Hypnotherapy weight loss near me', body: 'For weight-loss or habit-change searches, ask how the practitioner frames eating patterns, motivation, stress cues, identity rehearsal, and between-session practice. Hypnotherapy may support behaviour change, but it should not replace medical, nutrition, or mental-health care when those are needed.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slug === 'columbus' && (
                  <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Hypnotherapy Columbus Ohio: local searches and what to compare</h3>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      Search Console shows this Columbus page appearing for “hypnotherapy Columbus Ohio,” “Columbus Ohio hypnosis,” “Columbus hypnotherapy,” “hypnosis therapy near me,” “clinical hypnosis near me,” and “hypnotherapist near me.” Those searches overlap, but they are not the same job. Use this page when you want Columbus-area profiles, and use the national near-me checklist when your search is broader than central Ohio.
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      A useful Columbus shortlist starts with facts a directory can safely show: practitioner name, address, phone, website, listed category, and whether the location works for your routine. The details that matter most before booking — training, certification, current fees, availability, session format, cancellation rules, and fit for your concern — should be confirmed directly with each practitioner.
                    </p>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Columbus hypnotherapy comparison checklist</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Check whether the address works for Downtown Columbus, Short North, German Village, Clintonville, Dublin, Westerville, or online sessions.</li>
                        <li>Ask what the first appointment includes: intake, goal-setting, hypnosis work, home practice, or a separate consultation.</li>
                        <li>Ask how the practitioner explains their approach for anxiety, habits, smoking, sleep, confidence, stress, or another concern without promising outcomes.</li>
                        <li>Confirm training, certification, professional scope, current fees, availability, session format, and referral boundaries directly.</li>
                      </ul>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'Hypnotherapy Columbus Ohio', body: 'For Columbus-specific searches, compare local profile basics first: address, phone, website, category, and whether the location is practical for Downtown Columbus, Short North, Clintonville, Dublin, Westerville, or nearby suburbs. Then contact the practitioner directly to confirm training, session format, fees, availability, and whether their approach fits your concern.' },
                        { title: 'Columbus Ohio hypnosis', body: '“Hypnosis” can mean stage hypnosis, self-hypnosis, coaching, or therapeutic hypnotherapy. If you are looking for practitioner support in Columbus, ask whether the person offers hypnotherapy, what the intake process includes, and how they explain their method in plain language.' },
                        { title: 'Columbus hypnotherapy', body: 'If your query was shorter, clarify what kind of support you are seeking before contacting anyone. Ask whether sessions are online, in person, or hybrid, what a first session usually includes, what between-session practice may be suggested, and when the practitioner would refer someone to a qualified healthcare provider.' },
                        { title: 'Hypnosis therapy near me', body: 'People often use “hypnosis therapy” when they mean hypnotherapy. Before booking, ask whether the practitioner offers therapeutic hypnotherapy, what training or certification they hold, what kinds of concerns they work with, and what falls outside their professional scope.' },
                        { title: 'Clinical hypnosis near me', body: 'Do not assume clinical scope from a directory listing. Ask directly about certification, training background, professional boundaries, experience with your concern, and whether their work is complementary to medical or mental-health care. If symptoms are significant, consult a qualified healthcare provider.' },
                        { title: 'Hypnotherapist near me', body: 'Near-me searches can mix city pages, national directories, and individual profiles. If you want Columbus options, stay here; if you are still comparing nearby choices across cities or online options, use the national near-me checklist linked above before contacting anyone.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>From a Columbus hypnosis search to a useful first conversation</h4>
                      <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, marginBottom: 10, fontWeight: 300 }}>
                        “Hypnotherapy Columbus Ohio,” “Columbus Ohio hypnosis,” and “clinical hypnosis near me” can all produce the same kind of local result, but the wording alone does not tell you what a practitioner offers. Use the profile details below to make a shortlist, then ask a consistent set of questions so you can compare answers rather than marketing language.
                      </p>
                      <ol style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Say what you want support with and ask whether it is within the practitioner&apos;s professional scope.</li>
                        <li>Ask what the initial appointment includes, whether sessions are in person or online, and whether there is any between-session practice.</li>
                        <li>Confirm training, certification, current fees, availability, and the circumstances in which they would recommend licensed medical or mental-health support.</li>
                      </ol>
                    </div>
                  </div>
                )}

                {slug === 'detroit' && (
                  <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Detroit hypnosis, smoking cessation, and near-me searches</h3>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      Search Console shows this Detroit page appearing for “hypnotherapist near me,” “hypnosis near me,” “smoking cessation hypnosis near me,” “Detroit hypnosis,” “Detroit hypnotherapy,” and “smoking cessation hypnosis Detroit.” Those searches overlap, but they do not all mean the same thing. Use this page when the location is Detroit; use the broader near-me checklist when you are still comparing across cities or online options.
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      A useful Detroit shortlist starts with the facts the directory can safely show: practitioner name, address, phone, website, and listed category. The booking decision still needs direct confirmation from the practitioner — training, certification, professional scope, session format, current fees, availability, and whether their approach fits smoking cessation, stress, habits, anxiety, sleep, or another concern.
                    </p>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Detroit hypnotherapy comparison checklist</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Check whether the address works for Detroit, Midtown, Downtown, Corktown, Dearborn, Southfield, Ferndale, Royal Oak, or online sessions.</li>
                        <li>Ask what the first appointment includes: intake, goal-setting, hypnosis work, reinforcement practice, or a separate consultation.</li>
                        <li>For smoking cessation, ask whether the work focuses on triggers, routines, stress cues, identity rehearsal, future pacing, or another habit-change method.</li>
                        <li>Confirm training, certification, professional scope, current fees, availability, cancellation terms, and referral boundaries directly before booking.</li>
                      </ul>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'Hypnotherapist near me', body: 'Near-me searches can mix national directories, city pages, and individual profiles. If you want Detroit options, compare the local listings here; if you are still choosing across nearby cities, use the national near-me checklist linked above.' },
                        { title: 'Hypnosis near me', body: '“Hypnosis near me” can mean entertainment, self-hypnosis resources, coaching, or hypnotherapy support. If you want practitioner support, ask whether the person offers therapeutic hypnotherapy, what the intake process includes, and how they explain their method without promising outcomes.' },
                        { title: 'Smoking cessation hypnosis near me', body: 'For a nearby smoking-cessation search, shortlist practical options first, then ask each practitioner how they structure habit-change sessions, whether follow-up sessions are common, what practice they suggest between sessions, and when medical or licensed care should be involved.' },
                        { title: 'Stop smoking hypnotist near me', body: 'A stop-smoking search is most useful when you turn it into comparable questions: what happens in the first session, how are triggers and routines discussed, is between-session practice suggested, and when should nicotine-replacement, medical, or other licensed support be part of the plan? Confirm the answers directly rather than assuming a local listing offers a particular method.' },
                        { title: 'Detroit hypnosis', body: '“Hypnosis” can mean stage work, self-hypnosis, coaching, or therapeutic hypnotherapy. Before booking, ask whether the practitioner offers hypnotherapy, what the intake process includes, and how they explain their method in plain language.' },
                        { title: 'Detroit hypnotherapy', body: 'For Detroit-specific hypnotherapy searches, compare name, address, phone, website, category, and session format. Then confirm training, professional scope, current fees, availability, and fit directly with the practitioner.' },
                        { title: 'Smoking cessation hypnosis Detroit', body: 'If smoking or vaping is the concern, ask whether the practitioner focuses on triggers, routines, stress cues, identity rehearsal, future pacing, or another habit-change method. Hypnotherapy may support behaviour change, but no listing should be treated as a guarantee.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slug === 'baltimore' && (
                  <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Hypnotherapy Finder, hypnosis Baltimore, and named-practice searches</h3>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      Search Console shows this Baltimore page appearing for “hypnotherapy finder,” “from the heart hypnotherapy,” “hypnosis Baltimore,” and “hypnotherapy Baltimore.” Those searches are not the same job. Use this page when you want Baltimore-area profiles; use the broader directory when you are still comparing outside Baltimore.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'Hypnotherapy Finder', body: 'If your search was for the site itself, start with the national directory when you are choosing across cities. Stay on this Baltimore page when the location is already decided and you want local names, addresses, phone numbers, websites, and categories in one place.' },
                        { title: 'From the Heart Hypnotherapy', body: 'Named-practice searches usually mean you are checking one option. Use the listing as a starting point, then visit the practice website or call directly to confirm services, credentials, session format, current fees, and availability. The directory listing is not an endorsement.' },
                        { title: 'Hypnosis Baltimore', body: '“Hypnosis” can mean stage work, self-hypnosis, coaching, or therapeutic hypnotherapy. For personal concerns, ask whether the practitioner offers hypnotherapy, what the intake process includes, and how they explain their method in plain language.' },
                        { title: 'Hypnotherapy Baltimore', body: 'For Baltimore-specific hypnotherapy searches, compare practical details first: address, phone, website, category, and whether the location works for your routine. Then ask each practitioner directly about training, professional scope, session structure, and fit for your concern.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {slug === 'boston' && (
                  <div style={{ marginTop: 28, padding: '24px', borderRadius: 14, background: 'rgba(var(--hf-accent-rgb), 0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--hf-fg)', marginBottom: 12 }}>Boston hypnotherapy: use a near-me search as a shortlist, not a verdict</h3>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      Search Console shows this page for “hypnotherapy near me,” “hypnotherapist near me,” and “hypnosis therapy near me.” Those phrases overlap, but they can pull in entertainment, self-hypnosis resources, coaching, and practitioner listings. This page is for the last category: Boston-area profiles you can compare before making direct contact.
                    </p>
                    <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', lineHeight: 1.75, marginBottom: 14, fontWeight: 300 }}>
                      The directory can help with the practical first pass: name, address, phone number, website, and listed category. It cannot establish training, professional scope, session format, current fees, availability, or whether someone is right for your concern. Those details need a direct conversation.
                    </p>
                    <div style={{ marginBottom: 14, padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Before contacting a Boston hypnotherapist</h4>
                      <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--hf-fg-dim)', fontSize: 13, lineHeight: 1.7, fontWeight: 300 }}>
                        <li>Check whether the location and session format are practical before treating proximity as the deciding factor.</li>
                        <li>Describe the support you are looking for in one sentence and ask whether it is within the practitioner&apos;s professional scope.</li>
                        <li>Ask what an initial appointment includes: intake, goal-setting, hypnosis work, between-session practice, or a separate consultation.</li>
                        <li>Confirm training, certification, current fees, availability, cancellation terms, and referral boundaries directly.</li>
                      </ul>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                      {[
                        { title: 'Hypnotherapy near me', body: 'For a Boston-local hypnotherapy search, compare address, phone, website, category, and session format first. Then ask how the practitioner describes their approach, what the first session includes, and when they would refer someone to qualified healthcare or mental-health support.' },
                        { title: 'Hypnotherapist near me', body: 'A nearby listing is a starting point, not proof of credentials or fit. Shortlist a few Boston profiles, ask each practitioner the same questions about training, scope, sessions, current fees, and availability, then compare the answers rather than the marketing language.' },
                        { title: 'Hypnosis therapy near me', body: 'People often use “hypnosis therapy” to mean hypnotherapy. Ask directly whether hypnotherapy is offered, how sessions are structured, what concerns are within scope, and whether the work is in person, online, or another format. Hypnotherapy is complementary; significant symptoms deserve qualified healthcare support.' },
                      ].map((item) => (
                        <div key={item.title} style={{ padding: 16, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>{item.title}</h4>
                          <p style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.65, margin: 0, fontWeight: 300 }}>{item.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28, marginTop: 28 }}>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 12 }}>What Can {city.name} Hypnotherapists Help With?</h3>
                    {/* These were plain text. Location pages carry the bulk of the
                        site's impressions but linked out only to /locations and
                        /search, so no authority reached the specialty money pages.
                        Each concern now links to the page that should rank for it. */}
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {[
                        ['Anxiety and stress support', '/hypnotherapy-for-anxiety'],
                        ['Weight loss and healthy habits', '/weight-loss-hypnotherapy'],
                        ['Smoking cessation support', '/quit-smoking-hypnotherapy'],
                        ['Phobia support', '/hypnotherapy-for-phobias'],
                        ['Sleep and insomnia support', '/hypnotherapy-for-sleep'],
                        ['Chronic pain support', '/hypnotherapy-for-pain'],
                        ['PTSD and trauma-informed support', '/hypnotherapy-for-ptsd'],
                        ['Confidence and performance', '/hypnotherapy-for-confidence'],
                      ].map(([item, href]) => (
                        <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.5 }}>
                          <span style={{ color: 'var(--hf-accent)', flexShrink: 0 }}>✓</span>
                          <Link href={href} prefetch={false} className="hf-link-hover" style={{ color: 'var(--hf-fg-dim)', textDecoration: 'none' }}>{item}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 12 }}>How to Choose a Hypnotherapist in {city.name}</h3>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {[
                        ['Credentials:', 'Ask directly about certification, training, supervision, and professional memberships'],
                        ['Experience:', 'Ask about their experience supporting your specific concern'],
                        ['Approach:', 'Find out whether they use direct suggestion, Ericksonian work, regression, NLP, or another method'],
                        ['Cost:', 'Confirm current session fees, package options, and payment terms directly'],
                      ].map(([label, text]) => (
                        <li key={label} style={{ fontSize: 13, color: 'var(--hf-fg-dim)', lineHeight: 1.5 }}>
                          <strong style={{ color: 'var(--hf-fg)' }}>{label}</strong> {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* City Snapshot — computed from this city's real practitioner records
              (Maps category + address/phone/website presence), not hand-written
              per-city copy. Renders for every city, not just the 8 with custom
              content above, which is what actually differentiates the other 23
              location pages from each other instead of city-name find/replace. */}
          {cityStats.total > 0 && (
            <section style={{ padding: '0 24px 48px' }}>
              <div style={{ maxWidth: 860, margin: '0 auto' }}>
                <div className="glass-card" style={{ padding: '32px' }}>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 20 }}>
                    {city.name} Directory Snapshot
                  </h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 24 }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--hf-fg-dim)', marginBottom: 10 }}>
                        Listed by category
                      </div>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {cityStats.categoryBreakdown.slice(0, 5).map(({ label, count }) => (
                          <li key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, color: 'var(--hf-fg-dim)' }}>
                            <span>{label}</span>
                            <span style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>{count}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--hf-fg-dim)', marginBottom: 10 }}>
                        Contact details on file
                      </div>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <li style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, color: 'var(--hf-fg-dim)' }}>
                          <span>Physical address listed</span>
                          <span style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>{cityStats.withAddress} of {cityStats.total}</span>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, color: 'var(--hf-fg-dim)' }}>
                          <span>Phone number listed</span>
                          <span style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>{cityStats.withPhone} of {cityStats.total}</span>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, color: 'var(--hf-fg-dim)' }}>
                          <span>Website listed</span>
                          <span style={{ color: 'var(--hf-fg)', fontWeight: 600 }}>{cityStats.withWebsite} of {cityStats.total}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--hf-fg-dim)', lineHeight: 1.6, margin: 0 }}>
                    Category and contact-detail counts come from how each practice is listed with us, not from a review or endorsement. A missing phone number or website usually means the practice hasn&apos;t claimed and completed its profile yet — confirm current contact details directly before reaching out.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Practitioners Grid */}
          <section style={{ padding: '48px 24px' }}>
            <div style={{ maxWidth: 1100, margin: '0 auto' }}>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 4 }}>All Practitioners in {city.name}</h2>
                <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)' }}>Browse {practitioners.length} hypnotherapist profiles</p>
              </div>

              {practitioners.length === 0 ? (
                <div className="glass-card" style={{ padding: '48px', textAlign: 'center' }}>
                  <p style={{ fontSize: 15, color: 'var(--hf-fg-dim)', marginBottom: 16 }}>No practitioners found in {city.name} yet.</p>
                  <Link href="/search" style={{ color: 'var(--hf-accent)', textDecoration: 'none', fontWeight: 500 }}>Search all locations →</Link>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                  {practitioners.map((practitioner) => (
                    <PractitionerCard key={practitioner.id} practitioner={practitioner} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Interactive Quizzes & Assessments */}
          <section style={{ padding: '0 24px 48px' }}>
            <div style={{ maxWidth: 860, margin: '0 auto' }}>
              <div className="glass-card" style={{ padding: '32px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(var(--hf-accent-rgb), 0.05) 0%, rgba(0,0,0,0) 100%)' }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--hf-fg)', marginBottom: 8 }}>Free Hypnotherapy Quizzes & Self-Assessments</h3>
                <p style={{ fontSize: 14, color: 'var(--hf-fg-dim)', marginBottom: 20 }}>Take quick self-reflection quizzes to organise what you may want to discuss with a practitioner or healthcare provider.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                  {[
                    { href: '/caregiver-burnout-quiz', title: 'Caregiver Burnout Quiz', desc: 'Measure your caregiver fatigue levels' },
                    { href: '/claustrophobia-test', title: 'Claustrophobia Test', desc: 'Assess your fear of enclosed spaces' },
                    { href: '/anxiety-quiz', title: 'Anxiety & Stress Quiz', desc: 'Evaluate daily stress and anxiety' },
                    { href: '/agoraphobia-test', title: 'Agoraphobia Test', desc: 'Evaluate fear of open or crowded places' }
                  ].map((quiz) => (
                    <Link key={quiz.href} href={quiz.href} prefetch={false} className="hf-card-hover" style={{ display: 'block', padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', textDecoration: 'none', textAlign: 'left' }}>
                      <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--hf-accent)', marginBottom: 4 }}>{quiz.title}</h4>
                      <p style={{ fontSize: 11, color: 'var(--hf-fg-dim)' }}>{quiz.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Related Specialties */}
          <section style={{ padding: '0 24px 72px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <div style={{ maxWidth: 900, margin: '0 auto', paddingTop: 48 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--hf-fg)', textAlign: 'center', marginBottom: 24 }}>Explore Hypnotherapy Specialties</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
                {[
                  { href: '/hypnotherapy-for-anxiety', title: 'Anxiety Hypnotherapy', desc: 'Manage stress and panic attacks' },
                  { href: '/weight-loss-hypnotherapy', title: 'Weight Loss Hypnotherapy', desc: 'Sustainable weight management' },
                  { href: '/quit-smoking-hypnotherapy', title: 'Quit Smoking Hypnotherapy', desc: 'Break free from nicotine' },
                ].map((link) => (
                  <Link key={link.href} href={link.href} prefetch={false} className="glass-card hf-card-hover" style={{ display: 'block', padding: '20px', textDecoration: 'none', textAlign: 'center' }}>
                    <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--hf-accent)', marginBottom: 6 }}>{link.title}</h3>
                    <p style={{ fontSize: 12, color: 'var(--hf-fg-dim)' }}>{link.desc}</p>
                  </Link>
                ))}
              </div>
              <div style={{ textAlign: 'center' }}>
                <Link href="/locations" style={{ fontSize: 14, color: 'var(--hf-accent)', textDecoration: 'none', fontWeight: 500 }}>View all locations →</Link>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
}
