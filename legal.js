(() => {
  const EMAIL = "garci.mohamed.amine@gmail.com";
  const STORAGE_KEY = "houdhoud-lang";

  const pages = [
    { href: "privacy.html", id: "privacy", en: "Privacy", fr: "Confidentialité" },
    { href: "terms.html", id: "terms", en: "Terms", fr: "Conditions" },
    { href: "support.html", id: "support", en: "Support", fr: "Assistance" },
    { href: "faq.html", id: "faq", en: "FAQ", fr: "FAQ" },
  ];

  const file = location.pathname.split("/").pop() || "index.html";
  const current = file === "" ? "index.html" : file;

  function storedLang() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setLang(next) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      /* private mode: the choice lasts for this page only */
    }
    document.documentElement.lang = next;
    document.documentElement.dir = "ltr";
    document.querySelectorAll("[data-en]").forEach((el) => {
      const value = el.getAttribute(next === "fr" ? "data-fr" : "data-en");
      if (value != null) el.innerHTML = value;
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const dict = window.HOUDHOUD_I18N && window.HOUDHOUD_I18N[next];
      const key = el.getAttribute("data-i18n");
      if (dict && dict[key] != null) el.innerHTML = dict[key];
    });
    document.querySelectorAll("[data-placeholder-en]").forEach((el) => {
      el.placeholder = el.getAttribute(next === "fr" ? "data-placeholder-fr" : "data-placeholder-en");
    });
    document.querySelectorAll(".lang button").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === next);
      btn.setAttribute("aria-pressed", btn.dataset.lang === next ? "true" : "false");
    });
    const h1 = document.querySelector("h1");
    if (h1) {
      document.title = `${h1.innerText.replace(/\s+/g, " ").trim()} · HoudHoud`;
    }
  }

  function mountChrome() {
    const classic = document.body.classList.contains("doc");
    const nav = pages.map((p) =>
      `<a href="${p.href}" class="${current === p.href ? "is-active" : ""}" data-en="${p.en}" data-fr="${p.fr}">${p.en}</a>`
    ).join("");
    const lang = `
        <div class="lang" role="group" aria-label="Language">
          <button type="button" data-lang="en">EN</button>
          <button type="button" data-lang="fr">FR</button>
        </div>`;

    const skip = document.createElement("a");
    skip.className = "skip";
    skip.href = "#content";
    skip.setAttribute("data-en", "Skip to content");
    skip.setAttribute("data-fr", "Aller au contenu");
    skip.textContent = "Skip to content";
    document.body.prepend(skip);

    if (classic) {
      const top = document.createElement("header");
      top.className = "doc-top";
      top.innerHTML = `
        <a class="brand" href="index.html">
          <img src="logo.png?v=1" width="32" height="32" alt="">
          <strong>HoudHoud</strong>
        </a>
        <nav>${nav}</nav>
        ${lang}`;
      document.body.prepend(top);
    } else {
      const wrap = document.createElement("div");
      wrap.className = "island-wrap";
      wrap.innerHTML = `
      <div class="island">
        <a class="brand" href="index.html">
          <img src="logo.png?v=1" width="36" height="36" alt="HoudHoud">
          <strong>HoudHoud</strong>
        </a>
        <nav>${nav}</nav>
        ${lang}
      </div>`;
      document.body.prepend(wrap);

      const bar = document.createElement("div");
      bar.className = "macro-bar";
      bar.setAttribute("aria-hidden", "true");
      bar.innerHTML = "<i></i><i></i><i></i>";
      document.body.prepend(bar);
    }

    if (!document.querySelector(".site-foot") && !document.querySelector(".doc-foot")) {
      const foot = document.createElement("footer");
      foot.className = classic ? "doc-foot" : "site-foot";
      foot.innerHTML = `
        <span>© 2026 HoudHoud</span>
        <nav>
          <a href="privacy.html" data-en="Privacy" data-fr="Confidentialité">Privacy</a>
          <a href="terms.html" data-en="Terms" data-fr="Conditions">Terms</a>
          <a href="support.html" data-en="Support" data-fr="Assistance">Support</a>
          <a href="faq.html">FAQ</a>
          <a href="mailto:${EMAIL}">${EMAIL}</a>
        </nav>`;
      document.body.append(foot);
    }

    document.querySelectorAll(".lang button").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.dataset.lang));
    });
  }

  function tocSpy() {
    const links = [...document.querySelectorAll(".toc a")];
    const ids = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    if (!ids.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    ids.forEach((el) => io.observe(el));
  }

  function faq() {
    document.querySelectorAll(".faq-q").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const open = item.classList.contains("is-open");
        document.querySelectorAll(".faq-item").forEach((el) => {
          el.classList.remove("is-open");
          el.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        });
        if (!open) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
    const target = location.hash && document.querySelector(location.hash);
    if (target && target.classList.contains("faq-item")) {
      target.classList.add("is-open");
      target.querySelector(".faq-q").setAttribute("aria-expanded", "true");
    }
    const input = document.querySelector(".faq-search");
    if (!input) return;
    input.addEventListener("input", () => {
      const q = input.value.toLowerCase().trim();
      document.querySelectorAll(".faq-item").forEach((item) => {
        const hay = (item.dataset.keywords || "") + " " + item.textContent.toLowerCase();
        item.hidden = q.length > 0 && !hay.includes(q);
      });
      document.querySelectorAll("[data-cat]").forEach((cat) => {
        const any = [...cat.querySelectorAll(".faq-item")].some((el) => !el.hidden);
        cat.hidden = !any;
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountChrome();
    const initial = storedLang() || ((navigator.language || "en").toLowerCase().startsWith("fr") ? "fr" : "en");
    setLang(initial);
    tocSpy();
    faq();
  });
})();
