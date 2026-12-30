(() => {
  const template = document.getElementById("page-template");
  document.getElementById("page-content").append(template.content.cloneNode(true));
  const form = document.getElementById("sales-form");
  const qty = document.getElementById("sale-qty");
  const price = document.getElementById("unit-price");
  const paid = document.getElementById("paid-today");
  const total = document.getElementById("total-amount");
  const balance = document.getElementById("balance-due");
  const date = document.getElementById("sale-date");
  date.value = new Date().toISOString().slice(0, 10);
  date.defaultValue = date.value;
  ["drawer-date", "inflow-date"].forEach((id) => {
    const field = document.getElementById(id);
    field.value = date.value;
    field.defaultValue = date.value;
  });
  const calculate = () => {
    const gross = (Number(qty.value) || 0) * (Number(price.value) || 0);
    total.value = gross.toFixed(2);
    balance.value = (gross - (Number(paid.value) || 0)).toFixed(2);
  };
  [qty, price, paid].forEach((input) => input.addEventListener("input", calculate));
  form.addEventListener("local-reset", calculate);
  const drawerOpening = document.getElementById("drawer-opening");
  const drawerPhysical = document.getElementById("drawer-physical");
  const drawerExpected = document.getElementById("drawer-expected");
  const drawerVariance = document.getElementById("drawer-variance");
  const reconcileDrawer = () => {
    const expected = (Number(drawerOpening.value) || 0)
      + (Number(document.getElementById("drawer-cashin").value) || 0)
      - (Number(document.getElementById("drawer-expenses").value) || 0)
      - (Number(document.getElementById("drawer-bank").value) || 0);
    const variance = (Number(drawerPhysical.value) || 0) - expected;
    drawerExpected.value = expected.toFixed(2);
    drawerVariance.textContent = variance < 0
      ? `Cash shortage: -GH₵ ${Math.abs(variance).toFixed(2)}`
      : `Cash overage: GH₵ ${variance.toFixed(2)}`;
    drawerVariance.className = variance === 0 ? "cash-shortage text-green" : "cash-shortage text-red";
  };
  [drawerOpening, drawerPhysical].forEach((input) => input.addEventListener("input", reconcileDrawer));
  drawerOpening.closest("form").addEventListener("local-reset", reconcileDrawer);
  reconcileDrawer();
  document.getElementById("submit-cash-z").addEventListener("click", () => {
    try {
      const key = "nsoroma_cash_z_submissions";
      const submissions = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(submissions)) throw new Error("Cash Z record store is invalid.");
      submissions.push({
        date: new Date().toISOString().slice(0, 10),
        collected: document.querySelector(".cash-row.total strong").textContent,
        variance: document.querySelector(".cash-row .text-green").textContent,
        submittedAt: new Date().toISOString()
      });
      localStorage.setItem(key, JSON.stringify(submissions));
      window.nsoromaToast("Cash Z submitted for manager review.", "success");
    } catch (error) {
      window.nsoromaToast(`Cash Z submission failed: ${error.message}`, "error");
    }
  });
})();
