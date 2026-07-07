import type { MetadataRoute } from 'next';
import { buildSitemapEntries } from '@/lib/sitemap.mjs';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries();
}
