(() => {
  const template = document.getElementById("page-template");
  document.getElementById("page-content").append(template.content.cloneNode(true));
  const prefix = "nsoroma_";
  const statusArea = document.getElementById("backup-status");
  const backupDate = document.getElementById("backup-date");
  const updateAudit = () => {
    const rows = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(prefix) || key === "nsoroma_backup_date") continue;
      try {
        const value = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(value) && value.length) rows.push({ key, count: value.length, date: value[value.length - 1]?.savedAt || "Stored locally" });
        else if (!Array.isArray(value)) rows.push({ key, count: 1, date: "Stored locally" });
      } catch {
        rows.push({ key, count: 1, date: "Stored locally" });
      }
    }
    document.getElementById("audit-count").textContent = `${rows.reduce((sum, row) => sum + row.count, 0)} local records`;
    const body = document.getElementById("audit-table-body");
    body.replaceChildren();
    if (!rows.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = '<td colspan="4" class="empty-state">No local entries yet. Form submissions will appear here.</td>';
      body.append(tr);
      return;
    }
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      const type = row.key.replace(prefix, "").replaceAll("_", " ");
      const typeCell = document.createElement("td");
      const typeLabel = document.createElement("strong");
      typeLabel.textContent = type;
      typeCell.append(typeLabel);
      const dateCell = document.createElement("td");
      dateCell.textContent = row.date;
      const countCell = document.createElement("td");
      countCell.textContent = String(row.count);
      const storageCell = document.createElement("td");
      const storageStatus = document.createElement("span");
      storageStatus.className = "status status-neutral";
      storageStatus.textContent = "This browser";
      storageCell.append(storageStatus);
      tr.append(typeCell, dateCell, countCell, storageCell);
      body.append(tr);
    });
  };
  const renderPinStatus = () => ["admin", "revenue", "production"].forEach((role) => {
    const configured = Boolean(localStorage.getItem(`${prefix}portal_pin_${role}`));
    document.getElementById(`pin-status-${role}`).innerHTML = `<span class="status ${configured ? "status-success" : "status-neutral"}">${configured ? "Configured" : "Not set"}</span>`;
  });
  const savedFacility = localStorage.getItem(`${prefix}facility_settings`);
  if (savedFacility) {
    try {
      const data = JSON.parse(savedFacility);
      Object.entries(data).forEach(([name, value]) => {
        const field = document.getElementById("facility-form").elements.namedItem(name);
        if (field && typeof value === "string") field.value = value;
      });
    } catch { window.nsoromaToast("Saved facility settings could not be read.", "error"); }
  }
  document.getElementById("facility-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      localStorage.setItem(`${prefix}facility_settings`, JSON.stringify(values));
      window.nsoromaToast("Facility details saved locally.", "success");
      updateAudit();
    } catch (error) { window.nsoromaToast(`Could not save facility details: ${error.message}`, "error"); }
  });
  document.querySelectorAll(".pin-form").forEach((form) => form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const role = form.dataset.pinRole;
    try {
      localStorage.setItem(`${prefix}portal_pin_${role}`, form.querySelector("input").value);
      form.reset();
      renderPinStatus();
      window.nsoromaToast(`${role} portal PIN updated on this device.`, "success");
    } catch (error) { window.nsoromaToast(`Could not update PIN: ${error.message}`, "error"); }
  }));
  document.getElementById("backup-download").addEventListener("click", () => {
    const data = {};
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key && key.startsWith(prefix)) data[key] = localStorage.getItem(key);
    }
    const blob = new Blob([JSON.stringify({ format: "nsoroma-aqualedger-backup", version: 1, createdAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = `nsoroma-aqualedger-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(anchor.href);
    const timestamp = new Date().toLocaleString();
    backupDate.textContent = timestamp;
    statusArea.textContent = "JSON backup downloaded. Keep it in a secure location.";
    window.nsoromaToast("JSON backup downloaded.", "success");
    try { localStorage.setItem(`${prefix}backup_date`, timestamp); }
    catch (error) { window.nsoromaToast(`Backup downloaded, but its date could not be saved: ${error.message}`, "error"); }
  });
  document.getElementById("backup-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (backup.format !== "nsoroma-aqualedger-backup" || backup.version !== 1 || !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) throw new Error("Unrecognized backup format.");
      const entries = Object.entries(backup.data);
      const allowedKeys = new Set(["nsoroma_facility_settings", "nsoroma_backup_date", "nsoroma_cash_z_submissions", "nsoroma_portal_pin_admin", "nsoroma_portal_pin_revenue", "nsoroma_portal_pin_production", "nsoroma_theme", "nsoroma_profit_allocation"]);
      if (!entries.length || entries.some(([key, value]) => {
        const knownKey = allowedKeys.has(key) || /^nsoroma_entries_(dashboard|inventory|production|sales|payroll|aper|settings|expenses|dispatch|tricycle|credit|bank|ledger|statement|hr)$/.test(key);
        return !knownKey || typeof value !== "string";
      })) throw new Error("Backup contains invalid records.");
      entries.forEach(([key, value]) => localStorage.setItem(key, value));
      statusArea.textContent = `Restored ${entries.length} local records from ${file.name}.`;
      window.nsoromaToast("Backup restored to this browser.", "success");
      renderPinStatus();
      updateAudit();
      const facility = localStorage.getItem(`${prefix}facility_settings`);
      if (facility) {
        const values = JSON.parse(facility);
        Object.entries(values).forEach(([name, value]) => { const field = document.getElementById("facility-form").elements.namedItem(name); if (field && typeof value === "string") field.value = value; });
      }
      backupDate.textContent = localStorage.getItem(`${prefix}backup_date`) || "Not recorded";
    } catch (error) {
      statusArea.textContent = `Restore failed: ${error.message}`;
      window.nsoromaToast(`Restore failed: ${error.message}`, "error");
    } finally { event.target.value = ""; }
  });
  backupDate.textContent = localStorage.getItem(`${prefix}backup_date`) || "Not recorded";
  renderPinStatus();
  updateAudit();
})();
