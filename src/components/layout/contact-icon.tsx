const iconPaths = {
  location: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  phone: "m4 4 3-2 4 5-2 2c1 3 3 5 6 6l2-2 5 4-2 3c-1 2-4 2-6 1C8 19 5 16 3 10 2 7 2 5 4 4Z",
  email: "M3 5h18v14H3z M3 6l9 7 9-7",
  instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M17.5 6.5h.1",
};

export type ContactIconName = keyof typeof iconPaths;

export function ContactIcon({ name }: { name: ContactIconName }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none"
      stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>;
}
