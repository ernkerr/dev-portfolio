import { MetadataRoute } from "next";
import { getAllBlogPosts } from "@/data/blogs";
import { CASE_STUDIES } from "@/data/caseStudies";
import { allProjects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://erinkerr.me";

  const blogPosts = getAllBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // The case studies on Work, plus Hearts on Fun.
  const caseStudies = CASE_STUDIES.map(({ slug }) => ({
    url: `${baseUrl}/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // Project pages (Git Racer, ASCII Cam, AutoClicker...) that aren't
  // already listed as case studies.
  const caseStudySlugs = new Set(CASE_STUDIES.map(({ slug }) => slug));
  const projects = allProjects
    .filter(({ slug }) => !caseStudySlugs.has(slug))
    .map(({ slug }) => ({
      url: `${baseUrl}/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  const staticPages = [
    { url: baseUrl, changeFrequency: "monthly" as const, priority: 1.0 },
    ...caseStudies,
    ...projects,
    {
      url: `${baseUrl}/projects`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/fun`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/fun/aquarium`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/about/ideation`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/agents`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/archive`,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/archive/2025`,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    },
  ];

  return [
    ...staticPages.map((page) => ({
      ...page,
      lastModified: new Date(),
    })),
    ...blogPosts,
  ];
}
