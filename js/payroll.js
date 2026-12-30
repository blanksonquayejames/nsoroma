(() => {
  const template = document.getElementById("page-template");
  document.getElementById("page-content").append(template.content.cloneNode(true));
  const gross = document.getElementById("gross-pay");
  const employeeRate = document.getElementById("employee-ssnit");
  const employerRate = document.getElementById("employer-ssnit");
  const net = document.getElementById("net-pay");
  const calculate = () => {
    const amount = Number(gross.value) || 0;
    employeeRate.value = (amount * 0.055).toFixed(2);
    employerRate.value = (amount * 0.13).toFixed(2);
    net.value = (amount * 0.945).toFixed(2);
  };
  gross.addEventListener("input", calculate);
  const period = document.getElementById("pay-period");
  period.value = new Date().toISOString().slice(0, 7);
  period.defaultValue = period.value;
  const paymentDate = document.getElementById("payment-date");
  paymentDate.value = new Date().toISOString().slice(0, 10);
  paymentDate.defaultValue = paymentDate.value;
  document.getElementById("payroll-form").addEventListener("local-reset", calculate);
})();
