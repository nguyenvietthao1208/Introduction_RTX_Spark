// Shell: nhận thông tin từ trang trong iframe (ảnh nền, chiều cao, vị trí)
var frame = document.getElementById("noidung");
var sides = document.querySelectorAll(".main > aside");
var mainGrid = document.querySelector(".main");
var asideRight = document.getElementById("side-right");
var progressBar = document.getElementById("scroll-progress");
var fixedBadge = document.querySelector(".fixed");
var navLinks = document.querySelectorAll("header nav > ul > li > a");
var PAGES = ["home.html", "technology.html", "laptops.html", "specs.html", "contact.html"];  //src="home.html"
var currentAsideY = 0;
var asideRaf = 0;

function getAsideTargetY() {
  if (!asideRight || !mainGrid || window.innerWidth <= 960) return 0;
  var marginTop = parseFloat(asideRight.style.marginTop) || 0;
  var baseTop = mainGrid.getBoundingClientRect().top + window.pageYOffset + marginTop;
  var maxTravel = Math.max(0, mainGrid.offsetHeight - marginTop - asideRight.offsetHeight - 28);
  return Math.max(0, Math.min(maxTravel, window.pageYOffset + 84 - baseTop));
}

function stepAside() {
  asideRaf = 0;
  if (!asideRight || window.innerWidth <= 960) {
    currentAsideY = 0;
    if (asideRight) asideRight.style.transform = "";
    return;
  }
  var target = getAsideTargetY();
  var diff = target - currentAsideY;
  if (Math.abs(diff) < 0.35) {
    currentAsideY = target;
  } else {
    currentAsideY += diff * 0.16;
    asideRaf = requestAnimationFrame(stepAside);
  }
  asideRight.style.transform = currentAsideY > 0 ? "translate3d(0, " + currentAsideY.toFixed(2) + "px, 0)" : "";
}

function scheduleAsideFollow() {
  if (!asideRight) return;
  if (window.innerWidth <= 960) {
    if (asideRaf) {
      cancelAnimationFrame(asideRaf);
      asideRaf = 0;
    }
    currentAsideY = 0;
    asideRight.style.transform = "";
    return;
  }
  if (!asideRaf) asideRaf = requestAnimationFrame(stepAside);
}

function setActiveNav(page) {
  var file = (page || "home.html").split("#")[0] || "home.html";
  navLinks.forEach(function (link) {
    var href = link.getAttribute("href") || "";
    link.classList.toggle("is-active", href === file);
  });
}

// Khi mở hoặc reload: nạp lại trang đã lưu trong địa chỉ //src="home.html"
var saved = location.hash.slice(1);             //src="home.html"
if (PAGES.indexOf(saved.split("#")[0]) === -1) saved = "home.html";          //src="home.html"
setActiveNav(saved);
frame.src = saved;                //src="home.html"

window.addEventListener("message", function (e) {
  var d = e.data;
  if (!d || e.source !== frame.contentWindow) return;
  if (d.bg) {
    document.body.classList.remove("bg-chip", "bg-laptops");
    document.body.classList.add("bg-" + d.bg);
  }
  // iframe cao bằng nội dung để cả trang (article + aside) cuộn cùng nhau
  if (d.height) frame.style.height = d.height + "px";
  // hai aside bắt đầu ngay dưới phần tiêu đề của trang nội dung
  if (typeof d.top === "number") sides.forEach(function (s) { s.style.marginTop = d.top + "px"; });
  if (d.type === "load") {
    var y = 0;
    if (typeof d.anchor === "number") {
      y = frame.getBoundingClientRect().top + window.pageYOffset + d.anchor - 90;
    }
    var scrollTarget = Math.max(y, 0);
    if (scrollTarget === 0 && asideRight) {
      currentAsideY = 0;
      asideRight.style.transform = "";
    }
    window.scrollTo({ top: scrollTarget, behavior: "smooth" });

    //src="home.html"
    if (d.page) {
      setActiveNav(d.page);
      try {
        history.replaceState(null, "", "#" + d.page);
      } catch (err) {
        location.hash = d.page;
      }
    }
    // src="home.html"
  }
  if (d.height || typeof d.top === "number" || d.type === "load") {
    scheduleAsideFollow();
  }
});

if (progressBar) {
  var updateProgress = function () {
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.pageYOffset / maxScroll) * 100)) : 0;
    progressBar.style.width = pct.toFixed(2) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();
}

window.addEventListener("scroll", scheduleAsideFollow, { passive: true });
window.addEventListener("resize", scheduleAsideFollow, { passive: true });

if (fixedBadge) {
  fixedBadge.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
