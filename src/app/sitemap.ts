import { MetadataRoute } from 'next';
import fs from 'fs';
import path from 'path';

// lastModified is only set where a real date exists. File mtimes and `new Date()`
// are both the build/checkout time on Vercel, which tells crawlers nothing.
function readBlogDates(): Record<string, string> {
  try {
    const entries = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/blogs/blogs.json'), 'utf8'));
    return Object.fromEntries(
      entries
        .filter((b: { slug?: string; date?: string }) => b.slug && b.date)
        .map((b: { slug: string; date: string; updated?: string }) => [b.slug, b.updated || b.date]),
    );
  } catch {
    return {};
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.aharshit123456.space';
  const blogDates = readBlogDates();
  const latestPost = Object.values(blogDates).sort().at(-1);
  const latest = latestPost ? { lastModified: new Date(latestPost) } : {};
  
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      ...latest,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${baseUrl}/links`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      ...latest,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/experience`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/research`,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/research/computational-neuroscience`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/research/protein-engineering`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/research/drug-discovery`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/research/cybersecurity`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/research/foundation-models`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/papers`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/datasets`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/models`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/now`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/case-studies`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/open-source`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/uses`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/reading`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/speaking`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/ai`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/systems`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/engineering`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  // Dynamically add blog routes
  const blogsDirectory = path.join(process.cwd(), 'public/blogs');
  let blogRoutes: MetadataRoute.Sitemap = [];
  
  try {
    if (fs.existsSync(blogsDirectory)) {
      const files = fs.readdirSync(blogsDirectory);
      blogRoutes = files
        .filter(file => file.endsWith('.md'))
        .map(file => {
          const slug = file.replace('.md', '');
          const date = blogDates[slug];
          return {
            url: `${baseUrl}/blog/${slug}`,
            ...(date ? { lastModified: new Date(date) } : {}),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
          };
        });
    }
  } catch (error) {
    console.error("Error generating blog sitemap entries:", error);
  }

  // Dynamically add experience routes
  const experiencesDirectory = path.join(process.cwd(), 'public/experiences');
  let experienceRoutes: MetadataRoute.Sitemap = [];
  
  try {
    if (fs.existsSync(experiencesDirectory)) {
      const files = fs.readdirSync(experiencesDirectory);
      experienceRoutes = files
        .filter(file => file.endsWith('.md'))
        .map(file => {
          const slug = file.replace('.md', '');
          return {
            url: `${baseUrl}/experience/${slug}`,
            changeFrequency: 'weekly' as const,
            priority: 0.7,
          };
        });
    }
  } catch (error) {
    console.error("Error generating experience sitemap entries:", error);
  }

  return [...staticRoutes, ...blogRoutes, ...experienceRoutes];
}
