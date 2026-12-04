export type EvidenceGrade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface OfficialSource {
  label: string;
  url: string;
  source_type: EvidenceGrade;
  verified_date: string;
}

export interface BrandPackage {
  package_id: string;
  name: string;
  billing_cycle: 'monthly' | 'quarterly' | 'semiannual' | 'annual' | 'one_time';
  price_cny: number | null;
  traffic_gb: number | null;
  multiplier_note: string;
  device_limit: string;
  speed_limit: string;
  notes: string;
}

export interface TestRecordRef {
  record_id: string;
  test_date: string;
  region: string;
  isp: string;
  device: string;
  client: string;
  method: string;
  tool: string;
  result_summary: string;
  limitations: string;
  status: 'pending' | 'completed';
}

export interface BrandProfile {
  brand_id: string;
  brand_name: string;
  brand_slug: string;
  logo: string;
  website: string;
  promo_code?: string;
  ranking_reason?: string;
  description: string;
  positioning: string;
  packages: BrandPackage[];
  traffic: string;
  multiplier: string;
  routes: string[];
  protocols: string[];
  regions: string[];
  device_support: string[];
  AI_support: string;
  streaming_support: string;
  advantages: string[];
  limitations: string[];
  suitable_users: string[];
  unsuited_users: string[];
  official_sources: OfficialSource[];
  test_records: TestRecordRef[];
  last_verified: string;
  review_status: 'pending_import' | 'draft' | 'verified' | 'needs_update';
  commercial_status: 'pending_verification' | 'affiliate_partner' | 'independent_editorial' | 'sponsored';
  recommendation_priority: number;
}

export interface PriceHistoryEntry {
  brand_id: string;
  package_id: string;
  date: string;
  price_cny: number | null;
  traffic_gb: number | null;
  change_note: string;
}

export interface RouteEntry {
  id: string;
  slug: string;
  name: string;
  en_name: string;
  category: 'route';
  summary: string;
  definition: string;
  mechanism: string;
  related_terms: string[];
  pros: string[];
  limitations: string[];
  misconceptions: string[];
  use_cases: string[];
  verification_methods: string[];
  cost_tier: string;
  peak_stability: string;
  related_article_slug: string;
  faq: { q: string; a: string }[];
}

export interface IpTypeEntry {
  id: string;
  slug: string;
  name: string;
  en_name: string;
  category: 'ip';
  summary: string;
  definition: string;
  mechanism: string;
  related_terms: string[];
  pros: string[];
  limitations: string[];
  misconceptions: string[];
  use_cases: string[];
  verification_methods: string[];
  risk_profile: string;
  typical_asn_type: string;
  related_article_slug: string;
  faq: { q: string; a: string }[];
}

export interface ClientEntry {
  id: string;
  slug: string;
  name: string;
  aliases: string[];
  platforms: ('windows' | 'macos' | 'linux' | 'android' | 'ios')[];
  primary_platform: 'windows' | 'macos' | 'linux' | 'android' | 'ios' | 'cross-platform';
  entity_type: 'client' | 'core' | 'ecosystem';
  maintenance_status: 'active' | 'maintained' | 'archived' | 'commercial_active';
  maintenance_note: string;
  official_source: string;
  license: string;
  core: string;
  config_formats: string[];
  supported_protocols: string[];
  summary: string;
  features: string[];
  install_steps: string[];
  config_steps: string[];
  subscription_notes: string;
  troubleshooting: { issue: string; solution: string }[];
  alternatives: string[];
  airport_compatibility: string;
  related_article_slug: string;
}

export interface ProtocolEntry {
  id: string;
  slug: string;
  name: string;
  full_name: string;
  transport: string;
  encryption: string;
  entity_layer: 'protocol' | 'core_and_format';
  maintenance_status: 'active' | 'legacy' | 'emerging';
  summary: string;
  mechanism: string;
  pros: string[];
  limitations: string[];
  compatible_cores: string[];
  compatible_clients: string[];
  use_cases: string[];
  misconceptions: string[];
  faq: { q: string; a: string }[];
}

export interface KeywordEntry {
  id: string;
  keyword: string;
  intent: 'informational' | 'commercial' | 'navigational' | 'transactional';
  cluster: string;
  target_page: string;
  secondary_keywords: string[];
  content_type: 'pillar' | 'hub' | 'encyclopedia' | 'brand' | 'tool' | 'guide';
  priority: 'P0' | 'P1' | 'P2';
  serp_observation: string;
  bing_competitor_notes: string;
  google_competitor_notes: string;
  content_gap: string;
  research_date: string;
  page_status: 'published' | 'planned' | 'needs_data';
}
