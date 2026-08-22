// ---------- INITIAL / DEFAULT DATA ----------
const defaultSkills = [
  { name: "Linux Fundamentals", level: 50 },
  { name: "Networking Basics", level: 50 },
  { name: "VirtualBox / VM Setup", level: 60 }
];

const defaultAchievements = [
  { title: "Started 6-Month SOC Analyst Roadmap", date: "2026", desc: "Began structured self-study path toward becoming a SOC Analyst." }
];

const defaultProjects = [];

// ---------- STORAGE HELPERS ----------
function loadData(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}
function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

let skills = loadData("portfolio_skills", defaultSkills);
let achievements = loadData("portfolio_achievements", defaultAchievements);
let projects = loadData("portfolio_projects", defaultProjects);

// ---------- ADMIN AUTH ----------
// Password is stored as a SHA-256 hash, not plain text.
// Default password is: admin123
// To change it: open browser console on this page and run
//   crypto.subtle.digest("SHA-256", new TextEncoder().encode("yourNewPassword"))
//     .then(buf => console.log(Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,"0")).join("")))
// then paste the printed hash below.
const ADMIN_PASSWORD_HASH = "a29984b808ad850e8da9382e9f9e3b158ecd99926562575f15241a291922ec7c";

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

let isAdmin = sessionStorage.getItem("portfolio_admin") === "true";

function setAdminUI() {
  document.querySelectorAll(".admin-only").forEach(el => el.classList.toggle("hidden", !isAdmin));
  document.getElementById("adminBadge").classList.toggle("hidden", !isAdmin);
  document.getElementById("adminLoginBtn").classList.toggle("hidden", isAdmin);
  renderSkills();
  renderAchievements();
  renderProjects();
}

const loginModal = document.getElementById("loginModal");
const loginError = document.getElementById("loginError");

document.getElementById("adminLoginBtn").addEventListener("click", () => {
  loginModal.classList.remove("hidden");
  loginError.classList.add("hidden");
  document.getElementById("loginPassword").value = "";
});
document.getElementById("loginCancelBtn").addEventListener("click", () => {
  loginModal.classList.add("hidden");
});
document.getElementById("loginSubmitBtn").addEventListener("click", async () => {
  const entered = document.getElementById("loginPassword").value;
  const hash = await sha256(entered);
  if (hash === ADMIN_PASSWORD_HASH) {
    isAdmin = true;
    sessionStorage.setItem("portfolio_admin", "true");
    loginModal.classList.add("hidden");
    setAdminUI();
  } else {
    loginError.classList.remove("hidden");
  }
});
document.getElementById("logoutBtn").addEventListener("click", () => {
  isAdmin = false;
  sessionStorage.removeItem("portfolio_admin");
  setAdminUI();
});

// ---------- RENDER: SKILLS ----------
function renderSkills() {
  const grid = document.getElementById("skillsGrid");
  grid.innerHTML = "";
  if (skills.length === 0) {
    grid.innerHTML = '<p class="empty-note">No skills added yet. Add your first one above.</p>';
    return;
  }
  skills.forEach((skill, i) => {
    const card = document.createElement("div");
    card.className = "skill-card";
    card.innerHTML = `
      <div class="skill-name">
        <span>${escapeHtml(skill.name)}</span>
        ${isAdmin ? `<button class="delete-btn" data-type="skill" data-index="${i}">✕</button>` : ""}
      </div>
      <div class="skill-bar-bg"><div class="skill-bar-fill" style="width:${skill.level}%"></div></div>
    `;
    grid.appendChild(card);
  });
}

// ---------- RENDER: ACHIEVEMENTS ----------
function renderAchievements() {
  const list = document.getElementById("achievementsList");
  list.innerHTML = "";
  if (achievements.length === 0) {
    list.innerHTML = '<p class="empty-note">No achievements logged yet.</p>';
    return;
  }
  achievements.forEach((ach, i) => {
    const item = document.createElement("div");
    item.className = "timeline-item";
    item.innerHTML = `
      <div>
        <span class="ach-date">${escapeHtml(ach.date)}</span>
        <span class="ach-title">${escapeHtml(ach.title)}</span>
        <p class="ach-desc">${escapeHtml(ach.desc)}</p>
      </div>
      ${isAdmin ? `<button class="delete-btn" data-type="achievement" data-index="${i}">✕</button>` : ""}
    `;
    list.appendChild(item);
  });
}

// ---------- RENDER: PROJECTS ----------
function renderProjects() {
  const grid = document.getElementById("projectsGrid");
  grid.innerHTML = "";
  if (projects.length === 0) {
    grid.innerHTML = '<p class="empty-note">No projects added yet.</p>';
    return;
  }
  projects.forEach((proj, i) => {
    const card = document.createElement("div");
    card.className = "project-card";
    card.innerHTML = `
      <h3>${escapeHtml(proj.title)}</h3>
      <p>${escapeHtml(proj.desc)}</p>
      ${proj.link ? `<a href="${escapeHtml(proj.link)}" target="_blank">View Project →</a>` : ""}
      ${isAdmin ? `<div style="margin-top:10px;"><button class="delete-btn" data-type="project" data-index="${i}">✕ Remove</button></div>` : ""}
    `;
    grid.appendChild(card);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---------- ADD HANDLERS ----------
document.getElementById("addSkillBtn").addEventListener("click", () => {
  if (!isAdmin) return;
  const name = document.getElementById("skillName").value.trim();
  const level = document.getElementById("skillLevel").value;
  if (!name) return;
  skills.push({ name, level: Number(level) });
  saveData("portfolio_skills", skills);
  document.getElementById("skillName").value = "";
  renderSkills();
});

document.getElementById("addAchBtn").addEventListener("click", () => {
  if (!isAdmin) return;
  const title = document.getElementById("achTitle").value.trim();
  const date = document.getElementById("achDate").value.trim();
  const desc = document.getElementById("achDesc").value.trim();
  if (!title) return;
  achievements.unshift({ title, date: date || "—", desc });
  saveData("portfolio_achievements", achievements);
  document.getElementById("achTitle").value = "";
  document.getElementById("achDate").value = "";
  document.getElementById("achDesc").value = "";
  renderAchievements();
});

document.getElementById("addProjBtn").addEventListener("click", () => {
  if (!isAdmin) return;
  const title = document.getElementById("projTitle").value.trim();
  const desc = document.getElementById("projDesc").value.trim();
  const link = document.getElementById("projLink").value.trim();
  if (!title) return;
  projects.push({ title, desc, link });
  saveData("portfolio_projects", projects);
  document.getElementById("projTitle").value = "";
  document.getElementById("projDesc").value = "";
  document.getElementById("projLink").value = "";
  renderProjects();
});

// ---------- DELETE HANDLER (event delegation) ----------
document.body.addEventListener("click", (e) => {
  if (!isAdmin) return;
  if (!e.target.classList.contains("delete-btn")) return;
  const type = e.target.dataset.type;
  const index = Number(e.target.dataset.index);

  if (type === "skill") { skills.splice(index, 1); saveData("portfolio_skills", skills); renderSkills(); }
  if (type === "achievement") { achievements.splice(index, 1); saveData("portfolio_achievements", achievements); renderAchievements(); }
  if (type === "project") { projects.splice(index, 1); saveData("portfolio_projects", projects); renderProjects(); }
});

// ---------- RESET ALL DATA ----------
document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (!isAdmin) return;
  if (!confirm("This will clear all your added skills, achievements, and projects. Continue?")) return;
  localStorage.removeItem("portfolio_skills");
  localStorage.removeItem("portfolio_achievements");
  localStorage.removeItem("portfolio_projects");
  skills = [...defaultSkills];
  achievements = [...defaultAchievements];
  projects = [...defaultProjects];
  renderSkills();
  renderAchievements();
  renderProjects();
});

// ---------- THEME TOGGLE ----------
const themeToggle = document.getElementById("themeToggle");
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "light" ? "☀️" : "🌙";
  localStorage.setItem("portfolio_theme", theme);
}
themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  applyTheme(current);
});
applyTheme(localStorage.getItem("portfolio_theme") || "dark");

// ---------- TYPEWRITER EFFECT ----------
const roles = ["Aspiring SOC Analyst", "Cybersecurity Student", "Blue Team Enthusiast", "Future Pentester"];
let roleIndex = 0, charIndex = 0, deleting = false;
const twEl = document.getElementById("typewriter");

function typeLoop() {
  const current = roles[roleIndex];
  if (!deleting) {
    twEl.textContent = current.slice(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) { deleting = true; setTimeout(typeLoop, 1400); return; }
  } else {
    twEl.textContent = current.slice(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
  }
  setTimeout(typeLoop, deleting ? 40 : 80);
}
typeLoop();

// ---------- FOOTER YEAR ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- INITIAL RENDER ----------
setAdminUI();
