
/*
 * 作品データは assets/data/works.csv で管理します。
 * 画像は assets/images/street/ または assets/images/portrait/ に保存します。
 */

let works = [];

const portfolio = document.getElementById("portfolio");
const dialog = document.getElementById("photo-dialog");

// CSVの値をHTMLに安全に表示する
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ダブルクォーテーションやカンマを考慮してCSVを解析する
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") i++;
      row.push(field);
      if (row.some(value => value.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  row.push(field);
  if (row.some(value => value.trim() !== "")) {
    rows.push(row);
  }

  if (rows.length < 2) {
    throw new Error("CSVに作品データがありません。");
  }

  const headers = rows[0].map(value => value.trim());
  const required = [
    "filename",
    "title",
    "date",
    "location",
    "category",
    "description",
    "map_url"
  ];

  if (!required.every(header => headers.includes(header))) {
    throw new Error("CSVのヘッダーが正しくありません。");
  }

  return rows.slice(1).map(row => {
    const data = {};
    headers.forEach((header, index) => {
      data[header] = (row[index] || "").trim();
    });
    return data;
  });
}

// CSVを読み込んで作品データに変換する
async function loadWorks() {
  const response = await fetch("assets/data/works.csv");

  if (!response.ok) {
    throw new Error("works.csvを読み込めませんでした。");
  }

  const csvText = await response.text();
  const records = parseCSV(csvText);

  works = records.map(record => {
    const category = record.category.toLowerCase();

    const isPortrait = category === "portrait";
    const isStreet = category === "street";

    if (!isPortrait && !isStreet) {
      throw new Error(
        `カテゴリーが正しくありません: ${record.category}`
      );
    }

    return {
      title: record.title,
      date: record.date,
      category: isPortrait ? "PORTRAIT" : "STREET PHOTOGRAPHY",
      image: `assets/images/${isPortrait ? "portrait" : "street"}/${record.filename}`,
      alt: record.title,
      location: record.location,
      map: record.map_url,
      description: record.description
    };
  });

  renderPortfolio();
}

// 作品を日付順に表示する
function renderPortfolio() {
  if (!portfolio) return;

  const sorted = [...works].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const groups = new Map();

  sorted.forEach(work => {
    const date = new Date(`${work.date}T00:00:00`);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, "0")}`;

    if (!groups.has(key)) {
      groups.set(key, { year, month, works: [] });
    }

    groups.get(key).works.push(work);
  });

  const years = new Map();

  groups.forEach((group, key) => {
    if (!years.has(group.year)) {
      years.set(group.year, []);
    }

    years.get(group.year).push({ ...group, key });
  });

  portfolio.innerHTML = [...years.entries()].map(([year, months]) => `
    <section class="year-group">
      <h2 class="year-heading">${year}</h2>

      ${months.map(group => `
        <section class="month-group">
          <h3 class="month-heading">
            ${String(group.month).padStart(2, "0")}
            <span>
              ${new Date(2000, group.month - 1, 1)
                .toLocaleString("en", { month: "long" })
                .toUpperCase()}
            </span>
          </h3>

          <div class="photo-grid">
            ${group.works.map(work => `
              <button
                class="photo-card"
                type="button"
                data-work-index="${works.indexOf(work)}"
              >
                <img
                  src="${escapeHTML(work.image)}"
                  alt="${escapeHTML(work.alt)}"
                  loading="lazy"
                  decoding="async"
                >

                <span class="photo-meta">
                  <span>${escapeHTML(work.title)}</span>
                  <time datetime="${escapeHTML(work.date)}">
                    ${escapeHTML(work.date.replaceAll("-", "."))}
                  </time>
                </span>
              </button>
            `).join("")}
          </div>
        </section>
      `).join("")}
    </section>
  `).join("");

  portfolio.querySelectorAll(".photo-card").forEach(card => {
    card.addEventListener("click", () => {
      openWork(Number(card.dataset.workIndex));
    });
  });
}

// 写真をクリックしたときの詳細表示
function openWork(index) {
  const work = works[index];

  if (!work || !dialog) return;

  document.getElementById("dialog-image").src = work.image;
  document.getElementById("dialog-image").alt = work.alt;
  document.getElementById("dialog-category").textContent = work.category;
  document.getElementById("dialog-title").textContent = work.title;

  document.getElementById("dialog-date").textContent =
    `${work.date} / ${work.location || "撮影場所未設定"}`;

  document.getElementById("dialog-description").textContent =
    work.description;

  const map = document.getElementById("dialog-map");

  map.href = work.map ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(work.location || "")}`;

  map.hidden = !work.map && !work.location;

  dialog.showModal();
}

// ダイアログの操作
if (dialog) {
  dialog.querySelector(".dialog-close").addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}

// フッターの年表示
const yearNode = document.getElementById("year");

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

// CSV読み込み開始
loadWorks().catch(error => {
  console.error(error);

  if (portfolio) {
    portfolio.innerHTML =
      "<p>作品データを読み込めませんでした。CSVと画像の配置を確認してください。</p>";
  }
});
