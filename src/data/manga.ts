export interface ChapterItem {
  id: number;
  number: number;
  title?: string;
  pagesCount: number;
  pages?: string[];
}

export interface MangaItem {
  id: number;
  title: string;
  type: string;
  year: number;
  cover?: string;
  description: string;
  tags: string[];
  chapters: ChapterItem[];
  author: string;
  publishedCount: number;
}

const mangaTypes = [
  "Манга",
  "Манхва",
  "Маньхуа",
  "Западный комикс",
  "Рукомикс",
];

const authors = [
  "Куайканманхуа",
  "Студия Феникс",
  "Redice Studio",
  "D&C Webtoon",
  "Bilibili Comics",
];

const allTags = [
  "#Веб",
  "#В цвете",
  "#Культивация",
  "#Магия",
  "#Монстры",
  "#Экшен",
  "#Фэнтези",
  "#Система",
  "#Подземелья",
  "#Боги",
  "#Приключения",
  "#Драма",
  "#Мистика",
  "#Демоны",
  "#Перерождение",
  "#Киберпанк",
  "#Фантастика",
  "#Выживание",
  "#Криминал",
  "#Ангелы",
];

const descriptions = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt.",
  "Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.",
  "Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula. Donec lobortis risus a elit. Etiam tempor. Ut ullamcorper, ligula eu tempor congue.",
];

const coverGradients = [
  ["#1e3a8a", "#3b82f6"],
  ["#581c87", "#a855f7"],
  ["#881337", "#f43f5e"],
  ["#064e3b", "#10b981"],
  ["#7c2d12", "#f97316"],
  ["#1e293b", "#64748b"],
  ["#312e81", "#6366f1"],
];

const SVG_NS = "http://www." + "w3.org/2000/svg";

const createSvgCover = (id: number, title: string, type: string) => {
  const colors = coverGradients[id % coverGradients.length] ?? [
    "#1e3a8a",
    "#3b82f6",
  ];
  const svg = `
    <svg xmlns="${SVG_NS}" width="300" height="400" viewBox="0 0 300 400">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colors[0]}" />
          <stop offset="100%" stop-color="${colors[1]}" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill="url(#grad)" />
      <circle cx="240" cy="70" r="90" fill="rgba(255,255,255,0.08)" />
      <circle cx="40" cy="340" r="110" fill="rgba(0,0,0,0.15)" />
      <text x="24" y="46" fill="rgba(255,255,255,0.75)" font-family="sans-serif" font-size="16" font-weight="bold">${type.toUpperCase()}</text>
      <text x="24" y="355" fill="#ffffff" font-family="sans-serif" font-size="34" font-weight="bold">${title}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const mangaList: MangaItem[] = Array.from({ length: 20 }, (_, i) => {
  const id = i + 1;
  const count = 4 + ((id * 3) % 15);

  const chapters: ChapterItem[] = Array.from({ length: count }, (_, cIdx) => {
    const num = cIdx + 1;
    return {
      id: num,
      number: num,
      pagesCount: 6 + ((id + num) % 8),
    };
  });

  const tagsCount = 3 + (i % 3);
  const rawTags = Array.from({ length: tagsCount }, (_, tIdx) => {
    const tagIndex = (i * 3 + tIdx * 4) % allTags.length;
    return allTags[tagIndex] ?? "#Фэнтези";
  });
  const tags = Array.from(new Set(rawTags));

  const type = mangaTypes[i % mangaTypes.length] ?? "Манга";
  const title = `manga${id}`;
  const cover = createSvgCover(id, title, type);

  return {
    id,
    title,
    type,
    year: 2017 + (i % 10),
    cover,
    description:
      descriptions[i % descriptions.length] ?? "Описание отсутствует",
    tags,
    chapters,
    author: authors[i % authors.length] ?? "Неизвестный автор",
    publishedCount: 1 + (id % 12),
  };
});

export const createCategoryCover = (
  title: string,
  kind: "type" | "tag",
  index: number,
) => {
  const colors = coverGradients[index % coverGradients.length] ?? [
    "#1e3a8a",
    "#3b82f6",
  ];

  if (kind === "type") {
    const svg = `
      <svg xmlns="${SVG_NS}" width="300" height="400" viewBox="0 0 300 400">
        <defs>
          <linearGradient id="catGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${colors[0]}" />
            <stop offset="100%" stop-color="${colors[1]}" />
          </linearGradient>
        </defs>
        <rect width="300" height="400" fill="url(#catGrad)" />
        <rect x="18" y="18" width="264" height="364" rx="14" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
        <circle cx="150" cy="145" r="46" fill="rgba(255,255,255,0.14)" />
        <text x="150" y="158" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="36" font-weight="bold">📖</text>
        <text x="150" y="245" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-family="sans-serif" font-size="14" font-weight="bold" letter-spacing="2">ФОРМАТ</text>
        <text x="150" y="285" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="bold">${title}</text>
      </svg>
    `.trim();

    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  // Обложка для тегов (#Магия, #Экшен и т.д.)
  const cleanTitle = title.replace("#", "");
  const svg = `
    <svg xmlns="${SVG_NS}" width="300" height="400" viewBox="0 0 300 400">
      <rect width="300" height="400" fill="#18181b" />
      <rect x="0" y="0" width="300" height="10" fill="${colors[1]}" />
      <circle cx="250" cy="340" r="110" fill="${colors[0]}" opacity="0.35" />
      <text x="32" y="155" fill="${colors[1]}" font-family="sans-serif" font-size="110" font-weight="bold" opacity="0.45">#</text>
      <text x="28" y="295" fill="rgba(255,255,255,0.55)" font-family="sans-serif" font-size="14" font-weight="bold" letter-spacing="2">ТЕГ</text>
      <text x="28" y="335" fill="#ffffff" font-family="sans-serif" font-size="30" font-weight="bold">${cleanTitle}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
