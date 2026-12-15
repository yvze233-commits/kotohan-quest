import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/me"],
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "Baiduspider",
          "Bytespider",
          "Sogou web spider",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
          "Applebot",
        ],
        allow: ["/", "/llms.txt", "/llms-full.txt", "/sitemap.xml"],
      },
    ],
    sitemap: "https://japan.wind7.cn/sitemap.xml",
    host: "https://japan.wind7.cn",
  };
}
