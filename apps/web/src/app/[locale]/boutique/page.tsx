import { getTranslations, setRequestLocale } from 'next-intl/server';
import { OnlineStoreTeaser } from '@/components/store/OnlineStoreTeaser';
import { StoreExperience } from '@/components/store/StoreExperience';
import { StoreHero } from '@/components/store/StoreHero';
import { StoreInstagram } from '@/components/store/StoreInstagram';
import { StoreLocator } from '@/components/store/StoreLocator';
import { STORE } from '@/lib/store';
import { getStoreInstagram } from '@/lib/store-instagram';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'store' });
  return { title: STORE.name, description: t('hero_text') };
}

/** Anchors the page's buttons scroll to */
const LOCATOR_ID = 'boutiques';
const FOLLOW_ID = 'suivre';

/**
 * Wydad Official Store. The two shops in Casablanca are what exists today and lead the page; the
 * online store is announced, never implied. Store details live in lib/store.ts. Each section is its
 * own component so a Shopify collection can later take the teaser's place without touching the rest.
 */
export default async function StorePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const instagram = await getStoreInstagram();

  return (
    <div>
      <StoreHero locatorId={LOCATOR_ID} />
      <StoreLocator id={LOCATOR_ID} />
      <StoreExperience locatorId={LOCATOR_ID} />
      <OnlineStoreTeaser followId={FOLLOW_ID} />
      <StoreInstagram id={FOLLOW_ID} feed={instagram} />
    </div>
  );
}
