(() => {
  const template = document.getElementById("page-template");
  document.getElementById("page-content").append(template.content.cloneNode(true));
  const date = document.getElementById("stock-date");
  if (date) {
    date.value = new Date().toISOString().slice(0, 10);
    date.defaultValue = date.value;
  }
})();
