
const fs = require("fs");

const username = "mhkhizil";
const token = process.env.GITHUB_TOKEN;

async function getRepositories() {
  let repos = [];
  let page = 1;

  while (true) {
    const response = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=100&page=${page}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.length) break;

    repos = repos.concat(data);
    page++;
  }

  return repos;
}

async function getLanguages(repo) {
  const response = await fetch(repo.languages_url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
    },
  });

  if (!response.ok) return {};

  return response.json();
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function generate() {
  const repos = await getRepositories();
  const languageTotals = {};

  for (const repo of repos) {
    if (repo.fork) continue;

    const languages = await getLanguages(repo);

    for (const [language, bytes] of Object.entries(languages)) {
      languageTotals[language] =
        (languageTotals[language] || 0) + bytes;
    }
  }

  const languages = Object.entries(languageTotals)
    .sort((a, b) => b[1] - a[1]);

  const totalBytes = languages.reduce(
    (total, [, bytes]) => total + bytes,
    0
  );

  // Skill Icons mappings
  const iconMap = {
    JavaScript: "js",
    TypeScript: "ts",
    Python: "py",
    PHP: "php",
    Java: "java",
    C: "c",
    "C++": "cpp",
    "C#": "cs",
    Go: "go",
    Rust: "rust",
    Ruby: "ruby",
    Kotlin: "kotlin",
    Swift: "swift",
    Dart: "dart",
    HTML: "html",
    CSS: "css",
    Shell: "bash",
    SQL: "mysql",
    Vue: "vue",
    Svelte: "svelte",
    Lua: "lua",
    Scala: "scala",
    Perl: "perl",
    R: "r",
    Elixir: "elixir",
    Haskell: "haskell",
    Solidity: "solidity",
    "Objective-C": "objectivec",
    PowerShell: "powershell",
    Dockerfile: "docker",
    Markdown: "md",
    Makefile: "linux",
  };

  const columns = 6;
  const cardWidth = 130;
  const cardHeight = 100;
  const gap = 14;
  const padding = 20;

  const rows = Math.ceil(languages.length / columns);

  const width = columns * cardWidth + (columns - 1) * gap + padding * 2;
  const height = rows * cardHeight + (rows - 1) * gap + padding * 2;

  const cards = languages.map(([language, bytes], index) => {
    const row = Math.floor(index / columns);
    const col = index % columns;

    const x = padding + col * (cardWidth + gap);
    const y = padding + row * (cardHeight + gap);

    const icon = iconMap[language];
    const percent = totalBytes
      ? ((bytes / totalBytes) * 100).toFixed(1)
      : "0.0";

    const iconX = x + cardWidth / 2 - 20;
    const iconY = y + 12;

    const iconSvg = icon
      ? `
        <image
          x="${iconX}"
          y="${iconY}"
          width="40"
          height="40"
          href="https://skillicons.dev/icons?i=${icon}"
          xlink:href="https://skillicons.dev/icons?i=${icon}"
        />
      `
      : `
        <rect
          x="${iconX}"
          y="${iconY}"
          width="40"
          height="40"
          rx="8"
          fill="#30363d"
        />
        <text
          x="${x + cardWidth / 2}"
          y="${iconY + 26}"
          font-size="16"
          font-weight="bold"
          fill="#ffffff"
          text-anchor="middle"
        >${escapeXml(language.slice(0, 2))}</text>
      `;

    return `
      <g>
        <rect
          x="${x}"
          y="${y}"
          width="${cardWidth}"
          height="${cardHeight}"
          rx="12"
          fill="#161b22"
          stroke="#30363d"
          stroke-width="1"
        />

        ${iconSvg}

        <text
          x="${x + cardWidth / 2}"
          y="${y + 65}"
          font-family="Arial, Helvetica, sans-serif"
          font-size="13"
          font-weight="bold"
          fill="#c9d1d9"
          text-anchor="middle"
        >${escapeXml(language)}</text>

        <text
          x="${x + cardWidth / 2}"
          y="${y + 83}"
          font-family="Arial, Helvetica, sans-serif"
          font-size="11"
          fill="#8b949e"
          text-anchor="middle"
        >${percent}%</text>
      </g>
    `;
  });

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg"
       xmlns:xlink="http://www.w3.org/1999/xlink"
       width="${width}"
       height="${height}"
       viewBox="0 0 ${width} ${height}">

    <rect
      width="${width}"
      height="${height}"
      rx="15"
      fill="#0d1117"
    />

    ${cards.join("")}

  </svg>
  `;

  fs.mkdirSync("./profile", { recursive: true });

  fs.writeFileSync("./profile/languages.svg", svg);

  console.log("Languages SVG generated successfully!");
  console.log(
    "Languages detected:",
    languages.map(([name]) => name).join(", ")
  );
}

generate().catch((error) => {
  console.error(error);
  process.exit(1);
});
