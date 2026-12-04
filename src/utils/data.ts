import fs from 'node:fs';
import path from 'node:path';
import type {
  BrandProfile,
  PriceHistoryEntry,
  RouteEntry,
  IpTypeEntry,
  ClientEntry,
  ProtocolEntry,
  KeywordEntry,
} from '@/schemas/types';

import priceHistoryRaw from '@data/price-history/history.json';
import routesRaw from '@data/routes/routes.json';
import ipTypesRaw from '@data/routes/ip-types.json';
import clientsRaw from '@data/clients/clients.json';
import protocolsRaw from '@data/protocols/protocols.json';
import serpStudiesRaw from '@data/research/serp-studies.json';
import methodologyRaw from '@data/test-records/methodology.json';

/**
 * Dynamically loads ALL brand JSON files inside data/brands/.
 * Supports both arrays (e.g. brands.json) and single-brand JSON files (e.g. brand-xxx.json).
 * Adding a 7th, 8th, ... Nth brand never requires modifying any component code.
 */
export function getAllBrands(): BrandProfile[] {
  const brandsDir = path.resolve(process.cwd(), 'data/brands');
  if (!fs.existsSync(brandsDir)) return [];

  const files = fs
    .readdirSync(brandsDir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const seen = new Set<string>();
  const brands: BrandProfile[] = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(brandsDir, file), 'utf-8');
    const parsed = JSON.parse(raw);
    const list: BrandProfile[] = Array.isArray(parsed) ? parsed : [parsed];
    for (const item of list) {
      if (item && item.brand_id && !seen.has(item.brand_id)) {
        seen.add(item.brand_id);
        brands.push(item);
      }
    }
  }

  return brands.sort((a, b) => a.recommendation_priority - b.recommendation_priority);
}

export function getBrandBySlug(slug: string): BrandProfile | undefined {
  return getAllBrands().find((b) => b.brand_slug === slug);
}

export function getPriceHistory(): PriceHistoryEntry[] {
  return priceHistoryRaw as PriceHistoryEntry[];
}

export function getAllRoutes(): RouteEntry[] {
  return routesRaw as RouteEntry[];
}

export function getRouteBySlug(slug: string): RouteEntry | undefined {
  return getAllRoutes().find((r) => r.slug === slug);
}

export function getAllIpTypes(): IpTypeEntry[] {
  return ipTypesRaw as IpTypeEntry[];
}

export function getIpTypeBySlug(slug: string): IpTypeEntry | undefined {
  return getAllIpTypes().find((ip) => ip.slug === slug);
}

export function getAllClients(): ClientEntry[] {
  return clientsRaw as ClientEntry[];
}

export function getClientBySlug(slug: string): ClientEntry | undefined {
  return getAllClients().find((c) => c.slug === slug);
}

export function getClientsByPlatform(
  platform: 'windows' | 'macos' | 'linux' | 'android' | 'ios'
): ClientEntry[] {
  return getAllClients().filter((c) => c.platforms.includes(platform));
}

export function getAllProtocols(): ProtocolEntry[] {
  return protocolsRaw as ProtocolEntry[];
}

export function getProtocolBySlug(slug: string): ProtocolEntry | undefined {
  return getAllProtocols().find((p) => p.slug === slug);
}

export function getAllKeywords(): KeywordEntry[] {
  const kwPath = path.resolve(process.cwd(), 'data/keywords/keywords.json');
  if (!fs.existsSync(kwPath)) return [];
  const raw = fs.readFileSync(kwPath, 'utf-8');
  return JSON.parse(raw) as KeywordEntry[];
}

export function getSerpStudies() {
  return serpStudiesRaw;
}

export function getMethodology() {
  return methodologyRaw;
}

export function countChineseChars(text: string): number {
  const stripped = text
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_|~-]/g, '');
  const matches = stripped.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}
