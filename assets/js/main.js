(function () {
  "use strict";

  var WHATSAPP_BASE = "https://wa.me/5521968509339?text=";

  function buildWhatsAppUrl(message) {
    return WHATSAPP_BASE + encodeURIComponent(message);
  }

  var PROJECTS = [
    {
      src: "./assets/images/projetos/01-cobertura-pergolado.jpg",
      title: "Cobertura com Pergolado",
      category: "estrutura",
      categoryLabel: "Estrutura & Clima"
    },
    {
      src: "./assets/images/projetos/02-drywall-estrutura.jpg",
      title: "Drywall - Estrutura",
      category: "drywall",
      categoryLabel: "Drywall"
    },
    {
      src: "./assets/images/projetos/03-drywall-acabamento.jpg",
      title: "Drywall - Acabamento",
      category: "drywall",
      categoryLabel: "Drywall"
    },
    {
      src: "./assets/images/projetos/04-revestimento.jpg",
      title: "Revestimento",
      category: "revestimentos",
      categoryLabel: "Revestimentos"
    },
    {
      src: "./assets/images/projetos/05-revestimentos-piso.jpg",
      title: "Revestimentos e Piso",
      category: "revestimentos",
      categoryLabel: "Revestimentos"
    },
    {
      src: "./assets/images/projetos/06-iluminacao-led.jpg",
      title: "Iluminação LED",
      category: "iluminacao",
      categoryLabel: "Iluminação"
    },
    {
      src: "./assets/images/projetos/07-iluminacao-led-quarto.jpg",
      title: "Iluminação LED - Quarto",
      category: "iluminacao",
      categoryLabel: "Iluminação"
    },
    {
      src: "./assets/images/projetos/08-iluminacao-led-banheiro.jpg",
      title: "Iluminação LED - Banheiro",
      category: "iluminacao",
      categoryLabel: "Iluminação"
    },
    {
      src: "./assets/images/projetos/09-ar-condicionado.jpg",
      title: "Ar-Condicionado - Instalação",
      category: "estrutura",
      categoryLabel: "Estrutura & Clima"
    }
  ];

  // Configure WhatsApp links (default + contextual service links)
  document.querySelectorAll("a.wa").forEach(function (link) {
    var msg = link.getAttribute("data-wa-text") || "Olá! Gostaria de solicitar um orçamento.";
    link.href = buildWhatsAppUrl(msg);
  });

  var grid = document.getElementById("projects-grid");
  var filterButtons = document.querySelectorAll(".filter-btn");
  var visibleProjects = PROJECTS.slice();
  var currentIndex = 0;
  var lastFocused = null;

  var lightbox = document.getElementById("lightbox");
  var lbImg = lightbox.querySelector("img");
  var lbCounter = lightbox.querySelector(".lightbox-counter");
  var lbTitle = lightbox.querySelector(".lightbox-title");
  var lbCta = lightbox.querySelector(".lightbox-cta");
  var lbClose = lightbox.querySelector(".lightbox-close");
  var lbPrev = lightbox.querySelector(".lightbox-prev");
  var lbNext = lightbox.querySelector(".lightbox-next");

  function renderProjects(filter) {
    visibleProjects = filter === "todos"
      ? PROJECTS.slice()
      : PROJECTS.filter(function (p) { return p.category === filter; });

    grid.innerHTML = "";

    visibleProjects.forEach(function (project, idx) {
      var btn = document.createElement("button");
      btn.className = "project-card";
      btn.type = "button";
      btn.setAttribute("aria-label", "Ampliar projeto: " + project.title);

      var thumb = document.createElement("div");
      thumb.className = "project-thumb";

      var img = document.createElement("img");
      img.src = project.src;
      img.alt = project.title;
      img.loading = "lazy";
      thumb.appendChild(img);

      var meta = document.createElement("div");
      meta.className = "project-meta";

      var cat = document.createElement("span");
      cat.className = "project-cat";
      cat.textContent = project.categoryLabel;

      var title = document.createElement("span");
      title.className = "project-title";
      title.textContent = project.title;

      meta.appendChild(cat);
      meta.appendChild(title);
      btn.appendChild(thumb);
      btn.appendChild(meta);

      btn.addEventListener("click", function () {
        openLightbox(idx, btn);
      });

      grid.appendChild(btn);
    });
  }

  function showSlide(index) {
    if (!visibleProjects.length) return;
    currentIndex = (index + visibleProjects.length) % visibleProjects.length;
    var item = visibleProjects[currentIndex];
    lbImg.src = item.src;
    lbImg.alt = item.title;
    lbCounter.textContent = (currentIndex + 1) + " / " + visibleProjects.length + " · " + item.categoryLabel;
    lbTitle.textContent = item.title;
    lbCta.href = buildWhatsAppUrl("Olá! Vi o projeto \"" + item.title + "\" no site e gostaria de um orçamento.");
  }

  function openLightbox(index, triggerEl) {
    lastFocused = triggerEl || document.activeElement;
    showSlide(index);
    lightbox.classList.add("open");
    document.body.classList.add("lb-open");
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.classList.remove("lb-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      renderProjects(btn.getAttribute("data-filter"));
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", function () { showSlide(currentIndex - 1); });
  lbNext.addEventListener("click", function () { showSlide(currentIndex + 1); });

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (e.key === "ArrowRight") showSlide(currentIndex + 1);
  });

  var touchStartX = 0;
  lightbox.addEventListener("touchstart", function (e) {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener("touchend", function (e) {
    var delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 50) {
      showSlide(currentIndex + (delta < 0 ? 1 : -1));
    }
  });

  // Smooth anchor scroll + active navigation state
  var navLinks = document.querySelectorAll(".nav-links a");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll('a[href^="#"]:not(.wa)').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.toggle("on", link.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -50% 0px" });

    ["inicio", "servicos", "projetos", "sobre", "contato"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  renderProjects("todos");
})();
