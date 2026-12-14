/* BlueSpectrums: mobile menu + mailto forms. No dependencies. */
(function () {
  "use strict";

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  // Services menu: click to toggle; hover opens it on desktop; Escape or outside click closes it
  var menu = document.querySelector(".nav-menu");
  var trigger = menu && menu.querySelector(".nav-menu__btn");
  if (menu && trigger) {
    var desktop = window.matchMedia("(min-width: 901px) and (hover: hover)");
    var setOpen = function (open) {
      menu.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    };
    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      setOpen(!menu.classList.contains("is-open"));
    });
    menu.addEventListener("mouseenter", function () { if (desktop.matches) setOpen(true); });
    menu.addEventListener("mouseleave", function () { if (desktop.matches) setOpen(false); });
    document.addEventListener("click", function (event) {
      if (!menu.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("is-open")) { setOpen(false); trigger.focus(); }
    });
  }

  // Preselect choices from the URL, e.g. /check-availability/?plan=fiber-1-gig&addon=mesh-wifi&address=...
  var params = new URLSearchParams(window.location.search);
  document.querySelectorAll("form[data-mailto]").forEach(function (form) {
    params.forEach(function (value, key) {
      var fields = form.querySelectorAll('[name="' + key + '"]');
      fields.forEach(function (field) {
        if (field.type === "checkbox" || field.type === "radio") {
          if (field.value === value) field.checked = true;
        } else if (field.tagName === "SELECT") {
          if (field.querySelector('option[value="' + CSS.escape(value) + '"]')) field.value = value;
        } else if (!field.value) {
          field.value = value;
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var firstInvalid = null;
      form.querySelectorAll("[required]").forEach(function (input) {
        var wrap = input.closest(".field");
        var ok = input.value.trim() !== "";
        if (wrap) wrap.classList.toggle("has-error", !ok);
        if (!ok && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      var lines = [];
      var seen = {};
      form.querySelectorAll("[data-label]").forEach(function (el) {
        var label = el.getAttribute("data-label");
        if (seen[label]) return;
        seen[label] = true;
        var value;
        if (el.tagName === "FIELDSET") {
          value = Array.prototype.map.call(el.querySelectorAll("input:checked"), function (i) {
            return i.getAttribute("data-text") || i.value;
          }).join(", ");
        } else if (el.tagName === "SELECT") {
          value = el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : "";
        } else {
          value = el.value.trim();
        }
        lines.push(label + ": " + (value || "-"));
      });

      var to = form.getAttribute("data-mailto");
      var subject = form.getAttribute("data-subject") || "Website request";
      var href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n") + "\n");

      var done = form.querySelector(".form-done");
      if (done) {
        var link = done.querySelector("a[data-fallback]");
        if (link) link.href = href;
        done.classList.add("is-visible");
      }
      window.location.href = href;
    });
  });
})();
