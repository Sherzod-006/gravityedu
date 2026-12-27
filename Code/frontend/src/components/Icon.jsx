const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  language: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.5 3.7 5.6 3.7 9s-1.2 6.5-3.7 9c-2.5-2.5-3.7-5.6-3.7-9s1.2-6.5 3.7-9z',
  close: 'M6 6l12 12M18 6L6 18',
  show: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  hide: 'M4 4l16 16M9.9 5.8A9 9 0 0112 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 01-2.7 3.4M6.3 7.2A16 16 0 002.5 12S6 18.5 12 18.5a9 9 0 004.3-1.1M9.9 9.9a3 3 0 004.2 4.2',
  edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5',
  forward: 'M5 12h14M13 6l6 6-6 6',
  expand: 'M6 9l6 6 6-6',
  sidebar: 'M4 5h16v14H4zM9 5v14',
  dashboard: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  staff: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  students: 'M12 5L2 10l10 5 10-5zM6 12.5V17c3 2.5 9 2.5 12 0v-4.5',
  people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 6.5M18 14a6.5 6.5 0 013.5 6',
  school: 'M4 20V6l8-3 8 3v14M2 20h20M9 20v-5h6v5M9 10h.01M15 10h.01',
  book: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  checklist: 'M6 5h12v16H6zM9 3h6v4H9zM9 14l2 2 4-4',
  document: 'M14 3H5v18h14V8zM14 3v5h5M9 13h6M9 17h4',
  award: 'M12 14a5 5 0 100-10 5 5 0 000 10zM8.5 13L7 21l5-2.5 5 2.5-1.5-8',
  progress: 'M4 4v16h16M8 15l4-4 3 3 5-6',
  invite: 'M10 12a4 4 0 100-8 4 4 0 000 8zM3 20a7 7 0 0114 0M19 8v6M16 11h6',
  finance: 'M3 6h18v12H3zM3 10h18M7 15h3',
  news: 'M4 5h13v14H6a2 2 0 01-2-2zM17 9h3v8a2 2 0 01-2 2M8 9h5M8 13h5',
  chat: 'M4 5h16v11H10l-5 4v-4H4z',
  reports: 'M5 20V10M12 20V4M19 20v-7',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  appeal: 'M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
  help: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17v.01',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20a7.5 7.5 0 0115 0',
  shield: 'M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6zM9 12l2 2 4-4',
  teacher: 'M3 4h18v12H3zM8 21l4-5 4 5M7 8h7M7 12h4',
  device: 'M3 5h18v11H3zM9 20h6M12 16v4',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z',
  add: 'M12 5v14M5 12h14',
  phone: 'M8 3h8v18H8zM11.5 18h1',
  pin: 'M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  key: 'M8 19a4 4 0 100-8 4 4 0 000 8zM11 12l8-8M16 7l3 3',
  palette: 'M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.8H18a3 3 0 003-3c0-5.5-4-10-9-10zM7.5 12v.01M10 8v.01M14.5 8v.01',
  copy: 'M9 9h11v11H9zM15 9V4H4v11h5',
  camera: 'M4 8h4l1.5-3h5L16 8h4v11H4zM12 10a3 3 0 100 6 3 3 0 000-6z',
  remove: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  success: 'M5 12.5l4.5 4.5L19 7.5',
  info: 'M12 11v6M12 7v.01M12 3a9 9 0 100 18 9 9 0 000-18z',
  warning: 'M12 9v5M12 17v.01M12 3.5L2.5 20h19z',
  error: 'M12 7v6M12 16.5v.01M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z',
  empty: 'M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5',
  history: 'M4 12a8 8 0 108-8 8 8 0 00-6.5 3.3M5 3v5h5M12 8v4l3 2',
  gate: 'M5 3v18M5 8h11M5 14h11M19 3v18M10 21h.01',
  table: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9',
  ascending: 'M12 19V5M6 11l6-6 6 6',
  descending: 'M12 5v14M6 13l6 6 6-6',
  sortable: 'M8 9l4-4 4 4M8 15l4 4 4-4',
}

/** Bezak belgisi: ma’no doim yonidagi matnda beriladi. */
export function Icon({ name, className }) {
  return (
    <svg
      className={className}
      width="1.25em"
      height="1.25em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
