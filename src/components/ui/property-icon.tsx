const paths = {
  team: "M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 20v-2a6 6 0 0 1 12 0v2Zm0-7a4 4 0 0 0-4 4v1h2m14-5a4 4 0 0 1 4 4v1h-2M6 6a2.5 2.5 0 0 0 0 5m12-5a2.5 2.5 0 0 1 0 5",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
  filter: "M3 5h7m4 0h7M3 12h12m4 0h2M3 19h3m4 0h11M10 3v4m5 3v4M6 17v4",
  key: "M21 8a5 5 0 0 1-7 5l-7 7H3v-4l7-7a5 5 0 1 1 11-1Zm-5-1h.01",
  pin: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  coins: "M13 7c0 2-11 2-11 0s11-2 11 0Zm0 0v10c0 3-11 3-11 0V7m0 5c0 2 11 2 11 0m0-7c0-3 9-3 9 0s-9 3-9 0Zm9 0v10c0 2-6 3-9 1m0-6c0 2 9 2 9 0",
  trend: "M3 20v-5h4v5zm7 0v-8h4v8zm7 0V9h4v11zM3 11l6-6 4 3 7-6m-5 0h5v5",
  calendar: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h1M7 17h1m4 0h1",
  chat: "M21 11a9 8 0 0 1-12 8l-5 2 1-5a9 8 0 1 1 16-5Zm-13 0h1m3 0h1m3 0h1",
  layers: "m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5",
  book: "M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15",
  mail: "M3 5h18v14H3zm0 1 9 7 9-7",
  home: "m3 11 9-8 9 8v10H3zM9 21v-6h6v6",
  building: "M4 21V3h11v18M15 9h5v12M2 21h20M7 7h1m3 0h1M7 11h1m3 0h1M7 15h1m3 0h1",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6",
  heart: "M12 21 4 13a5 5 0 0 1 8-6 5 5 0 0 1 8 6Z",
  scale: "M12 3v18M6 21h12M3 7h18M6 7l-4 8h8ZM18 7l-4 8h8Z",
  photo: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9h1",
  land: "M2 20h20M4 17l4-9 4 5 4-8 4 12M4 7h1",
};

export function PropertyIcon({ name }: { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}
