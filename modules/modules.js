(() => {
  const view = new URLSearchParams(window.location.search).get("view") || document.body.dataset.page;
  const content = document.getElementById("page-content");
  const today = new Date().toISOString().slice(0, 10);
  const money = (amount) => `₵${Number(amount).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const card = (title, subtitle, body, actions = "") => `
    <section class="card module-card">
      <header class="card-header"><div><div class="card-title">${title}</div>${subtitle ? `<div class="card-subtitle">${subtitle}</div>` : ""}</div>${actions}</header>
      <div class="card-body">${body}</div>
    </section>`;
  const table = (headers, rows, id = "", bodyId = "") => `
    <div class="table-wrap"><table ${id ? `id="${id}"` : ""}>
      <thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>
      <tbody ${bodyId ? `id="${bodyId}"` : ""}>${rows}</tbody>
    </table></div>`;
  const kpis = (items) => `<section class="grid kpi-grid module-kpis">${items.map(([label, value, note, tone = ""]) => `
    <article class="card kpi-card"><div class="kpi-label">${label}</div><div class="kpi-value ${tone}">${value}</div><div class="kpi-meta">${note}</div></article>`).join("")}</section>`;
  const field = (label, name, control, required = true) => `
    <div class="field"><label for="${name}">${label}</label>${control}${required ? "" : '<span class="field-help">Optional</span>'}</div>`;
  const input = (name, label, type = "text", attrs = "", required = true) => field(label, name, `<input id="${name}" name="${name}" type="${type}" ${attrs} ${required ? "required" : ""}>`, required);
  const select = (name, label, options, required = true) => field(label, name, `
    <select id="${name}" name="${name}" ${required ? "required" : ""}><option value="">Select ${label.toLowerCase()}</option>${options.map((option) => `<option>${option}</option>`).join("")}</select>`, required);
  const localForm = (key, submitLabel, fields, extra = "") => `
    <form class="module-form" data-module-form="${key}">
      <div class="form-grid">${fields}</div>${extra}
      <div class="form-actions"><button class="btn btn-primary" type="submit">${submitLabel}</button></div>
    </form>`;
  const status = (label, kind = "success") => `<span class="status status-${kind}">${label}</span>`;
  const historyCard = (name) => card("Recently saved on this device", "New entries are saved locally and included in JSON backups.", `
    ${table(["Saved", "Record", "Details"], '<tr><td colspan="3" class="empty-state">No new records saved in this module yet.</td></tr>', "module-history")}
  `);
  const shells = {
    expenses: () => `${kpis([["Today's expenses", money(2610), "4 entries today", "text-red"], ["Cash outflow", money(560), "Paid from cash drawer", "text-green"], ["MTN MoMo outflow", money(450), "Paid via MoMo", "text-amber"], ["Bank outflow", money(1600), "Period total", ""]])}
      <div class="grid module-two-col">
        ${card("Record Daily Expense", "Log daily operating expenses across Cash, MTN MoMo and Bank.", localForm("expenses", "Record Daily Expense", `
          ${input("expense-date", "Date", "date", `value="${today}"`)}
          ${select("expense-channel", "Payment Channel", ["Cash", "MTN MoMo", "Bank"])}
          ${select("expense-category", "Expense Category", ["Poly Film (Rolls)", "Fuel / Fleet", "Utilities (ECG)", "Staff Welfare", "Repairs & Maintenance", "Other"])}
          ${input("expense-amount", "Amount (GHS ₵)", "number", 'min="0.01" step="0.01" placeholder="e.g. 250.00"')}
          ${input("expense-description", "Paid To / Expense Description", "text", 'placeholder="e.g. Diesel for Tricycle 1, ECG prepaid credit, sachet bags..."')}
        `, '<p class="form-note">Enter the actual payment channel so cash drawer, mobile money and bank totals stay distinct.</p>'))}
        ${card("Daily Expenses Register", "Filter records by text, date or channel.", `
          <div class="filter-row"><input type="search" data-filter="expense-register" placeholder="Search description or category"><input type="date" data-date-filter="expense-register" aria-label="Filter by date"><button class="btn btn-secondary btn-small" data-clear-filter="expense-register" type="button">All Period</button></div>
          ${table(["Date", "Channel", "Category", "Description / Paid To", "Amount (GHS)", "Action"], `
            <tr><td>2026-12-29</td><td>${status("Bank", "neutral")}</td><td>Poly Film (Rolls)</td><td>Nsoroma branded sachet film rolls (4 rolls)</td><td class="text-right text-red">-${money(1600)}</td><td>Delete</td></tr>
            <tr><td>2026-12-29</td><td>${status("Cash", "success")}</td><td>Fuel / Fleet</td><td>Tricycle fuel and delivery</td><td class="text-right text-red">-${money(560)}</td><td><button class="text-action" type="button">Delete</button></td></tr>
          `, "expense-register")}
        `)}
      </div>${historyCard("expenses")}`,
    dispatch: () => `${kpis([["Waybills issued", "3", "Filtered period"], ["Bags dispatched", "830", "2 damaged / returned"], ["Total billed", money(8400), "All issued waybills"], ["Outstanding balance", money(4600), "1 overdue account", "text-red"]])}
      ${card("Issue Water Dispatch Waybill", "Issue Cash, MTN MoMo, Bank or Credit waybills with printable records.", localForm("dispatch", "Save & Issue Waybill", `
        ${input("waybill-date", "Date", "date", `value="${today}"`)}
        ${input("waybill-route", "Route", "text", 'placeholder="e.g. Prestea Town"')}
        ${input("waybill-customer", "Customer / Distributor", "text", 'placeholder="Customer name"')}
        ${input("waybill-driver", "Driver / Tricycle", "text", 'placeholder="Driver and vehicle"')}
        ${input("waybill-bags", "Bags", "number", 'min="1" step="1" placeholder="0"')}
        ${input("waybill-price", "Unit price (GHS ₵)", "number", 'min="0" step="0.01" value="8"')}
        ${input("waybill-total", "Total amount (GHS ₵)", "number", 'readonly value="0.00"')}
        ${input("waybill-paid", "Amount paid (GHS ₵)", "number", 'min="0" step="0.01" value="0"')}
        ${select("waybill-channel", "Payment / Credit", ["Cash", "MTN MoMo", "Bank", "Credit"])}
        ${input("waybill-due", "Due date", "date", "", false)}
      `))}
      ${card("Issued Dispatch Waybills (Filtered Period)", "Search by customer, route or waybill number.", `
        <div class="filter-row"><input type="search" data-filter="waybill-register" placeholder="Search customer, route, or WB#"><select data-status-filter="waybill-register" aria-label="Filter by status"><option value="">All statuses</option><option>Cash</option><option>Part-Paid</option><option>Overdue</option></select><button class="btn btn-secondary btn-small" data-print-area="waybill-register" type="button">Print Register</button></div>
        ${table(["Waybill #", "Date", "Route", "Customer / Driver", "Bags", "Total (₵)", "Paid / Balance", "Status", "Actions"], `
          <tr><td><strong>NSR-WB-001</strong></td><td>2026-12-29</td><td>Prestea Town</td><td>GraceMart Wholesale<br><span class="muted">Kojo / WR 4521-22</span></td><td>350 <span class="text-red">(2)</span></td><td>${money(3500)}</td><td class="text-green">Paid ${money(3500)}</td><td>${status("Cash")}</td><td>Edit · Print · Delete</td></tr>
          <tr><td><strong>NSR-WB-002</strong></td><td>2026-12-29</td><td>Himan</td><td>Himan Market Depot<br><span class="muted">Yaw / WR 1908-23</span></td><td>280 <span class="text-red">(1)</span></td><td>${money(2800)}</td><td>Paid ${money(1000)}<br><span class="text-red">Bal ${money(1800)}</span></td><td>${status("Part-Paid", "warning")}</td><td>Edit · Print · Delete</td></tr>
          <tr><td><strong>NSR-WB-003</strong></td><td>2026-12-20</td><td>Bogoso</td><td>Bogoso Junction Stores</td><td>200</td><td>${money(2100)}</td><td class="text-red">Bal ${money(2100)}</td><td>${status("Overdue", "danger")}</td><td>Edit · Print · Delete</td></tr>
        `, "waybill-register")}
      `)}${historyCard("dispatch")}`,
    tricycle: () => `${kpis([["Rounds logged", "3", "1 active tricycle"], ["Net bags sold", "296 bags", "300 loaded · 2 returned"], ["Cash / MoMo collected", money(2760), "Credit issued: ₵200", "text-green"], ["Net variance", money(0), "Expected vs. accounted", "text-green"]])}
      ${card("Log Tricycle Round", "Supports 4–5 daily rounds / day. Expected sales are calculated from net bags × unit price.", localForm("tricycle", "Log Round", `
        ${input("round-date", "Date", "date", `value="${today}"`)}
        ${input("round-rider", "Tricycle & Rider", "text", 'placeholder="e.g. Tricycle 1 - Kojo"')}
        ${select("round-number", "Round / Trip #", ["Round 1 (Morning)", "Round 2 (Midday)", "Round 3 (Afternoon)", "Round 4 (Evening)", "Round 5 (Extra)"])}
        ${input("round-route", "Route / Sales Zone", "text", 'placeholder="Prestea Town / Market"')}
        ${input("round-loaded", "Bags Loaded", "number", 'min="1" step="1" placeholder="0"')}
        ${input("round-returned", "Returned Unsold (Bags)", "number", 'min="0" value="0"')}
        ${input("round-leak", "Burst / Leakage (Bags)", "number", 'min="0" value="0"')}
        ${input("round-price", "Unit Price (GHS ₵)", "number", 'min="0" step="0.01" value="8"')}
        ${input("round-net", "Net Bags Sold", "number", 'readonly value="0"')}
        ${input("round-expected", "Expected (GHS ₵)", "number", 'readonly value="0.00"')}
        ${input("round-collected", "Cash / MoMo Collected (₵)", "number", 'min="0" step="0.01" value="0"')}
        ${input("round-credit", "Credit Given This Round (₵)", "number", 'min="0" step="0.01" value="0"')}
        ${select("round-channel", "Collection Channel", ["Cash", "MTN MoMo", "Bank"])}
        ${input("round-customer", "Credit Customer Name", "text", 'placeholder="Customer name"', false)}
      `, '<label class="inline-check"><input name="round-post-ledger" type="checkbox" checked> Automatically post Cash / MoMo collected to Financial Ledger</label>'))}
      ${card("End-of-Day Tricycle Reconciliation", "All rounds combined for the selected period.", table(["Date", "Tricycle & Rider", "Rounds", "Loaded", "Returned / Leak", "Net Sold", "Expected (₵)", "Collected (₵)", "Credit (₵)", "Variance"], `
        <tr><td>2026-12-29</td><td><strong>Tricycle 1 (Aboboyaa) - Kojo</strong><br>Prestea Town / Market</td><td>${status("3 Rounds", "neutral")}</td><td>300</td><td>2 / 2</td><td>296</td><td>${money(2960)}</td><td class="text-green">${money(2760)}</td><td class="text-amber">${money(200)}</td><td>${status("Balanced")}</td></tr>
      `))}
      ${card("Individual Tricycle Rounds Log", "Filter by rider, route or date.", `
        <div class="filter-row"><input type="search" data-filter="round-register" placeholder="Filter by rider, route, or date"></div>
        ${table(["Date", "Round", "Tricycle / Rider", "Route", "Loaded", "Net Sold", "Expected (₵)", "Collected (₵)", "Credit (₵)", "Variance", "Action"], `
          <tr><td>2026-12-29</td><td>Round 1</td><td>Tricycle 1 - Kojo</td><td>Prestea Town / Market</td><td>100</td><td>99</td><td>${money(990)}</td><td>${money(990)}</td><td>${money(0)}</td><td>OK</td><td>Delete</td></tr>
          <tr><td>2026-12-29</td><td>Round 2</td><td>Tricycle 1 - Kojo</td><td>Himan</td><td>100</td><td>98</td><td>${money(980)}</td><td>${money(780)}</td><td>${money(200)}</td><td>OK</td><td>Delete</td></tr>
        `, "round-register")}
      `)}${historyCard("tricycle")}`,
    credit: () => `${kpis([["Total outstanding credit", money(4560), "Waybills + Daily Sales + Tricycle", "text-amber"], ["Overdue receivables", money(2100), "1 item past due", "text-red"], ["Credit collected", money(1100), "All repayments recovered", "text-green"], ["Active credit customers", "5", "Unified across sales channels"]])}
      ${card("Unified Customer Credit Balances (Waybills + Daily Sales + Tricycle)", "Customer-level balances combine open invoices across sales channels.", table(["Customer / Distributor", "Phone", "Open Items", "Total Billed (₵)", "Total Paid (₵)", "Balance Owing (₵)", "Reminder / Statement"], `
        <tr><td><strong>Bogoso Junction Stores</strong></td><td>0208 441 770</td><td>1</td><td>${money(2100)}</td><td>${money(0)}</td><td class="text-red">${money(2100)}</td><td>Reminder · Statement</td></tr>
        <tr><td><strong>Himan Market Depot</strong></td><td>0552 334 908</td><td>1</td><td>${money(2800)}</td><td>${money(1000)}</td><td class="text-red">${money(1800)}</td><td>Reminder · Statement</td></tr>
        <tr><td><strong>Sis Muni</strong></td><td>0554 221 904</td><td>1</td><td>${money(160)}</td><td>${money(100)}</td><td class="text-red">${money(60)}</td><td>Reminder · Statement</td></tr>
      `))}
      <div class="grid module-two-col">
        ${card("Unified Credit Ledger & Repayment Tracking", "Record a receipt against a customer or open reference.", localForm("credit", "Record Credit Collection", `
          ${input("credit-date", "Payment Date", "date", `value="${today}"`)}
          ${input("credit-customer", "Customer Name", "text", 'placeholder="Customer / distributor"')}
          ${input("credit-reference", "Reference # / Source", "text", 'placeholder="Waybill, sale, or round reference"')}
          ${input("credit-amount", "Amount Collected (₵)", "number", 'min="0.01" step="0.01" placeholder="0.00"')}
          ${select("credit-channel", "Collection Channel", ["Cash", "MTN MoMo", "Bank"])}
          ${input("credit-receipt", "Receipt / Notes", "text", 'placeholder="Receipt number"', false)}
        `))}
        ${card("Open Credit Items", "Open and unpaid items across channels.", table(["Ref # / Source", "Customer", "Date / Due Date", "Total (₵)", "Paid (₵)", "Balance Due (₵)", "Progress"], `
          <tr><td><strong>NSR-WB-002</strong><br>Waybill · Himan</td><td>Himan Market Depot</td><td>2026-12-29<br><span class="muted">Due 2027-01-03</span></td><td>${money(2800)}</td><td class="text-green">${money(1000)}</td><td class="text-red">${money(1800)}</td><td>36% paid</td></tr>
          <tr><td><strong>NSR-WB-003</strong><br>Waybill · Bogoso</td><td>Bogoso Junction Stores</td><td>2026-12-20<br><span class="text-red">Due 2026-12-27</span></td><td>${money(2100)}</td><td class="text-green">${money(0)}</td><td class="text-red">${money(2100)}</td><td>${status("Overdue", "danger")}</td></tr>
        `, "credit-ledger"))}
      </div>${historyCard("credit")}`,
    bank: () => `${kpis([["Total bank deposits", money(2500), "1 deposit in December 2026", "text-green"], ["Total withdrawals", money(2000), "2 withdrawals in December 2026", "text-red"], ["Net bank movement", money(500), "Deposits minus withdrawals"], ["All-time bank balance", money(500), "Cumulative across all periods"]])}
      ${card("Record Bank Deposit or Bank Withdrawal", "Cash-to-bank lodgements and withdrawals are tracked separately from bank-channel sales.", localForm("bank", "Save Bank Entry", `
        ${input("bank-date", "Date", "date", `value="${today}"`)}
        ${select("bank-type", "Transaction Type", ["Bank Deposit (+)", "Bank Withdrawal (-)"])}
        ${input("bank-name", "Bank Name", "text", 'placeholder="e.g. GCB Bank, Ecobank Ghana"')}
        ${input("bank-reference", "Slip / Cheque / Ref #", "text", 'placeholder="e.g. DEP-0412 / CHQ-118"')}
        ${select("bank-source", "Source / Purpose", ["Cash Sales Lodgment to Bank", "Customer Bank Transfer", "Supplier Payment", "Operating Withdrawal", "Other"])}
        ${input("bank-amount", "Amount (GHS ₵)", "number", 'min="0.01" step="0.01" placeholder="e.g. 2500.00"')}
        ${input("bank-description", "Description / Depositor / Payee", "text", 'placeholder="Daily cash drop deposited at branch"')}
      `, '<p class="form-note">Direct bank entries do not double-count sales; bank-channel sales and expenses are shown separately in the ledger.</p>'))}
      ${card("Bank Deposits & Withdrawals Register (Filtered Period)", "Search by bank, reference or description.", `
        <div class="filter-row"><input type="search" data-filter="bank-register" placeholder="Search bank, ref, or description"><select data-status-filter="bank-register" aria-label="Filter bank entries"><option value="">All (Deposits & Withdrawals)</option><option>Deposit</option><option>Withdrawal</option></select></div>
        ${table(["Date", "Type", "Bank / Source", "Ref #", "Description", "Deposit (+)", "Withdrawal (-)", "Action"], `
          <tr><td>2026-12-29</td><td>${status("Deposit")}</td><td>GCB Bank</td><td>DEP-1001</td><td>Daily cash sales lodgment — Prestea branch</td><td class="text-green">${money(2500)}</td><td>—</td><td>Delete</td></tr>
          <tr><td>2026-12-27</td><td>${status("Withdrawal", "danger")}</td><td>GCB Bank</td><td>WD-044</td><td>Operating cash withdrawal</td><td>—</td><td class="text-red">${money(1600)}</td><td>Delete</td></tr>
        `, "bank-register")}
      `)}${historyCard("bank")}`,
    ledger: () => `${kpis([["Period income", money(5504), "Cash, MoMo and Bank", "text-green"], ["Period expenses", money(2610), "Recorded operating outflows", "text-red"], ["Net operating profit", money(2894), "Income less expenses"], ["Cash drawer net", money(3844), "In ₵4,404 · Out ₵560"]])}
      <section class="grid module-two-col">
        ${card("Master General Ledger Controls", "Auto-syncs from Sales, Expenses, Waybills, Tricycle, Bank and Payroll.", `
          ${localForm("ledger", "Save Manual Journal Entry", `
            ${input("ledger-date", "Date", "date", `value="${today}"`)}
            ${select("ledger-type", "Entry Type", ["Income", "Expense", "Asset", "Liability", "Equity"])}
            ${select("ledger-channel", "Channel", ["Cash", "MTN MoMo", "Bank", "Non-cash"])}
            ${input("ledger-category", "Category / Account", "text", 'placeholder="e.g. Utilities, sales revenue"')}
            ${input("ledger-description", "Description", "text", 'placeholder="Journal narration"')}
            ${input("ledger-amount", "Amount (₵)", "number", 'min="0.01" step="0.01" placeholder="0.00"')}
          `)}
          <p><a class="btn btn-secondary btn-small" href="../modules/index.html?view=statement">Open Financial Statement</a></p>
        `)}
        ${card("Net Profit Allocation", "Adjust percentages; the total should equal 100%.", `
          <div class="allocation-list">
            ${[["Business Reinvestment & Expansion",35],["CEO / Owner Drawings",25],["Emergency & Reserve Fund",20],["Plant Maintenance & Filters",10],["Staff Welfare & Bonus Pool",10]].map(([label, percent]) => `<label class="allocation-item"><span>${label}</span><input type="number" min="0" max="100" value="${percent}" aria-label="${label} percentage">%</label>`).join("")}
          </div><div class="form-actions"><button class="btn btn-primary" type="button" id="save-allocation">Save Allocation %</button></div>
          <p class="field-help" id="allocation-total">Current split: 100%</p>
        `)}
      </section>
      ${card("General Ledger Entries (Filtered Period)", "Income, expenses, deposits and payroll movements.", table(["Date", "Type", "Channel", "Category", "Description", "Amount (GHS)", "Action"], `
        <tr><td>2026-12-29</td><td>${status("Income")}</td><td>${status("Cash", "success")}</td><td>Sachet Water Sales</td><td>Daily Sale SL-001 — Counter / Walk-in Sales (60 bags @ ₵8.00)</td><td class="text-green">+${money(480)}</td><td>Edit · Delete</td></tr>
        <tr><td>2026-12-29</td><td>${status("Expense", "danger")}</td><td>Bank</td><td>Poly Film</td><td>Nsoroma branded sachet film rolls</td><td class="text-red">-${money(1600)}</td><td>Edit · Delete</td></tr>
      `))}
      ${card("Channel Balances", "Period totals are shown independently.", `
        <div class="grid kpi-grid compact-kpis"><article class="card kpi-card"><div class="kpi-label">MTN MoMo net</div><div class="kpi-value">${money(650)}</div><div class="kpi-meta">In ${money(1100)} · Out ${money(450)}</div></article><article class="card kpi-card"><div class="kpi-label">Bank movement</div><div class="kpi-value">${money(500)}</div><div class="kpi-meta">Deposits ${money(2500)} · Withdrawals ${money(2000)}</div></article></div>
      `)}${historyCard("ledger")}`,
    statement: () => `${kpis([["Accrual revenue", money(12824), "Cash rec. ₵8,264 · A/R ₵4,560", "text-green"], ["Cost of sales (COGS)", money(2159), "Direct manufacturing costs", "text-amber"], ["Gross profit", money(10665), "Gross margin 83.2%"], ["Operating expenses", money(1293.33), "Fleet, admin, SSNIT, depreciation", "text-red"], ["Net profit / (loss)", money(9371.67), "Net margin 73.1%"], ["Total assets", money(186971.67), "Equity + liabilities"]])}
      ${card("Statutory Financial Statements & Books of Account", "Prepared under IFRS for SMEs and Ghana Companies Act 2019 (Act 992) · Accrual basis · Double-entry", `
        <div class="statement-actions">${status("Books Balanced (Dr = Cr | A = E + L)")} <button class="btn btn-primary btn-small" data-print-area="statement-content" type="button">Print Complete Statutory Pack</button><span class="field-help">Demonstration figures shown; review and reconcile before statutory use.</span></div>
        <div class="tab-list statement-tabs" role="tablist">
          ${["Income Statement (P&L)","Balance Sheet","Cash Flow & Equity","Trial Balance","Books of Account","Fixed Assets, Payables & Setup"].map((label, index) => `<button class="tab" type="button" role="tab" data-statement-tab="${index}" aria-selected="${index === 0}">${index + 1}. ${label}</button>`).join("")}
        </div>
        <div id="statement-content" class="statement-content">
          <section class="statement-panel" data-statement-panel="0"><h2>1. Statement of Comprehensive Income (Profit & Loss — Accrual Basis)</h2><p class="muted">IFRS for SMEs Section 5 · Revenue recognized upon delivery/sale; expenses matched to period including straight-line depreciation & IAS 2 inventory movement</p>
            ${table(["Account Code & Line Item", "Notes / Count", "Amount (GHS ₵)", "% of Revenue"], `
              <tr class="table-section"><td colspan="4">A. Revenue (Accrual Basis — IFRS for SMEs Section 23)</td></tr>
              <tr><td>4010 Sachet Water Sales — Daily Counter / Book</td><td>Note 2</td><td class="text-green">${money(1464)}</td><td>11.4%</td></tr>
              <tr><td>4020 Sachet Water Sales — Wholesale Waybills</td><td>Note 2</td><td class="text-green">${money(8400)}</td><td>65.5%</td></tr>
              <tr><td>4030 Sachet Water Sales — Tricycle Fleet</td><td>Note 2</td><td class="text-green">${money(2960)}</td><td>23.1%</td></tr>
              <tr class="table-total"><td>TOTAL REVENUE</td><td></td><td>${money(12824)}</td><td>100.0%</td></tr>
              <tr class="table-section"><td colspan="4">B. Less: Cost of Goods Manufactured & Sold (Direct Production Costs)</td></tr>
              <tr><td>5010 COGS — Poly Film & Packaging Materials</td><td>Note 3</td><td class="text-red">(${money(1600)})</td><td>12.5%</td></tr>
              <tr><td>5030 COGS — Factory Electricity & Utilities (ECG)</td><td>Note 3</td><td class="text-red">(${money(450)})</td><td>3.5%</td></tr>
              <tr><td>5060 COGS — Factory Machinery & Plant Depreciation</td><td>Note 3</td><td class="text-red">(${money(109)})</td><td>0.8%</td></tr>
              <tr class="table-total"><td>GROSS PROFIT</td><td></td><td>${money(10665)}</td><td>83.2%</td></tr>
              <tr class="table-section"><td colspan="4">C. Less: Operating, Distribution & Administrative Expenses</td></tr>
              <tr><td>6010 OPEX — Fuel, Fleet & Distribution Maintenance</td><td>Note 4</td><td class="text-red">(${money(380)})</td><td>3.0%</td></tr>
              <tr><td>6030 OPEX — Staff Feeding, Allowances & Welfare</td><td>Note 4</td><td class="text-red">(${money(180)})</td><td>1.4%</td></tr>
              <tr><td>6080 OPEX — Fleet & Office Depreciation</td><td>Note 4</td><td class="text-red">(₵733.33)</td><td>5.7%</td></tr>
              <tr class="table-total"><td>NET PROFIT / (LOSS) FOR THE PERIOD</td><td></td><td>${money(9371.67)}</td><td>73.1%</td></tr>
            `)}
          </section>
          <section class="statement-panel" data-statement-panel="1" hidden><h2>2. Statement of Financial Position (Balance Sheet)</h2>${table(["Account", "Notes", "Amount (GHS ₵)"], `
            <tr class="table-section"><td colspan="3">ASSETS</td></tr><tr><td>Cash and cash equivalents</td><td>Note 5</td><td>${money(4994)}</td></tr><tr><td>Trade receivables</td><td>Note 6</td><td>${money(4560)}</td></tr><tr><td>Inventory — finished goods & raw materials</td><td>Note 7</td><td>${money(12000)}</td></tr><tr><td>Property, plant & equipment (net)</td><td>Note 8</td><td>${money(165417.67)}</td></tr><tr class="table-total"><td>TOTAL ASSETS</td><td></td><td>${money(186971.67)}</td></tr><tr class="table-section"><td colspan="3">EQUITY & LIABILITIES</td></tr><tr><td>Owner capital</td><td>Note 9</td><td>${money(177600)}</td></tr><tr><td>Net profit for the period</td><td>Note 10</td><td>${money(9371.67)}</td></tr><tr class="table-total"><td>TOTAL EQUITY & LIABILITIES</td><td></td><td>${money(186971.67)}</td></tr>
          `)}</section>
          <section class="statement-panel" data-statement-panel="2" hidden><h2>3. Statement of Cash Flows & Changes in Equity</h2>${table(["Cash Flow", "Amount (GHS ₵)"], `<tr><td>Net cash from operating activities</td><td>${money(2894)}</td></tr><tr><td>Net cash from investing activities</td><td>₵0.00</td></tr><tr><td>Net cash from financing activities</td><td>₵0.00</td></tr><tr class="table-total"><td>Net increase in cash</td><td>${money(2894)}</td></tr><tr><td>Opening cash and cash equivalents</td><td>${money(2100)}</td></tr><tr class="table-total"><td>Closing cash and cash equivalents</td><td>${money(4994)}</td></tr>`)}</section>
          <section class="statement-panel" data-statement-panel="3" hidden><h2>4. Trial Balance</h2>${table(["Account Code", "Account Name", "Debit (₵)", "Credit (₵)"], `<tr><td>1000</td><td>Cash & Bank</td><td>${money(4994)}</td><td>—</td></tr><tr><td>1200</td><td>Trade receivables</td><td>${money(4560)}</td><td>—</td></tr><tr><td>1300</td><td>Inventory</td><td>${money(12000)}</td><td>—</td></tr><tr><td>1500</td><td>Property, plant & equipment</td><td>${money(165417.67)}</td><td>—</td></tr><tr><td>4000</td><td>Sales revenue</td><td>—</td><td>${money(12824)}</td></tr><tr><td>5000</td><td>Cost of sales</td><td>${money(2159)}</td><td>—</td></tr><tr><td>6000</td><td>Operating expenses</td><td>${money(1293.33)}</td><td>—</td></tr><tr><td>3000</td><td>Owner capital</td><td>—</td><td>${money(177600)}</td></tr><tr class="table-total"><td colspan="2">TOTAL</td><td>${money(190424)}</td><td>${money(190424)}</td></tr>`)}</section>
          <section class="statement-panel" data-statement-panel="4" hidden><h2>5. Books of Account</h2>${table(["Book", "Period", "Records", "Status"], `<tr><td>Sales day book</td><td>December 2026</td><td>183 transactions</td><td>${status("Updated")}</td></tr><tr><td>Purchases & expenses book</td><td>December 2026</td><td>4 entries</td><td>${status("Updated")}</td></tr><tr><td>Cash book</td><td>December 2026</td><td>Daily reconciliation</td><td>${status("Updated")}</td></tr><tr><td>General ledger</td><td>December 2026</td><td>Auto-synced entries</td><td>${status("Updated")}</td></tr>`)}</section>
          <section class="statement-panel" data-statement-panel="5" hidden><h2>6. Fixed Assets, Payables & Setup</h2>${table(["Register", "Description", "Cost / Balance (₵)", "Status"], `<tr><td>Property & plant</td><td>Factory building, borehole and treatment system</td><td>${money(140417.67)}</td><td>Active</td></tr><tr><td>Production machinery</td><td>Sachet lines and packing equipment</td><td>${money(25000)}</td><td>Active</td></tr><tr><td>Payables</td><td>Supplier balances due</td><td>${money(0)}</td><td>${status("No overdue", "success")}</td></tr>`)}</section>
        </div>
      `)}${historyCard("statement")}`,
    hr: () => `${card("Salary Grades & Pay Bands", "Assigning a grade auto-fills staff salary and allowances.", localForm("hr_grades", "Add Grade", `
        ${input("grade-code", "Grade Code", "text", 'placeholder="e.g. Grade E"')}
        ${input("grade-title", "Band Title", "text", 'placeholder="e.g. Sales Representative"')}
        ${input("grade-salary", "Base Salary (₵)", "number", 'min="0" step="0.01" placeholder="1400"')}
        ${input("grade-allowance", "Allowance (₵)", "number", 'min="0" step="0.01" value="0"')}
      `))}
      ${card("Comprehensive Employee Bio-Data, Scanned IDs & Salary Form", "Save employee particulars, statutory identifiers, payment details and payroll profile.", `
        <form class="module-form" data-module-form="hr">
          <fieldset class="form-section"><legend>A. Personal Particulars & Passport-Size Picture</legend><div class="form-grid">
            ${select("emp-title", "Title", ["Mr.", "Mrs.", "Ms.", "Dr."])}
            ${input("emp-surname", "Surname", "text", 'placeholder="Surname"')}
            ${input("emp-first", "First name", "text", 'placeholder="First name"')}
            ${input("emp-other", "Other names", "text", 'placeholder="Other name(s)"', false)}
            ${select("emp-gender", "Gender", ["Male", "Female", "Other"])}
            ${input("emp-dob", "Date of Birth", "date", "")}
            ${select("emp-marital", "Marital Status", ["Single", "Married", "Divorced", "Widowed"])}
            ${input("emp-phone", "Phone", "tel", 'placeholder="024-XXX-XXXX"')}
            ${input("emp-address", "Digital / Residential Address", "text", 'placeholder="GhanaPost GPS or address"')}
            ${input("emp-next-of-kin", "Emergency Next-of-Kin & Phone", "text", 'placeholder="Name and contact"')}
            ${input("emp-guarantor", "Guarantor Name & Phone", "text", 'placeholder="Name and contact"', false)}
            ${input("emp-photo", "Passport Photo (image, max 300 KB)", "file", 'accept="image/*" data-local-file', false)}
          </div></fieldset>
          <fieldset class="form-section"><legend>B. Employment Details & Statutory IDs</legend><div class="form-grid">
            ${input("emp-role", "Designation / Job Title", "text", 'placeholder="Job title"')}
            ${select("emp-department", "Department", ["Production & Bottling Hall", "Sales & Distribution", "Finance & Administration", "Quality Control", "Maintenance"])}
            ${select("emp-grade", "Grade / Contract", ["Grade A / Management", "Grade B / Supervisor", "Grade C / Operator", "Grade D / Assistant", "Permanent Staff", "3-Month Probation", "Fixed Term"])}
            ${input("emp-manager", "Reporting Manager", "text", 'placeholder="Manager name"')}
            ${input("emp-card", "Ghana Card", "text", 'placeholder="GHA-XXXXXXXXX-X"')}
            ${input("emp-ssnit", "SSNIT Number", "text", 'placeholder="C0XXXXXXXXXXX"')}
            ${input("emp-start", "Start Date", "date", `value="${today}"`)}
            ${input("emp-nhis", "NHIS Card Number", "text", 'placeholder="NHIS number"', false)}
            ${input("emp-tin", "GRA TIN", "text", 'placeholder="TIN"', false)}
            ${input("emp-other-id", "Voter / Driver License", "text", 'placeholder="Other legal ID"', false)}
            ${input("emp-card-scan", "Ghana Card Scan (image or PDF, max 300 KB)", "file", 'accept="image/*,.pdf" data-local-file', false)}
            ${input("emp-ssnit-scan", "SSNIT / NHIS Scan (image or PDF, max 300 KB)", "file", 'accept="image/*,.pdf" data-local-file', false)}
          </div></fieldset>
          <fieldset class="form-section"><legend>C. Salary Mode of Payment & Pay Profile</legend><div class="form-grid">
            ${select("emp-payment-mode", "Salary Payment Mode", ["Mobile Money", "Bank Account", "Cash"])}
            ${input("emp-momo-provider", "Mobile Money Provider", "text", 'placeholder="MTN MoMo"', false)}
            ${input("emp-momo-number", "MoMo Number", "tel", 'placeholder="024..."', false)}
            ${input("emp-momo-name", "Registered MoMo Name", "text", 'placeholder="Name on account"', false)}
            ${input("emp-bank-name", "Bank Name", "text", 'placeholder="Bank name"', false)}
            ${input("emp-bank-account", "Bank Account Name / Number", "text", 'placeholder="Account details"', false)}
            ${input("emp-basic", "Basic Salary (GHS ₵)", "number", 'min="0" step="0.01" value="0"')}
            ${input("emp-overtime", "Commission / OT (₵)", "number", 'min="0" step="0.01" value="0"')}
            ${input("emp-allowance", "Allowance (₵)", "number", 'min="0" step="0.01" value="0"')}
            ${input("emp-paye", "PAYE Tax (₵)", "number", 'min="0" step="0.01" value="0"')}
            ${input("emp-deductions", "Other Deductions (₵)", "number", 'min="0" step="0.01" value="0"')}
          </div></fieldset>
          <div class="form-actions"><button class="btn btn-primary" type="submit">Save Employee Bio-Data, Scans & Payroll Profile</button></div>
        </form>
      `)}
      ${card("Employee Directory & Document Generator", "Saved profiles stay in this browser; print staff directories, bio-data and appointment letters.", `
        <div class="filter-row"><input type="search" data-filter="employee-directory" placeholder="Search staff name, ID, department"></div>
        ${table(["Staff ID", "Full Name", "Role / Dept", "Grade / Contract", "Phone / SSNIT", "Base + Allow", "Printable Documents"], `
          <tr><td><strong>NSR-EMP-01</strong></td><td>Kwame Mensah</td><td>Production Manager<br><span class="muted">Production & QC</span></td><td>${status("Grade B", "neutral")}<br>Permanent Staff</td><td>0244 510 221<br>GHA-710293841-1</td><td>${money(2000)}<br>+${money(250)} extra</td><td><button class="text-action" type="button" data-print-area="employee-directory">Bio-Data</button> · <button class="text-action" type="button" data-print-area="employee-directory">Appointment</button></td></tr>
        `, "employee-directory", "employee-records")}
      `)}
      ${card("Existing Pay Bands", "Default grade schedule.", table(["Code", "Grade Title", "Base Salary (₵)", "Default Allowance (₵)", "Total Package (₵)", "Action"], `
        <tr><td><strong>Grade A</strong></td><td>Management & Administration</td><td>${money(2500)}</td><td>${money(350)}</td><td class="text-green">${money(2850)}</td><td>Delete</td></tr>
        <tr><td><strong>Grade B</strong></td><td>Production & QC Supervisors</td><td>${money(2000)}</td><td>${money(250)}</td><td class="text-green">${money(2250)}</td><td>Delete</td></tr>
        <tr><td><strong>Grade C</strong></td><td>Machine Operators & Drivers</td><td>${money(1550)}</td><td>${money(200)}</td><td class="text-green">${money(1750)}</td><td>Delete</td></tr>
        <tr><td><strong>Grade D</strong></td><td>Factory / Packaging Assistants</td><td>${money(1200)}</td><td>${money(150)}</td><td class="text-green">${money(1350)}</td><td>Delete</td></tr>
      `, "grade-register", "grade-records"))}${historyCard("hr")}`
  };
  const render = shells[view];
  if (!render) {
    content.innerHTML = '<section class="card"><div class="card-body"><h2>Page not found</h2><p>Choose a module from the navigation menu.</p></div></section>';
    return;
  }
  try {
    content.innerHTML = render();
  } catch (error) {
    console.error(`Could not render ${view}:`, error);
    content.innerHTML = `<section class="card"><div class="card-body"><h2>Could not load ${view}</h2><p>${error.message}</p><p>Refresh the page or choose another module.</p></div></section>`;
    window.nsoromaToast?.(`Could not load ${view}: ${error.message}`, "error");
    return;
  }

  const loadRecords = (key) => {
    try {
      const records = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(records)) throw new Error("Saved record store is invalid.");
      return records;
    } catch (error) {
      window.nsoromaToast(`Could not read saved ${key.replace("nsoroma_entries_", "")} records: ${error.message}`, "error");
      return [];
    }
  };
  const fileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
  const history = document.getElementById("module-history");
  const renderHistory = () => {
    if (!history) return;
    const rows = loadRecords(`nsoroma_entries_${view}`);
    history.replaceChildren();
    if (!rows.length) {
      history.innerHTML = '<tr><td colspan="3" class="empty-state">No new records saved in this module yet.</td></tr>';
      return;
    }
    rows.slice(-8).reverse().forEach((record) => {
      const tr = document.createElement("tr");
      const saved = document.createElement("td");
      saved.textContent = new Date(record.savedAt).toLocaleString();
      const type = document.createElement("td");
      type.textContent = record.formLabel || "Saved entry";
      const details = document.createElement("td");
      details.textContent = Object.entries(record.values).map(([key, value]) => {
        const label = key.replace(/^(expense|waybill|round|credit|bank|ledger|grade|emp)-/, "").replaceAll("-", " ");
        const shown = value && typeof value === "object" ? value.name : String(value || "");
        return shown ? `${label}: ${shown}` : "";
      }).filter(Boolean).slice(0, 4).join(" · ");
      tr.append(saved, type, details);
      history.append(tr);
    });
  };
  renderHistory();

  document.querySelectorAll("[data-module-form]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = {};
      try {
        for (const [key, value] of new FormData(form).entries()) {
          if (value instanceof File) {
            if (!value.name) continue;
            if (value.size > 300 * 1024) throw new Error(`${value.name} is larger than the 300 KB local upload limit.`);
            values[key] = { name: value.name, dataUrl: await fileAsDataUrl(value) };
          } else values[key] = value;
        }
        const storageKey = `nsoroma_entries_${view}`;
        const records = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (!Array.isArray(records)) throw new Error("Saved record store is invalid.");
        records.push({ values, savedAt: new Date().toISOString(), formLabel: form.querySelector('[type="submit"]')?.textContent || "Saved entry" });
        localStorage.setItem(storageKey, JSON.stringify(records));
        form.reset();
        form.querySelectorAll('input[type="date"]').forEach((input) => { if (!input.value) input.value = today; });
        renderHistory();
        if (view === "hr") { renderEmployees(); renderGrades(); }
        window.nsoromaToast("Entry saved locally on this device.", "success");
      } catch (error) {
        window.nsoromaToast(`Could not save this entry: ${error.message}`, "error");
      }
    });
  });

  const renderEmployees = () => {
    const tbody = document.getElementById("employee-records");
    if (!tbody) return;
    tbody.replaceChildren();
    const records = loadRecords("nsoroma_entries_hr").filter((record) => record.values["emp-first"] || record.values["emp-surname"]);
    records.forEach((record, index) => {
      const values = record.values;
      const tr = document.createElement("tr");
      const cells = [
        `NSR-EMP-${String(index + 2).padStart(2, "0")}`,
        `${values["emp-first"] || ""} ${values["emp-surname"] || ""}`.trim(),
        `${values["emp-role"] || ""} · ${values["emp-department"] || ""}`,
        values["emp-grade"] || "",
        `${values["emp-phone"] || ""} · ${values["emp-ssnit"] || ""}`,
        money(Number(values["emp-basic"] || 0) + Number(values["emp-allowance"] || 0)),
        "Bio-Data · Appointment"
      ];
      cells.forEach((value) => { const td = document.createElement("td"); td.textContent = value; tr.append(td); });
      tbody.append(tr);
    });
  };
  const renderGrades = () => {
    const tbody = document.getElementById("grade-records");
    if (!tbody) return;
    tbody.replaceChildren();
    const records = loadRecords("nsoroma_entries_hr").filter((record) => record.values["grade-code"]);
    records.forEach((record) => {
      const values = record.values;
      const tr = document.createElement("tr");
      [values["grade-code"], values["grade-title"], money(values["grade-salary"]), money(values["grade-allowance"]), money(Number(values["grade-salary"] || 0) + Number(values["grade-allowance"] || 0)), "Delete"].forEach((value) => {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      });
      tbody.append(tr);
    });
  };
  renderEmployees();
  renderGrades();

  const calculateWaybill = () => {
    const bags = Number(document.getElementById("waybill-bags")?.value) || 0;
    const price = Number(document.getElementById("waybill-price")?.value) || 0;
    const total = document.getElementById("waybill-total");
    if (total) total.value = (bags * price).toFixed(2);
  };
  ["waybill-bags", "waybill-price"].forEach((id) => document.getElementById(id)?.addEventListener("input", calculateWaybill));
  const calculateRound = () => {
    const loaded = Number(document.getElementById("round-loaded")?.value) || 0;
    const returned = Number(document.getElementById("round-returned")?.value) || 0;
    const leak = Number(document.getElementById("round-leak")?.value) || 0;
    const sold = Math.max(0, loaded - returned - leak);
    const net = document.getElementById("round-net");
    const expected = document.getElementById("round-expected");
    if (net) net.value = String(sold);
    if (expected) expected.value = (sold * (Number(document.getElementById("round-price")?.value) || 0)).toFixed(2);
  };
  ["round-loaded", "round-returned", "round-leak", "round-price"].forEach((id) => document.getElementById(id)?.addEventListener("input", calculateRound));

  document.querySelectorAll("[data-filter]").forEach((control) => control.addEventListener("input", () => {
    const target = document.getElementById(control.dataset.filter);
    if (!target) return;
    const query = control.value.toLowerCase();
    [...target.tBodies[0].rows].forEach((row) => { row.hidden = !row.innerText.toLowerCase().includes(query); });
  }));
  document.querySelectorAll("[data-status-filter]").forEach((control) => control.addEventListener("change", () => {
    const target = document.getElementById(control.dataset.statusFilter);
    if (!target) return;
    [...target.tBodies[0].rows].forEach((row) => { row.hidden = Boolean(control.value) && !row.innerText.toLowerCase().includes(control.value.toLowerCase()); });
  }));
  document.querySelectorAll("[data-date-filter]").forEach((control) => control.addEventListener("change", () => {
    const target = document.getElementById(control.dataset.dateFilter);
    if (!target) return;
    [...target.tBodies[0].rows].forEach((row) => { row.hidden = Boolean(control.value) && !row.cells[0].innerText.includes(control.value); });
  }));
  document.querySelectorAll("[data-clear-filter]").forEach((button) => button.addEventListener("click", () => {
    const tableId = button.dataset.clearFilter;
    document.querySelectorAll(`[data-filter="${tableId}"],[data-date-filter="${tableId}"]`).forEach((input) => { input.value = ""; });
    document.querySelectorAll(`[data-status-filter="${tableId}"]`).forEach((input) => { input.value = ""; });
    document.getElementById(tableId)?.querySelectorAll("tbody tr").forEach((row) => { row.hidden = false; });
  }));
  document.querySelectorAll("[data-print-area]").forEach((button) => button.addEventListener("click", () => window.print()));
  document.querySelectorAll("[data-statement-tab]").forEach((button) => button.addEventListener("click", () => {
    const active = button.dataset.statementTab;
    document.querySelectorAll("[data-statement-tab]").forEach((tab) => tab.setAttribute("aria-selected", String(tab === button)));
    document.querySelectorAll("[data-statement-panel]").forEach((panel) => { panel.hidden = panel.dataset.statementPanel !== active; });
  }));
  document.getElementById("save-allocation")?.addEventListener("click", () => {
    const fields = [...document.querySelectorAll(".allocation-item input")];
    const total = fields.reduce((sum, field) => sum + (Number(field.value) || 0), 0);
    const totalNode = document.getElementById("allocation-total");
    totalNode.textContent = `Current split: ${total}%`;
    if (total !== 100) {
      window.nsoromaToast("Profit allocation must total 100%.", "error");
      return;
    }
    try {
      localStorage.setItem("nsoroma_profit_allocation", JSON.stringify(fields.map((field) => Number(field.value))));
      window.nsoromaToast("Profit allocation saved locally.", "success");
    } catch (error) { window.nsoromaToast(`Could not save allocation: ${error.message}`, "error"); }
  });
})();
