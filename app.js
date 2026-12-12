/* FYK landing page: one dictionary per language, no copy in the markup. */
(function () {
  "use strict";

  var CONFIG = window.FYK_CONFIG || {};
  var DEFAULT_LANG = "es";
  var STORE_KEY = "fyk.lang";
  var cache = {};
  var lang = DEFAULT_LANG;
  var dict = {};

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function pick(obj, path) {
    var parts = path.split(".");
    var node = obj;
    for (var i = 0; i < parts.length; i += 1) {
      if (node === null || typeof node !== "object") return undefined;
      node = node[parts[i]];
    }
    return node;
  }

  function t(key) {
    var value = pick(dict, key);
    return typeof value === "string" ? value : "";
  }

  function requestedLang() {
    var fromUrl = (new URLSearchParams(window.location.search).get("lang") || "").toLowerCase();
    if (fromUrl === "es" || fromUrl === "en") return fromUrl;
    try {
      var saved = window.localStorage.getItem(STORE_KEY);
      if (saved === "es" || saved === "en") return saved;
    } catch (err) { /* private mode: fall through to Spanish */ }
    return DEFAULT_LANG;
  }

  function loadDict(code) {
    if (cache[code]) return Promise.resolve(cache[code]);
    return fetch("content/" + code + ".json", { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error("content/" + code + ".json -> HTTP " + res.status);
      return res.json();
    }).then(function (json) {
      cache[code] = json;
      return json;
    });
  }

  function applyText() {
    $$("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    $$("[data-placeholder]").forEach(function (el) { el.setAttribute("placeholder", t(el.dataset.placeholder)); });
    $$("[data-aria]").forEach(function (el) {
      var label = t(el.dataset.aria);
      if (label) el.setAttribute("aria-label", label);
      else el.removeAttribute("aria-label");
    });
  }

  function renderList(id, templateId, items, fill) {
    var host = $("#" + id);
    if (!host) return;
    host.textContent = "";
    (items || []).forEach(function (item) {
      var node = $("#" + templateId).content.firstElementChild.cloneNode(true);
      fill(node, item);
      host.appendChild(node);
    });
  }

  function renderBlocks() {
    renderList("steps", "tpl-step", pick(dict, "how.steps"), function (node, item) {
      $(".step-n", node).textContent = item.n;
      $(".step-title", node).textContent = item.title;
      $(".step-body", node).textContent = item.body;
    });
    renderList("cards", "tpl-card", pick(dict, "why.cards"), function (node, item) {
      $(".card-title", node).textContent = item.title;
      $(".card-body", node).textContent = item.body;
    });
    renderList("plans", "tpl-plan", pick(dict, "price.plans"), function (node, item) {
      $(".plan-name", node).textContent = item.name;
      $(".plan-amount", node).textContent = item.amount;
      $(".plan-per", node).textContent = item.per;
      $(".plan-note", node).textContent = item.note;
    });
  }

  function launchWhen() {
    var raw = String(CONFIG.LAUNCH_DATE || "").trim();
    if (!raw) return t("launch.noDate");
    var date = new Date(raw + "T00:00:00");
    if (isNaN(date.getTime())) return t("launch.noDate");
    var locale = lang === "es" ? "es-ES" : "en-GB";
    return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(date);
  }

  function setMeta() {
    var isLegal = document.body.dataset.page === "legal";
    document.title = isLegal ? t("legal.title") + " — Find Your King" : t("meta.title");
    var description = isLegal ? t("legal.lede") : t("meta.description");
    var meta = $("#meta-description");
    if (meta) meta.setAttribute("content", description);
    var og = $("#og-description");
    if (og) og.setAttribute("content", description);
  }

  function wireForm() {
    var form = $("#join-form");
    if (!form) return;
    var input = $("#email");
    var button = $("#join-btn");
    var note = $("#join-note");
    var error = $("#join-error");
    var appUrl = String(CONFIG.APP_URL || "").trim();

    if (appUrl) {
      form.setAttribute("action", appUrl);
      form.setAttribute("method", "post");
      button.textContent = t("signup.cta");
    } else {
      form.removeAttribute("action");
      form.setAttribute("method", "post");
      button.textContent = t("signup.ctaEmpty");
      if (note) note.hidden = false;
    }
    if (form.dataset.wired === "1") return;
    form.dataset.wired = "1";

    form.addEventListener("submit", function (event) {
      var email = String(input.value || "").trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      if (!valid) {
        event.preventDefault();
        if (error) error.hidden = false;
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      if (error) error.hidden = true;
      input.removeAttribute("aria-invalid");
      if (appUrl) return; // a real POST to the app's sign-up
      event.preventDefault();
      var contact = CONFIG.CONTACT_EMAIL || "cerisonbrown@gmail.com";
      var subject = encodeURIComponent(t("signup.mailSubject"));
      var body = encodeURIComponent(t("signup.mailBody") + ": " + email);
      window.location.href = "mailto:" + contact + "?subject=" + subject + "&body=" + body;
    });
  }

  function loadScreens() {
    var section = $("#screens");
    var list = $("#shots");
    if (!section || !list) return Promise.resolve();
    return fetch("screens/screens.json", { cache: "no-cache" }).then(function (res) {
      if (!res.ok) return null;
      return res.json();
    }).then(function (items) {
      if (!Array.isArray(items) || items.length === 0) return;
      list.textContent = "";
      items.slice(0, 3).forEach(function (item) {
        if (!item || typeof item.src !== "string" || !item.src) return;
        var li = document.createElement("li");
        li.className = "shot";
        var img = document.createElement("img");
        img.src = item.src.replace(/^\/+/, "");
        img.alt = item["alt_" + lang] || item.alt || "";
        img.loading = "lazy";
        img.decoding = "async";
        li.appendChild(img);
        list.appendChild(li);
      });
      // No real screen, no section: the page never shows a phone that does not exist.
      if (list.children.length > 0) section.hidden = false;
    }).catch(function () {
      /* Missing manifest is the normal state before the screens exist. */
    });
  }

  function render(nextLang) {
    return loadDict(nextLang).then(function (json) {
      lang = nextLang;
      dict = json;
    }, function (err) {
      if (nextLang !== DEFAULT_LANG) return render(DEFAULT_LANG);
      throw err;
    }).then(function () {
      document.documentElement.lang = lang;
      try { window.localStorage.setItem(STORE_KEY, lang); } catch (e) { /* ignore */ }
      $$(".lang-btn").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
      });
      applyText();
      renderBlocks();
      setMeta();

      var city = $("#launch-city");
      if (city) city.textContent = String(CONFIG.LAUNCH_CITY || t("launch.city"));
      var when = $("#launch-when");
      if (when) when.textContent = launchWhen();

      var contact = $("#contact-link");
      if (contact) {
        var email = String(CONFIG.CONTACT_EMAIL || "cerisonbrown@gmail.com");
        contact.href = "mailto:" + email;
        contact.textContent = email;
      }

      wireForm();
      document.body.classList.remove("booting");
      return loadScreens();
    }).catch(function (err) {
      // Copy could not be fetched: keep the shell empty rather than invent text.
      document.body.classList.remove("booting");
      if (window.console) console.error(err);
    });
  }

  $$(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.lang !== lang) render(btn.dataset.lang);
    });
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { render(requestedLang()); });
  } else {
    render(requestedLang());
  }
})();
