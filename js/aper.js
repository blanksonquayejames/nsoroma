(() => {
  const template = document.getElementById("page-template");
  document.getElementById("page-content").append(template.content.cloneNode(true));
  const form = document.getElementById("aper-form");
  const inputs = [...form.querySelectorAll(".score-input")];
  const average = document.getElementById("score-average");
  const rating = document.getElementById("score-rating");
  const calculate = () => {
    const values = inputs.map((input) => Number(input.value)).filter((value) => value > 0);
    if (values.length !== inputs.length) {
      average.textContent = values.length ? `${(values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1)} / 5 · ${values.length}/5 scored` : "— / 5";
      rating.textContent = "Complete all five scores";
      rating.className = "status status-neutral";
      return;
    }
    const score = values.reduce((sum, value) => sum + value, 0) / values.length;
    average.textContent = `${score.toFixed(1)} / 5`;
    rating.textContent = score >= 4.5 ? "Excellent" : score >= 3.5 ? "Exceeds expectations" : score >= 2.5 ? "Meets expectations" : "Needs development";
    rating.className = score >= 3.5 ? "status status-success" : "status status-warning";
  };
  inputs.forEach((input) => input.addEventListener("change", calculate));
  form.addEventListener("local-reset", calculate);
})();
