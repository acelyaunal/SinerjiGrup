module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run start -- --hostname 127.0.0.1 --port 3225",
      startServerReadyPattern: "Ready in",
      url: ["http://127.0.0.1:3225/", "http://127.0.0.1:3225/gayrimenkul", "http://127.0.0.1:3225/iletisim"],
      numberOfRuns: 3,
      settings: { chromeFlags: "--headless --no-sandbox" },
    },
    assert: {
      assertions: {
        "categories:performance": ["warn", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["warn", { minScore: 1 }],
        "categories:seo": ["warn", { minScore: 1 }],
        "largest-contentful-paint": ["warn", { maxNumericValue: 1800 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        "total-blocking-time": ["warn", { maxNumericValue: 150 }],
        "resource-summary:script:size": ["error", { maxNumericValue: 184320 }],
      },
    },
  },
};
