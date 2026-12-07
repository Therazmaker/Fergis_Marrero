export type SectionId =
  | 'hero'
  | 'services'
  | 'founderNote'
  | 'methodBanner'
  | 'community'
  | 'testimony'
  | 'marquee'
  | 'values'
  | 'beforeAfter'
  | 'reviews';

export interface ThemeTokens {
  id: string;
  name: string;
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  announcementBg: string;
  announcementText: string;
  pillBg: string;
  pillText: string;
  accent: string;
  accentText: string;
  heroText: string;
  borderColor: string;
  headingFont: 'Instrument Serif' | 'Cormorant Garamond' | 'Playfair Display';
  bodyFont: 'Mona Sans' | 'system-ui';
}

export interface AnnouncementConfig {
  enabled: boolean;
  messages: string[];
}

export interface HeaderMenuItem {
  id: string;
  label: string;
  href: string;
}

export interface HeaderConfig {
  brandName: string;
  regionLabel: string;
  shopLabel: string;
  shopHeading: string;
  shopItems: HeaderMenuItem[];
  shopAllLabel: string;
  shopAllHref: string;
  featuredEyebrow: string;
  featuredTitle: string;
  featuredCta: string;
  featuredHref: string;
  featuredImage: string;
  highlightLinkLabel: string;
  highlightLinkHref: string;
  primaryActionLabel: string;
  primaryActionHref: string;
}

export interface WelcomeModalConfig {
  enabled: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  placeholder: string;
  ctaLabel: string;
  dismissLabel: string;
  consentText: string;
  image: string;
}

export interface HeroSlide {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  overlayOpacity: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  badge?: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
}

export interface ServicesConfig {
  title: string;
  subtitle: string;
  items: ServiceItem[];
}

export interface FounderNoteConfig {
  eyebrow: string;
  title: string;
  body: string;
  signatureText: string;
  image: string;
}

export interface MethodBannerConfig {
  eyebrow: string;
  title: string;
  badgeText: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  overlayOpacity: number;
}

export interface CommunityReelItem {
  id: string;
  handle: string;
  caption: string;
  image: string;
  videoUrl?: string;
  linkedServiceTitle: string;
  linkedServiceImage: string;
  linkedServiceHref: string;
}

export interface CommunityConfig {
  eyebrow: string;
  title: string;
  body: string;
  items: CommunityReelItem[];
}

export interface TestimonyConfig {
  title: string;
  body: string;
  signature: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  beforeImage: string;
  beforeLabel: string;
  afterImage: string;
  afterLabel: string;
}

export interface MarqueeConfig {
  text: string;
  speedSeconds: number;
}

export interface ValuePillar {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface ValuesConfig {
  eyebrow: string;
  items: ValuePillar[];
}

export interface BeforeAfterConfig {
  eyebrow: string;
  title: string;
  leftImage: string;
  leftCaption: string;
  rightImage: string;
  rightCaption: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  serviceName: string;
  quote: string;
  rating: number;
  handle: string;
  serviceThumb: string;
  servicePrice: string;
  serviceHref: string;
}

export interface ReviewsConfig {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  items: ReviewItem[];
}

export interface FooterLink {
  id: string;
  label: string;
  href: string;
}

export interface FooterConfig {
  backgroundImage: string;
  col1Title: string;
  col1Links: FooterLink[];
  col2Title: string;
  col2Links: FooterLink[];
  newsletterHeading: string;
  newsletterPlaceholder: string;
  newsletterButton: string;
  newsletterDisclaimer: string;
  instagramUrl: string;
  tiktokUrl: string;
  copyrightText: string;
}

export interface SiteConfig {
  version: number;
  updatedAt: string;
  theme: ThemeTokens;
  customPalettes?: ThemeTokens[];
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
  announcement: AnnouncementConfig;
  header: HeaderConfig;
  welcomeModal: WelcomeModalConfig;
  heroSlides: HeroSlide[];
  services: ServicesConfig;
  founderNote: FounderNoteConfig;
  methodBanner: MethodBannerConfig;
  community: CommunityConfig;
  testimony: TestimonyConfig;
  marquee: MarqueeConfig;
  values: ValuesConfig;
  beforeAfter: BeforeAfterConfig;
  reviews: ReviewsConfig;
  footer: FooterConfig;
}
