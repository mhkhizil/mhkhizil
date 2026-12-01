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

    if (data.length === 0) break;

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

async function generate() {
  const repos = await getRepositories();

  const languageTotals = {};

  for (const repo of repos) {
    if (repo.fork) continue;

    const languages = await getLanguages(repo);

    for (const [language, bytes] of Object.entries(languages)) {
      languageTotals[language] = (languageTotals[language] || 0) + bytes;
    }
  }

  const languages = Object.entries(languageTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([language]) => language);

  const iconMap = {
    JavaScript: "javascript",
    TypeScript: "typescript",
    Python: "python",
    PHP: "php",
    Java: "java",
    C: "c",
    "C++": "cplusplus",
    "C#": "csharp",
    Go: "go",
    Rust: "rust",
    Ruby: "ruby",
    Kotlin: "kotlin",
    Swift: "swift",
    Dart: "dart",
    HTML: "html5",
    CSS: "css3",
    Shell: "bash",
    SQL: "mysql",
    Vue: "vuejs",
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
  };

  const cards = languages.map((language) => {
    const icon = iconMap[language] || language.toLowerCase();

    return `
      <div class="language">
        <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${icon}/${icon}-original.svg"
             width="40" height="40"
             alt="${language}"
             onerror="this.style.display='none'"/>
        <span>${language}</span>
      </div>
    `;
  });

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="900" height="${Math.max(
    150,
    Math.ceil(languages.length / 6) * 100 + 60
  )}" viewBox="0 0 900 ${Math.max(
    150,
    Math.ceil(languages.length / 6) * 100 + 60
  )}">
    <foreignObject width="900" height="100%" x="0" y="0">
      <div xmlns="http://www.w3.org/1999/xhtml">
        <style>
          body {
            margin: 0;
            font-family: Arial, sans-serif;
          }

          .container {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 18px;
            padding: 20px;
          }

          .language {
            width: 120px;
            height: 85px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8px;
            border: 1px solid #30363d;
            border-radius: 12px;
            background: #161b22;
            color: #c9d1d9;
            font-size: 14px;
          }

          img {
            object-fit: contain;
          }
        </style>

        <div class="container">
          ${cards.join("")}
        </div>
      </div>
    </foreignObject>
  </svg>`;

  fs.mkdirSync("./profile", { recursive: true });
  fs.writeFileSync("./profile/languages.svg", svg);

  console.log("Languages SVG generated successfully!");
}

generate().catch((error) => {
  console.error(error);
  process.exit(1);
});
