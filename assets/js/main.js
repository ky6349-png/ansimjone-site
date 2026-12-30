/* 안심존 정적 사이트 공통 스크립트 */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 8) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation drawer ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobileNav");
  var drawerClose = document.querySelector(".drawer-close");

  function setDrawer(open) {
    if (!mobileNav || !navToggle) return;
    mobileNav.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      var first = mobileNav.querySelector("a, button");
      if (first) first.focus();
    } else {
      navToggle.focus();
    }
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      setDrawer(!mobileNav.classList.contains("open"));
    });
    if (drawerClose) drawerClose.addEventListener("click", function () { setDrawer(false); });
    mobileNav.addEventListener("click", function (e) {
      if (e.target === mobileNav) setDrawer(false);
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setDrawer(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNav.classList.contains("open")) setDrawer(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- 방역소식: 원클릭 복사 버튼 (제목·본문·해시태그) ---------- */
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error("copy failed"));
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  var copyButtons = document.querySelectorAll("[data-copy]");
  if (copyButtons.length) {
    var copyStatus = document.querySelector(".copy-status");
    copyButtons.forEach(function (btn) {
      var label = btn.textContent;
      btn.addEventListener("click", function () {
        var kind = btn.getAttribute("data-copy");
        var src = document.getElementById("copy-" + kind);
        if (!src) return;
        var text = (src.tagName === "TEXTAREA" ? src.value : src.textContent) || "";
        text = text.replace(/^\s+|\s+$/g, "");
        copyText(text).then(function () {
          btn.classList.add("copied");
          btn.textContent = "복사 완료! ✓";
          if (copyStatus) {
            copyStatus.classList.remove("warn");
            copyStatus.textContent = label + " 완료! 네이버 블로그에 붙여넣기 해 주세요.";
          }
          clearTimeout(btn._copyTimer);
          btn._copyTimer = setTimeout(function () {
            btn.textContent = label;
            btn.classList.remove("copied");
          }, 1800);
        }).catch(function () {
          if (copyStatus) {
            copyStatus.classList.add("warn");
            copyStatus.textContent = "자동 복사가 안 되면 본문을 길게 눌러 직접 선택해 복사해 주세요.";
          }
        });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  if (!lightbox) return;

  var lbImg = lightbox.querySelector(".lb-img");
  var lbCaption = lightbox.querySelector(".lb-caption");
  var lbCount = lightbox.querySelector(".lb-count");
  var lbClose = lightbox.querySelector(".lb-close");
  var lbPrev = lightbox.querySelector(".lb-prev");
  var lbNext = lightbox.querySelector(".lb-next");
  var currentGroup = [];
  var currentIndex = 0;

  function show(index) {
    if (!currentGroup.length) return;
    currentIndex = (index + currentGroup.length) % currentGroup.length;
    var el = currentGroup[currentIndex];
    var src = el.getAttribute("data-src") || (el.querySelector("img") && el.querySelector("img").src);
    var cap = el.getAttribute("data-caption") || "";
    lbImg.src = src;
    lbImg.alt = cap || "안심존 시공 사진";
    lbCaption.textContent = cap;
    lbCount.textContent = (currentIndex + 1) + " / " + currentGroup.length;
  }

  function openLightbox(el) {
    var groupName = el.getAttribute("data-lightbox");
    currentGroup = groupName
      ? Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + groupName + '"]'))
      : [el];
    currentIndex = currentGroup.indexOf(el);
    if (currentIndex < 0) currentIndex = 0;
    show(currentIndex);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = "";
    document.body.style.overflow = "";
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-lightbox]");
    if (trigger) {
      e.preventDefault();
      openLightbox(trigger);
    }
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", function () { show(currentIndex - 1); });
  lbNext.addEventListener("click", function () { show(currentIndex + 1); });
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") show(currentIndex - 1);
    else if (e.key === "ArrowRight") show(currentIndex + 1);
  });

  /* Touch swipe on lightbox */
  var touchX = null;
  lightbox.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) touchX = e.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 48) show(currentIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });
})();
