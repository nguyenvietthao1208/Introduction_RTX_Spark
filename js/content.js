// Trang nội dung: báo cho index.html biết ảnh nền, chiều cao và vị trí neo
(function () {
  if (window.parent === window) return;
  function info(type) {
    var hero = document.querySelector(".hero");
    return {
      type: type,
      height: Math.ceil(document.body.offsetHeight),
      top: hero ? hero.offsetTop + hero.offsetHeight : 0
    };
  }
  var m = info("load");
  m.bg = document.body.dataset.bg || "chip";
  m.page = location.pathname.split("/").pop() + location.hash; //src="home.html"
  var id = location.hash.slice(1);
  if (id) {
    var el = document.getElementById(id);
    if (el) m.anchor = el.getBoundingClientRect().top + window.pageYOffset;
  }
  window.parent.postMessage(m, "*");
  if (window.ResizeObserver) {
    new ResizeObserver(function () { window.parent.postMessage(info("size"), "*"); }).observe(document.body);
  }
  window.addEventListener("load", function () { window.parent.postMessage(info("size"), "*"); });
})();
