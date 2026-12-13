// Applies the saved theme before the app loads, so the page doesn't flash.
(function () {
  var t = localStorage.getItem("theme");
  if (t === "light" || t === "dark") {
    document.documentElement.dataset.theme = t;
  }
})();
