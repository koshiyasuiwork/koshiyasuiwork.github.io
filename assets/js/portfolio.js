/*
 * 作品データの編集場所
 * 画像は assets/images/street/ または assets/images/portrait/ に保存します。
 * date: YYYY-MM-DD
 * category: "STREET PHOTOGRAPHY" または "PORTRAIT"
 * map: Googleマップの検索URL（不要なら空文字）
 */
const works = [
  {
    title: "作品タイトルを入力",
    date: "2026-12-01",
    category: "STREET PHOTOGRAPHY",
    image: "assets/images/street/replace-with-your-photo.svg",
    alt: "写真の内容を説明する代替テキスト",
    location: "撮影場所を入力",
    map: "",
    description: "撮影時に意識した光、影、構図など、作品についての説明を入力します。"
  },
  {
    title: "ポートレート作品タイトル",
    date: "2026-12-02",
    category: "PORTRAIT",
    image: "assets/images/portrait/replace-with-your-photo.svg",
    alt: "人物撮影作品の説明",
    location: "撮影場所を入力",
    map: "",
    description: "人物の配置、光の方向、ポージングなど、撮影意図を入力します。"
  }
];

const portfolio = document.getElementById("portfolio");
const dialog = document.getElementById("photo-dialog");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderPortfolio() {
  if (!portfolio) return;
  const sorted = [...works].sort((a, b) => b.date.localeCompare(a.date));
  const groups = new Map();

  sorted.forEach(work => {
    const date = new Date(`${work.date}T00:00:00`);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, "0")}`;
    if (!groups.has(key)) groups.set(key, { year, month, works: [] });
    groups.get(key).works.push(work);
  });

  const years = new Map();
  groups.forEach((group, key) => {
    if (!years.has(group.year)) years.set(group.year, []);
    years.get(group.year).push({ ...group, key });
  });

  portfolio.innerHTML = [...years.entries()].map(([year, months]) => `
    <section class="year-group">
      <h2 class="year-heading">${year}</h2>
      ${months.map(group => `
        <section class="month-group">
          <h3 class="month-heading">${String(group.month).padStart(2, "0")}
            <span>${new Date(2000, group.month - 1, 1).toLocaleString("en", { month: "long" }).toUpperCase()}</span>
          </h3>
          <div class="photo-grid">
            ${group.works.map((work, index) => `
              <button class="photo-card" type="button" data-work-index="${works.indexOf(work)}">
                <img src="${escapeHTML(work.image)}" alt="${escapeHTML(work.alt || work.title)}" loading="lazy" decoding="async">
                <span class="photo-meta">
                  <span>${escapeHTML(work.title)}</span>
                  <time datetime="${escapeHTML(work.date)}">${escapeHTML(work.date.replaceAll("-", "."))}</time>
                </span>
              </button>
            `).join("")}
          </div>
        </section>
      `).join("")}
    </section>
  `).join("");

  portfolio.querySelectorAll(".photo-card").forEach(card => {
    card.addEventListener("click", () => openWork(Number(card.dataset.workIndex)));
  });
}

function openWork(index) {
  const work = works[index];
  if (!work || !dialog) return;
  document.getElementById("dialog-image").src = work.image;
  document.getElementById("dialog-image").alt = work.alt || work.title;
  document.getElementById("dialog-category").textContent = work.category;
  document.getElementById("dialog-title").textContent = work.title;
  document.getElementById("dialog-date").textContent = `${work.date} / ${work.location || "撮影場所未設定"}`;
  document.getElementById("dialog-description").textContent = work.description;
  const map = document.getElementById("dialog-map");
  map.href = work.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(work.location || "")}`;
  map.hidden = !work.map && !work.location;
  dialog.showModal();
}

if (dialog) {
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}
const yearNode = document.getElementById("year");
if (yearNode) yearNode.textContent = new Date().getFullYear();
renderPortfolio();
