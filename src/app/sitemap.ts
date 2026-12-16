import { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://bengala.ai",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: "https://bengala.ai/politica-de-privacidad",
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: "https://bengala.ai/terminos-y-condiciones",
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
