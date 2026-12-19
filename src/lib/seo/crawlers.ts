export function crawlerRules(indexable: boolean, aiSearch: boolean) {
  if (!indexable) return [{ userAgent: "*", disallow: "/" }];
  return [
    { userAgent: "*", allow: "/" },
    { userAgent: ["OAI-SearchBot", "PerplexityBot"], ...(aiSearch ? { allow: "/" } : { disallow: "/" }) },
    { userAgent: ["GPTBot", "Google-Extended"], disallow: "/" },
  ];
}
