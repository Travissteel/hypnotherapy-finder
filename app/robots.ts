import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const privatePaths = [
    '/api/',
    '/admin/',
    '/dashboard/',
    '/login',
    '/claim-listing',
    '/profile/',
    '/auth/',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: privatePaths,
      },
      // Search crawlers stay on the * rule above (Googlebot, Bingbot, and
      // AhrefsBot, which this site uses for audits). The bots below recrawl
      // the whole directory and ignore whether a page changed. Each cold edge
      // miss of a practitioner or city page is billed as ISR reads.
      {
        userAgent: [
          'Bytespider',
          'PetalBot',
          'MJ12bot',
          'DotBot',
          'BLEXBot',
          'DataForSeoBot',
          'SemrushBot',
          'SemrushBot-SWA',
          'SemrushBot-BA',
          'GPTBot',
          'ChatGPT-User',
          'Google-Extended',
          'CCBot',
          'ClaudeBot',
          'anthropic-ai',
          'Amazonbot',
          'meta-externalagent',
          'ImagesiftBot',
          'Diffbot',
          'TikTokSpider',
        ],
        disallow: '/',
      },
    ],
    sitemap: 'https://hypnotherapy-finder.com/sitemap-index.xml',
    host: 'https://hypnotherapy-finder.com',
  };
}
