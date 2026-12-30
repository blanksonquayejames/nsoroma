(() => {
  const moduleViews = new Set(["expenses", "dispatch", "tricycle", "credit", "bank", "ledger", "statement", "hr"]);
  const requestedView = new URLSearchParams(window.location.search).get("view") || document.body.dataset.page;
  if (moduleViews.has(requestedView)) {
    window.addEventListener("error", (event) => {
      const target = document.getElementById("page-content");
      if (!target || target.childElementCount) return;
      const panel = document.createElement("section");
      panel.className = "card";
      const body = document.createElement("div");
      body.className = "card-body";
      const heading = document.createElement("h2");
      heading.textContent = `Could not load ${requestedView}`;
      const message = document.createElement("p");
      message.textContent = `${event.message || "Module script failed to initialize."} ${event.filename ? `(${event.filename}:${event.lineno})` : ""}`;
      body.append(heading, message);
      panel.append(body);
      target.replaceChildren(panel);
    });
  }
  const pages = [
    { id: "dashboard", label: "Executive Dashboard", href: "../dashboard/dashboard.html", icon: "grid", group: "Overview" },
    { id: "production", label: "Production Room", href: "../production/production.html", icon: "factory", group: "Production & FDA" },
    { id: "inventory", label: "Inventory & Stores", href: "../inventory/inventory.html", icon: "boxes", group: "Production & FDA" },
    { id: "sales", label: "Daily Sales & Cash Z", href: "../sales/sales.html", icon: "receipt", group: "Sales & Fleet" },
    { id: "expenses", label: "Daily Expenses", description: "Log operating expenses across Cash, MTN MoMo and Bank", href: "../modules/index.html?view=expenses", icon: "receipt", group: "Sales & Fleet" },
    { id: "dispatch", label: "Dispatch Waybills", description: "Issue water waybills, track delivery and manage balances", href: "../modules/index.html?view=dispatch", icon: "truck", group: "Sales & Fleet" },
    { id: "tricycle", label: "Tricycle Rounds", description: "Track daily trips, returns, collections and rider variance", href: "../modules/index.html?view=tricycle", icon: "route", group: "Sales & Fleet" },
    { id: "credit", label: "Credit & Receivables", description: "Track distributor balances, due dates and repayments", href: "../modules/index.html?view=credit", icon: "credit", group: "Sales & Fleet" },
    { id: "bank", label: "Bank Deposits & Withdrawals", description: "Track bank lodgements, withdrawals and running balances", href: "../modules/index.html?view=bank", icon: "bank", group: "Finance & Bank" },
    { id: "ledger", label: "Financial Ledger", description: "Cash drawer, mobile money, bank tracking and profit allocation", href: "../modules/index.html?view=ledger", icon: "chart", group: "Finance & Bank" },
    { id: "statement", label: "Financial Statement", description: "Profit & loss, balance sheet, cash flow and books of account", href: "../modules/index.html?view=statement", icon: "file", group: "Finance & Bank" },
    { id: "hr", label: "HR, Grades & Letters", description: "Employee bio-data, pay bands, statutory IDs and appointment letters", href: "../modules/index.html?view=hr", icon: "users", group: "People & System" },
    { id: "payroll", label: "HR Payroll & SSNIT", href: "../payroll/payroll.html", icon: "users", group: "People & System" },
    { id: "aper", label: "APER Evaluations", href: "../aper/aper.html", icon: "clipboard", group: "People & System" },
    { id: "settings", label: "Settings, Audit & Backup", href: "../settings/settings.html", icon: "settings", group: "People & System" }
  ];
  const icons = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    boxes: '<path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="m3 7 9 4v10l-9-4V7Z"/><path d="m21 7-9 4v10l9-4V7Z"/><path d="m7.5 5 9 4"/>',
    factory: '<path d="M3 21V9l6 3V9l6 3V5h6v16H3Z"/><path d="M17 8h1M17 12h1M8 16h1M13 16h1M18 16h1"/>',
    receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6a1.5 1.5 0 0 0-3-1 1.5 1.5 0 0 0-3 1ZM9 11h6M9 15h6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4L7.5 15a8 8 0 0 1 0-1.9L6.1 12l1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.9Z"/>',
    truck: '<path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/>',
    route: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h3a3 3 0 0 1 3 3v6a3 3 0 0 0 3 3M6 8v4a3 3 0 0 0 3 3h2"/>',
    credit: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    bank: '<path d="m3 9 9-6 9 6M4 10h16M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18M2 18h20"/>',
    chart: '<path d="M3 3v18h18M8 15l4-4 4 3 5-7"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6zM18 12h.01"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>'
  };
  const svg = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name] || ""}</svg>`;
  const pageId = new URLSearchParams(window.location.search).get("view") || document.body.dataset.page || "dashboard";
  const current = pages.find((page) => page.id === pageId) || pages[0];
  const shell = document.createElement("div");
  shell.innerHTML = `
    <aside class="app-sidebar" id="app-sidebar" aria-label="Primary navigation">
      <a class="brand" href="../dashboard/dashboard.html">
        <span class="brand-mark">${svg("factory")}</span>
        <span><span class="brand-name">NSOROMA</span><span class="brand-subtitle">AquaLedger Pro · v7.2</span></span>
      </a>
      <div class="nav-caption">Operations</div>
      <nav class="nav-links">${[...new Set(pages.map((page) => page.group))].map((group) => `<div class="nav-group"><div class="nav-caption">${group}</div>${pages.filter((page) => page.group === group).map((page) => `<a class="nav-link" href="${page.href}" ${page.id === pageId ? 'aria-current="page"' : ""}>${svg(page.icon)}<span>${page.label}</span>${page.id === "tricycle" ? '<span class="nav-badge">3</span>' : page.id === "credit" ? '<span class="nav-badge danger">4</span>' : ""}</a>`).join("")}</div>`).join("")}</nav>
      <div class="sidebar-bottom"><div class="facility"><span><span class="facility-title">Gilbert Jonathan Nyamekye</span><span class="facility-copy">Administrator · Nsoroma Works</span></span></div><a class="sign-out" href="../dashboard/dashboard.html">↪ Sign Out</a></div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <button class="icon-button mobile-only" id="menu-toggle" aria-label="Open navigation" aria-expanded="false">${svg("menu")}</button>
        <div class="topbar-heading"><div class="topbar-title">${current.label}</div><div class="topbar-subtitle">${current.description || document.body.dataset.description || "Nsoroma Works / Operations"}</div></div>
        <div class="topbar-controls">
        <button class="btn btn-secondary theme-toggle" type="button" id="theme-toggle" aria-pressed="false">☀ Day</button>
          <label class="sr-only" for="granularity">Period granularity</label><select class="period-select" id="granularity"><option>Monthly</option><option>Weekly</option><option>Daily</option></select>
          <label class="sr-only" for="period-month">Month</label><select class="period-select" id="period-month"><option>December</option><option>November</option><option>October</option><option>September</option><option>August</option><option>July</option><option>June</option><option>May</option><option>April</option><option>March</option><option>February</option><option>January</option></select>
          <label class="sr-only" for="period-year">Year</label><select class="period-select" id="period-year"><option>2026</option><option>2025</option><option>2024</option></select>
          <button class="btn btn-secondary" id="quick-jump" type="button">🔎 Quick Jump <kbd>Ctrl+K</kbd></button>
          <button class="btn btn-primary" type="button" data-print title="Print this page">${svg("print")}Print / CSV</button>
          <button class="btn btn-secondary" type="button" data-export title="Export the visible table as CSV">${svg("download")}CSV</button>
          <span class="offline-pill"><span></span>Offline Auto-Save</span>
          <span class="current-date" id="current-date"></span>
        </div>
      </header>
      <main class="content" id="main-content"><div class="page-heading"><div><h1 class="page-title">${current.label}</h1><p class="page-description">${current.description || document.body.dataset.description || "Operations overview and management"}</p></div><div class="page-actions">${document.body.dataset.action ? `<button class="btn btn-primary" type="button" data-action="${document.body.dataset.action}">${document.body.dataset.actionLabel || "New entry"}</button>` : ""}</div></div><div id="page-content"></div></main>
    </div>
    <dialog class="jump-dialog" id="jump-dialog" aria-labelledby="jump-title">
      <div class="jump-dialog-head"><label id="jump-title" for="jump-search">Quick Jump</label><button class="btn btn-secondary btn-small" id="jump-close" type="button">Close</button></div>
      <input id="jump-search" type="search" placeholder="Search pages and departments…" autocomplete="off">
      <nav class="jump-results" id="jump-results" aria-label="Pages">${pages.map((page) => `<a href="${page.href}" data-jump-result>${svg(page.icon)}<span>${page.label}</span><small>${page.group}</small></a>`).join("")}</nav>
    </dialog>
    <div class="toast-region" id="toast-region" role="status" aria-live="polite"></div>`;
  document.body.prepend(shell);
  document.body.classList.add("app-ready");
  const themeToggle = document.getElementById("theme-toggle");
  let savedTheme = "day";
  let themeLoadError;
  try { savedTheme = localStorage.getItem("nsoroma_theme") || "day"; }
  catch (error) { themeLoadError = error; }
  document.body.dataset.theme = savedTheme;
  themeToggle.setAttribute("aria-pressed", String(savedTheme === "night"));
  themeToggle.textContent = savedTheme === "night" ? "🌙 Night" : "☀ Day";
  themeToggle.addEventListener("click", () => {
    const theme = document.body.dataset.theme === "night" ? "day" : "night";
    document.body.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(theme === "night"));
    themeToggle.textContent = theme === "night" ? "🌙 Night" : "☀ Day";
    try { localStorage.setItem("nsoroma_theme", theme); }
    catch (error) { window.nsoromaToast(`Theme changed, but could not be saved: ${error.message}`, "error"); }
  });
  document.getElementById("current-date").textContent = new Date().toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });

  const sidebar = document.getElementById("app-sidebar");
  const menuToggle = document.getElementById("menu-toggle");
  let backdrop;
  const closeDrawer = () => {
    sidebar.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    backdrop?.remove();
    backdrop = null;
  };
  menuToggle.addEventListener("click", () => {
    const opening = !sidebar.classList.contains("is-open");
    sidebar.classList.toggle("is-open", opening);
    menuToggle.setAttribute("aria-expanded", String(opening));
    if (opening) {
      backdrop = document.createElement("div");
      backdrop.className = "drawer-backdrop";
      backdrop.addEventListener("click", closeDrawer);
      document.body.append(backdrop);
    } else closeDrawer();
  });
  sidebar.querySelectorAll(".nav-link").forEach((link) => link.addEventListener("click", closeDrawer));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeDrawer(); });
  document.querySelectorAll("[data-export]").forEach((button) => button.addEventListener("click", () => {
    const table = document.querySelector(".table-wrap table");
    if (!table) { toast("There is no table on this page to export.", "error"); return; }
    const rows = [...table.rows].map((row) => [...row.cells].map((cell) => `"${cell.innerText.replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob([rows], { type: "text/csv;charset=utf-8" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `${pageId}-export.csv`;
    anchor.click();
    URL.revokeObjectURL(anchor.href);
    window.nsoromaToast("CSV export downloaded.", "success");
  }));
  document.querySelectorAll("[data-print]").forEach((button) => button.addEventListener("click", () => window.print()));
  const quickJump = document.getElementById("quick-jump");
  const jumpDialog = document.getElementById("jump-dialog");
  const jumpSearch = document.getElementById("jump-search");
  const jumpResults = document.getElementById("jump-results");
  const openQuickJump = () => {
    jumpDialog.showModal();
    jumpSearch.value = "";
    jumpResults.querySelectorAll("[data-jump-result]").forEach((link) => { link.hidden = false; });
    jumpSearch.focus();
  };
  quickJump.addEventListener("click", openQuickJump);
  document.getElementById("jump-close").addEventListener("click", () => jumpDialog.close());
  jumpSearch.addEventListener("input", () => {
    const query = jumpSearch.value.trim().toLowerCase();
    jumpResults.querySelectorAll("[data-jump-result]").forEach((link) => {
      link.hidden = !link.textContent.toLowerCase().includes(query);
    });
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openQuickJump();
    }
  });
  document.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", () => {
    document.getElementById(button.dataset.action)?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById(button.dataset.action)?.querySelector("input, select, textarea")?.focus({ preventScroll: true });
  }));
  const toast = (message, type = "success") => {
    const node = document.createElement("div");
    node.className = `toast ${type}`;
    node.textContent = message;
    document.getElementById("toast-region").append(node);
    window.setTimeout(() => node.remove(), 3200);
  };
  window.nsoromaToast = toast;
  if (themeLoadError) toast(`Theme preference could not be loaded: ${themeLoadError.message}`, "error");
  document.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-local-form]")) return;
    event.preventDefault();
    const form = event.target;
    const required = [...form.querySelectorAll("[required]")];
    if (required.some((field) => !field.reportValidity())) return;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      form.querySelectorAll("input[id]:not([name]), select[id]:not([name]), textarea[id]:not([name])").forEach((field) => {
        values[field.id] = field.type === "checkbox" ? field.checked : field.value;
      });
      const storageKey = form.dataset.storageKey || `nsoroma_entries_${pageId}`;
      const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (!Array.isArray(existing)) throw new Error("Saved record store is invalid.");
      existing.push({ values, savedAt: new Date().toISOString() });
      localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch (error) {
      toast(`Could not save this entry: ${error.message}`, "error");
      return;
    }
    const submitButton = form.querySelector('[type="submit"]');
    const label = submitButton?.dataset.success || "Entry saved locally.";
    toast(label, "success");
    form.reset();
    form.dispatchEvent(new CustomEvent("local-reset"));
  });
  window.addEventListener("storage", () => toast("Saved dashboard data updated.", "success"));
  document.querySelectorAll("[data-year-now]").forEach((node) => { node.textContent = String(new Date().getFullYear()); });
})();
