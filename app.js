/* =====================================================================
   مطعم الأصيل — التفاعلات
   - كيعمر الاسم والتيليفون والعنوان من config.js
   - تبديل أقسام القائمة
   - لايت بوكس للصور
   - استمارة الحجز (واجهة فقط: ما كتصيفطش شي حاجة)
   ===================================================================== */

(function () {
  "use strict";

  var cfg = (typeof CONFIG !== "undefined" && CONFIG) || {};

  /* ---------- 1. القيم من config.js ---------- */
  function getPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var value = getPath(cfg, el.getAttribute("data-cfg"));
    if (typeof value === "string" && value.trim()) el.textContent = value;
  });

  document.querySelectorAll("[data-cfg-href]").forEach(function (el) {
    var value = getPath(cfg, el.getAttribute("data-cfg-href"));
    if (typeof value !== "string" || !value.trim()) return;
    var key = el.getAttribute("data-cfg-href");
    if (key === "phoneLink") el.setAttribute("href", "tel:" + value.replace(/\s+/g, ""));
    else if (key === "whatsapp") el.setAttribute("href", "https://wa.me/" + value);
    else el.setAttribute("href", value);
  });

  document.querySelectorAll('[data-cfg-href="whatsapp"]').forEach(function (el) {
    if (!cfg.whatsapp) el.remove();
  });

  /* ---------- 2. ساعات اليوم ---------- */
  var dayIndex = new Date().getDay(); // 0 = الأحد
  var order = [1, 2, 3, 4, 5, 6, 0]; // الاثنين أولاً
  var todayRow = document.querySelector('#hoursTable tr[data-day="' + dayIndex + '"]');
  if (todayRow) todayRow.classList.add("is-today");

  var todayHours = document.getElementById("todayHours");
  if (todayHours && Array.isArray(cfg.hours) && cfg.hours.length === 7) {
    todayHours.textContent = cfg.hours[order.indexOf(dayIndex)].time;
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 3. هيدر عند التمرير ---------- */
  var header = document.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- 4. أقسام القائمة ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.tabIndex = active ? 0 : -1;
    });
    panels.forEach(function (p) {
      p.hidden = p.id !== "panel-" + tab.getAttribute("data-tab");
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      selectTab(tab);
    });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowLeft") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowRight") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        selectTab(next);
        next.focus();
      }
    });
  });

  /* ---------- 5. لايت بوكس ---------- */
  var dialog = document.getElementById("lightbox");
  var dialogImg = document.getElementById("lightboxImg");
  var dialogCaption = document.getElementById("lightboxCaption");
  var closeBtn = document.getElementById("lightboxClose");

  if (dialog && typeof dialog.showModal === "function") {
    document.querySelectorAll(".shot").forEach(function (shot) {
      shot.addEventListener("click", function () {
        var img = shot.querySelector("img");
        dialogImg.src = shot.getAttribute("data-full") || (img && img.src) || "";
        dialogImg.alt = (img && img.alt) || "";
        dialogCaption.textContent = shot.getAttribute("data-caption") || "";
        dialog.showModal();
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  /* ---------- 6. استمارة الحجز ---------- */
  var form = document.getElementById("bookingForm");
  var status = document.getElementById("formStatus");

  if (form) {
    var dateInput = document.getElementById("bk-date");
    if (dateInput) {
      var today = new Date();
      var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
      dateInput.min = iso;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;

      form.querySelectorAll("[required]").forEach(function (field) {
        var empty = !field.value || !String(field.value).trim();
        field.setAttribute("aria-invalid", empty ? "true" : "false");
        if (empty) ok = false;
      });

      if (!ok) {
        status.className = "form__status is-err";
        status.textContent = "كمّل الحقول اللي خاوية قبل ما تصيفط.";
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var name = (document.getElementById("bk-name") || {}).value || "";
      var date = (document.getElementById("bk-date") || {}).value || "";
      var time = (document.getElementById("bk-time") || {}).value || "";
      var guests = (document.getElementById("bk-guests") || {}).value || "";
      var phone = (cfg.phone || "").trim();

      // FSI/PDI: كنعزلو الأرقام باش ما يتقلبش ترتيبهم فالنص العربي
      var iso = function (v) { return "\u2068" + v + "\u2069"; };

      status.className = "form__status is-ok";
      status.textContent =
        "شكراً " + name.trim() + "، طلبك جاهز: " + iso(date) + " على " + iso(time) +
        "، " + iso(guests) + " أشخاص. " +
        "الاستمارة ما كتصيفطش الطلب أوتوماتيكياً — عيّط على " + iso(phone) +
        " ولا صيفط رسالة فالواتساب باش نأكدو ليك الطاولة.";
    });
  }

  /* ---------- 7. حركة الدخول ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = document.querySelectorAll(".section__head, .about > *, .dish, .shot, .visit__col, .booking > *");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });

    targets.forEach(function (el) {
      el.classList.add("reveal");
      io.observe(el);
    });
  }
})();
