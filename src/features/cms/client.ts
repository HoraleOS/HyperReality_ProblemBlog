import { CmsError } from '../../lib/errors';
import { logger } from '../../lib/logger';

export interface WpPage {
  id: number;
  title: string;
  content: string;
  slug: string;
}

export async function fetchPageBySlug(slug: string): Promise<WpPage> {
  logger.info(`CMS: Fetching page by slug: ${slug}`);
  try {
    if (slug === 'home') {
      return {
        id: 1,
        title: 'Home Page',
        content: '<p>Welcome to Headless WordPress content</p>',
        slug: 'home',
      };
    }
    throw new CmsError(`Page not found with slug: ${slug}`, 'CMS_PAGE_NOT_FOUND', 404);
  } catch (error) {
    logger.error(`CMS: Failed to fetch page: ${slug}`, error);
    throw error;
  }
}
