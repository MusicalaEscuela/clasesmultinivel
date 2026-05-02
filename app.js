/* ============================
   Clase Multinivel | Musicala
   app.js
   Guía docente interactiva
============================ */

(() => {
  "use strict";

  /* ============================
     HELPERS
  ============================ */

  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

  const state = {
    currentPlanText: "",
    toastTimer: null
  };

  function escapeHTML(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizeValue(value) {
    return String(value || "").trim();
  }

  function showToast(message) {
    const oldToast = $(".toast");

    if (oldToast) {
      oldToast.remove();
    }

    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.textContent = message;

    document.body.appendChild(toast);

    state.toastTimer = setTimeout(() => {
      toast.classList.add("hide");

      setTimeout(() => {
        toast.remove();
      }, 260);
    }, 2600);
  }

  function safeCopyText(text) {
    const cleanText = normalizeValue(text);

    if (!cleanText) {
      showToast("No hay nada para copiar todavía.");
      return;
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(cleanText)
        .then(() => showToast("Planeación copiada. La civilización avanza un milímetro."))
        .catch(() => fallbackCopyText(cleanText));

      return;
    }

    fallbackCopyText(cleanText);
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";

    document.body.appendChild(textarea);
    textarea.select();

    try {
      document.execCommand("copy");
      showToast("Planeación copiada.");
    } catch (error) {
      console.warn("No se pudo copiar el texto:", error);
      showToast("No se pudo copiar automáticamente. Puedes seleccionarla manualmente.");
    } finally {
      textarea.remove();
    }
  }

  /* ============================
     DATA
  ============================ */

  const LEVEL_RECOMMENDATIONS = {
    "nuevo-medio": {
      title: "Nuevo + medio",
      challenge:
        "Acompañar al estudiante nuevo sin frenar el proceso del estudiante medio.",
      strategy:
        "Usar una actividad común con dos niveles de exigencia. El estudiante nuevo trabaja la base y el estudiante medio profundiza o agrega variación.",
      example:
        "En música, el estudiante nuevo marca el pulso o toca una nota base, mientras el estudiante medio interpreta un patrón rítmico o una melodía sencilla.",
      warning:
        "No conviertas al estudiante medio en avanzado por accidente. Que sepa un poco más no significa que ya pueda cargar la clase en la espalda."
    },

    "nuevo-alto": {
      title: "Nuevo + alto",
      challenge:
        "Evitar que el estudiante avanzado se aburra mientras el estudiante nuevo necesita guía cercana.",
      strategy:
        "Trabajar el mismo tema con metas diferenciadas. El estudiante alto recibe un reto creativo o técnico adicional.",
      example:
        "En danza, ambos trabajan una secuencia. El estudiante nuevo aprende la base, mientras el alto agrega expresión, desplazamiento o precisión técnica.",
      warning:
        "El estudiante avanzado puede modelar brevemente, pero no debe terminar convertido en asistente docente sin contrato ni gloria."
    },

    "nuevo-altoalto": {
      title: "Nuevo + alto alto",
      challenge:
        "Manejar una diferencia muy amplia entre procesos sin abandonar a ninguno.",
      strategy:
        "Usar demostraciones breves, trabajo autónomo guiado y retos de creación para el nivel más alto.",
      example:
        "En teatro, el estudiante nuevo explora una emoción con gesto y voz, mientras el alto alto construye una escena corta con intención, conflicto y personaje.",
      warning:
        "La distancia entre niveles no es el problema. El problema es pretender que ambos necesitan exactamente la misma instrucción, esa joya del caos humano."
    },

    "medio-alto": {
      title: "Medio + alto",
      challenge:
        "Mantener el avance del estudiante alto sin generar frustración en el estudiante medio.",
      strategy:
        "Proponer un mismo objetivo con diferentes capas de complejidad.",
      example:
        "En artes plásticas, ambos trabajan composición. El estudiante medio aplica una técnica concreta y el alto desarrolla una propuesta personal con intención expresiva.",
      warning:
        "No uses al estudiante alto como decoración motivacional. También necesita reto, retroalimentación y sensación de progreso."
    },

    "nuevo-medio-alto": {
      title: "Nuevo + medio + alto",
      challenge:
        "Sostener tres procesos diferentes dentro de una misma experiencia de clase.",
      strategy:
        "Organizar la clase por estaciones, misiones o retos escalonados.",
      example:
        "En música, el nuevo trabaja pulso, el medio interpreta una melodía base y el alto crea una variación o segunda voz.",
      warning:
        "Aquí la estructura salva vidas. Bueno, clases. Casi lo mismo un martes a las 5 p.m."
    },

    "grupo-mixto": {
      title: "Grupo mixto amplio",
      challenge:
        "Acompañar un grupo con diferencias diversas de experiencia, edad, autonomía o ritmo de aprendizaje.",
      strategy:
        "Diseñar una actividad central común y dividirla en rutas de trabajo por nivel, rol o producto esperado.",
      example:
        "En una clase de ensamble artístico, todos trabajan una muestra común. Algunos ejecutan la base, otros desarrollan variaciones y otros lideran momentos de creación.",
      warning:
        "Cuando todo el grupo es distinto, la solución no es gritar más instrucciones. Aunque la humanidad lo haya intentado con convicción."
    }
  };

  const AREA_GUIDES = {
    Música: {
      sharedActivity:
        "Trabajar una canción, patrón rítmico, lectura sencilla o fragmento musical común.",
      basicTask:
        "Marcar pulso, reconocer sonidos, tocar una nota base o repetir fragmentos cortos.",
      mediumTask:
        "Interpretar una melodía simplificada, mantener un patrón o coordinar con acompañamiento.",
      advancedTask:
        "Crear una variación, tocar una segunda voz, acompañar o proponer una intención interpretativa.",
      closing:
        "Realizar una pequeña interpretación conjunta donde cada estudiante participe desde su nivel."
    },

    Danza: {
      sharedActivity:
        "Trabajar una secuencia corporal corta, una dinámica de movimiento o una frase coreográfica común.",
      basicTask:
        "Reconocer pasos base, dirección corporal y coordinación inicial.",
      mediumTask:
        "Sumar brazos, desplazamientos, memoria corporal y control del ritmo.",
      advancedTask:
        "Agregar expresión, intención, niveles, precisión técnica o variaciones coreográficas.",
      closing:
        "Compartir la secuencia en grupo, destacando el avance individual y la conexión colectiva."
    },

    "Artes plásticas": {
      sharedActivity:
        "Desarrollar una composición visual o ejercicio técnico con un mismo tema de referencia.",
      basicTask:
        "Explorar formas, color, materiales y uso básico de herramientas.",
      mediumTask:
        "Aplicar una técnica específica con mayor control y organización visual.",
      advancedTask:
        "Crear una propuesta personal con intención, composición y exploración de materiales.",
      closing:
        "Hacer una breve socialización de los trabajos, enfocándose en decisiones visuales y proceso."
    },

    Teatro: {
      sharedActivity:
        "Realizar una exploración escénica, improvisación guiada o ejercicio de personaje.",
      basicTask:
        "Explorar gesto, voz, emoción o presencia escénica desde acciones simples.",
      mediumTask:
        "Interactuar con un compañero, sostener una intención y responder dentro de la escena.",
      advancedTask:
        "Construir personaje, conflicto, intención, ritmo escénico o propuesta dramatúrgica breve.",
      closing:
        "Presentar una mini escena o ejercicio compartido, valorando presencia, escucha e intención."
    }
  };

  const LEVEL_TASKS = {
    "nuevo-medio": [
      {
        label: "Nuevo",
        task:
          "Trabaja la base del ejercicio con instrucciones cortas, repetición guiada y una meta muy concreta."
      },
      {
        label: "Medio",
        task:
          "Consolida la habilidad agregando precisión, continuidad o una pequeña variación."
      }
    ],

    "nuevo-alto": [
      {
        label: "Nuevo",
        task:
          "Observa, imita y practica una versión simplificada del contenido principal."
      },
      {
        label: "Alto",
        task:
          "Profundiza con un reto técnico, expresivo o creativo relacionado con el mismo tema."
      }
    ],

    "nuevo-altoalto": [
      {
        label: "Nuevo",
        task:
          "Trabaja una versión esencial del tema, con acompañamiento cercano y pasos claros."
      },
      {
        label: "Alto alto",
        task:
          "Desarrolla una creación, variación compleja, liderazgo breve o interpretación avanzada."
      }
    ],

    "medio-alto": [
      {
        label: "Medio",
        task:
          "Fortalece la habilidad principal con mayor seguridad, precisión y continuidad."
      },
      {
        label: "Alto",
        task:
          "Agrega una capa de complejidad, expresión, autonomía o creación personal."
      }
    ],

    "nuevo-medio-alto": [
      {
        label: "Nuevo",
        task:
          "Reconoce la base y practica una acción simple, observable y posible."
      },
      {
        label: "Medio",
        task:
          "Consolida el contenido con una variación controlada o una ejecución más continua."
      },
      {
        label: "Alto",
        task:
          "Crea, interpreta, acompaña o propone una versión más compleja del mismo contenido."
      }
    ],

    "grupo-mixto": [
      {
        label: "Grupo base",
        task:
          "Trabaja la comprensión inicial del tema mediante repetición, observación y apoyo visual."
      },
      {
        label: "Grupo intermedio",
        task:
          "Consolida la habilidad mediante práctica guiada, variaciones simples y correcciones puntuales."
      },
      {
        label: "Grupo avanzado",
        task:
          "Desarrolla autonomía, creación, liderazgo puntual o profundidad técnica."
      }
    ]
  };

  const TIME_STRUCTURES = {
    "30 minutos": [
      ["Activación común", "4 minutos"],
      ["Explicación breve", "4 minutos"],
      ["Trabajo diferenciado", "16 minutos"],
      ["Revisión rápida", "4 minutos"],
      ["Cierre común", "2 minutos"]
    ],

    "45 minutos": [
      ["Activación común", "5 minutos"],
      ["Explicación breve", "7 minutos"],
      ["Trabajo diferenciado", "25 minutos"],
      ["Revisión rápida", "5 minutos"],
      ["Cierre común", "3 minutos"]
    ],

    "60 minutos": [
      ["Activación común", "8 minutos"],
      ["Explicación breve", "8 minutos"],
      ["Trabajo diferenciado", "36 minutos"],
      ["Revisión y ajustes", "6 minutos"],
      ["Cierre común", "4 minutos"]
    ],

    "90 minutos": [
      ["Activación común", "10 minutos"],
      ["Explicación y demostración", "12 minutos"],
      ["Trabajo diferenciado", "55 minutos"],
      ["Socialización o revisión", "9 minutos"],
      ["Cierre común", "4 minutos"]
    ]
  };

  /* ============================
     NAVIGATION
  ============================ */

  function initNavigation() {
    const navToggle = $("#navToggle");
    const menu = $("#mainMenu");
    const navLinks = $$(".nav-menu a");

    if (!navToggle || !menu) return;

    function closeMenu() {
      navToggle.classList.remove("is-open");
      menu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Abrir menú");
    }

    function toggleMenu() {
      const isOpen = menu.classList.toggle("is-open");

      navToggle.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    }

    navToggle.addEventListener("click", toggleMenu);

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      const clickedInsideMenu = menu.contains(event.target);
      const clickedToggle = navToggle.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle) {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        closeMenu();
      }
    });
  }

  function initActiveNav() {
    const links = $$(".nav-menu a[href^='#']");
    const sections = links
      .map((link) => {
        const id = link.getAttribute("href");
        const section = id ? $(id) : null;

        return section ? { link, section } : null;
      })
      .filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (!visibleEntries.length) return;

        const activeId = `#${visibleEntries[0].target.id}`;

        links.forEach((link) => {
          const isActive = link.getAttribute("href") === activeId;

          link.classList.toggle("active", isActive);

          if (isActive) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      {
        root: null,
        threshold: [0.25, 0.45, 0.65],
        rootMargin: "-20% 0px -55% 0px"
      }
    );

    sections.forEach(({ section }) => observer.observe(section));
  }

  /* ============================
     RECOMMENDATION CARD
  ============================ */

  function initLevelRecommendation() {
    const select = $("#levelCombination");

    if (!select) return;

    function renderRecommendation(value) {
      const data = LEVEL_RECOMMENDATIONS[value] || LEVEL_RECOMMENDATIONS["nuevo-medio"];

      const title = $("#recommendationTitle");
      const challenge = $("#recommendationChallenge");
      const strategy = $("#recommendationStrategy");
      const example = $("#recommendationExample");
      const warning = $("#recommendationWarning");

      if (title) title.textContent = data.title;
      if (challenge) challenge.textContent = data.challenge;
      if (strategy) strategy.textContent = data.strategy;
      if (example) example.textContent = data.example;
      if (warning) warning.textContent = data.warning;
    }

    select.addEventListener("change", () => {
      renderRecommendation(select.value);
    });

    renderRecommendation(select.value);
  }

  /* ============================
     ACCORDION
  ============================ */

  function initAccordion() {
    const items = $$(".accordion-item");

    items.forEach((item, index) => {
      const button = $(".accordion-button", item);
      const panel = $(".accordion-panel", item);

      if (!button || !panel) return;

      const panelId = `accordion-panel-${index + 1}`;
      const buttonId = `accordion-button-${index + 1}`;

      button.id = buttonId;
      panel.id = panelId;

      button.setAttribute("aria-controls", panelId);
      button.setAttribute("aria-expanded", "false");
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", buttonId);

      button.addEventListener("click", () => {
        const isActive = item.classList.toggle("active");
        button.setAttribute("aria-expanded", String(isActive));
      });
    });
  }

  /* ============================
     TABS
  ============================ */

  function initTabs() {
    const tabButtons = $$(".tab-button");
    const tabPanels = $$(".tab-panel");

    if (!tabButtons.length || !tabPanels.length) return;

    tabButtons.forEach((button) => {
      const tabName = button.dataset.tab;
      const panel = $(`#tab-${tabName}`);

      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", button.classList.contains("active") ? "true" : "false");

      if (panel) {
        button.setAttribute("aria-controls", panel.id);
        panel.setAttribute("role", "tabpanel");
      }

      button.addEventListener("click", () => {
        tabButtons.forEach((tab) => {
          tab.classList.remove("active");
          tab.setAttribute("aria-selected", "false");
        });

        tabPanels.forEach((currentPanel) => {
          currentPanel.classList.remove("active");
        });

        button.classList.add("active");
        button.setAttribute("aria-selected", "true");

        if (panel) {
          panel.classList.add("active");
        }
      });
    });
  }

  /* ============================
     PLANNER
  ============================ */

  function getFormData() {
    return {
      area: normalizeValue($("#classArea")?.value),
      topic: normalizeValue($("#classTopic")?.value),
      duration: normalizeValue($("#classDuration")?.value),
      levels: normalizeValue($("#studentLevels")?.value),
      goal: normalizeValue($("#classGoal")?.value)
    };
  }

  function buildTaskList(levels) {
    return LEVEL_TASKS[levels] || LEVEL_TASKS["nuevo-medio"];
  }

  function buildTimeStructure(duration) {
    return TIME_STRUCTURES[duration] || TIME_STRUCTURES["60 minutos"];
  }

  function renderTasksHTML(tasks) {
    return tasks
      .map(
        (item) => `
          <li>
            <strong>${escapeHTML(item.label)}:</strong>
            ${escapeHTML(item.task)}
          </li>
        `
      )
      .join("");
  }

  function renderTimeHTML(timeStructure) {
    return timeStructure
      .map(
        ([moment, time]) => `
          <li>
            <strong>${escapeHTML(moment)}:</strong>
            ${escapeHTML(time)}
          </li>
        `
      )
      .join("");
  }

  function buildPlanHTML(data) {
    const areaGuide = AREA_GUIDES[data.area] || AREA_GUIDES.Música;
    const recommendation = LEVEL_RECOMMENDATIONS[data.levels] || LEVEL_RECOMMENDATIONS["nuevo-medio"];
    const tasks = buildTaskList(data.levels);
    const timeStructure = buildTimeStructure(data.duration);

    return `
      <div class="plan-block">
        <h4>1. Punto de partida</h4>
        <p>
          <strong>Área:</strong> ${escapeHTML(data.area)}<br>
          <strong>Tema:</strong> ${escapeHTML(data.topic)}<br>
          <strong>Duración:</strong> ${escapeHTML(data.duration)}<br>
          <strong>Combinación:</strong> ${escapeHTML(recommendation.title)}
        </p>
      </div>

      <div class="plan-block">
        <h4>2. Objetivo común</h4>
        <p>${escapeHTML(data.goal)}</p>
      </div>

      <div class="plan-block">
        <h4>3. Actividad común sugerida</h4>
        <p>${escapeHTML(areaGuide.sharedActivity)}</p>
      </div>

      <div class="plan-block">
        <h4>4. Tareas diferenciadas</h4>
        <ul>
          ${renderTasksHTML(tasks)}
        </ul>
      </div>

      <div class="plan-block">
        <h4>5. Distribución sugerida del tiempo</h4>
        <ol>
          ${renderTimeHTML(timeStructure)}
        </ol>
      </div>

      <div class="plan-block">
        <h4>6. Estrategia recomendada</h4>
        <p>${escapeHTML(recommendation.strategy)}</p>
      </div>

      <div class="plan-block">
        <h4>7. Cierre de clase</h4>
        <p>${escapeHTML(areaGuide.closing)}</p>
      </div>

      <div class="plan-block">
        <h4>Nota docente</h4>
        <p>
          Esta estructura no busca que todos hagan lo mismo. Busca que todos
          trabajen una habilidad común con retos posibles, claros y significativos.
          Raro, pero planear sí ayuda.
        </p>
      </div>
    `;
  }

  function buildPlanText(data) {
    const areaGuide = AREA_GUIDES[data.area] || AREA_GUIDES.Música;
    const recommendation = LEVEL_RECOMMENDATIONS[data.levels] || LEVEL_RECOMMENDATIONS["nuevo-medio"];
    const tasks = buildTaskList(data.levels);
    const timeStructure = buildTimeStructure(data.duration);

    const taskText = tasks
      .map((item) => `- ${item.label}: ${item.task}`)
      .join("\n");

    const timeText = timeStructure
      .map(([moment, time]) => `- ${moment}: ${time}`)
      .join("\n");

    return `
MINI PLANEACIÓN DE CLASE MULTINIVEL

Área: ${data.area}
Tema: ${data.topic}
Duración: ${data.duration}
Combinación de niveles: ${recommendation.title}

1. Objetivo común
${data.goal}

2. Actividad común sugerida
${areaGuide.sharedActivity}

3. Tareas diferenciadas
${taskText}

4. Distribución sugerida del tiempo
${timeText}

5. Estrategia recomendada
${recommendation.strategy}

6. Ejemplo práctico
${recommendation.example}

7. Cierre de clase
${areaGuide.closing}

Nota docente
Esta estructura no busca que todos hagan lo mismo. Busca que todos trabajen una habilidad común con retos posibles, claros y significativos.
    `.trim();
  }

  function initPlanner() {
    const form = $("#plannerForm");
    const result = $("#plannerResult");
    const output = $("#plannerOutput");
    const copyButton = $("#copyPlanButton");

    if (!form || !result || !output) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = getFormData();

      output.innerHTML = buildPlanHTML(data);
      state.currentPlanText = buildPlanText(data);

      result.classList.remove("hidden");

      result.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });

      showToast("Mini planeación generada. Ya no toca improvisar con cara de seguridad.");
    });

    if (copyButton) {
      copyButton.addEventListener("click", () => {
        safeCopyText(state.currentPlanText);
      });
    }
  }

  /* ============================
     CHECKLIST
  ============================ */

  function initChecklist() {
    const checklist = $(".checklist-card");

    if (!checklist) return;

    const checkboxes = $$("input[type='checkbox']", checklist);
    const progressBar = $("#checkProgressBar");
    const progressText = $("#checkProgressText");

    if (!checkboxes.length || !progressBar || !progressText) return;

    function updateProgress() {
      const total = checkboxes.length;
      const completed = checkboxes.filter((checkbox) => checkbox.checked).length;
      const percentage = total > 0 ? (completed / total) * 100 : 0;

      progressBar.style.width = `${percentage}%`;
      progressText.textContent = `${completed} de ${total} elementos completados`;

      if (completed === total) {
        progressText.textContent = `${completed} de ${total} elementos completados. Clase lista, al menos en este plano de existencia.`;
      }
    }

    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", updateProgress);
    });

    updateProgress();
  }

  /* ============================
     SMALL UX DETAILS
  ============================ */

  function initInternalLinks() {
    const links = $$("a[href^='#']");

    links.forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = $(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        history.pushState(null, "", targetId);
      });
    });
  }

  function initKeyboardSupport() {
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;

      const navToggle = $("#navToggle");
      const menu = $("#mainMenu");

      if (!navToggle || !menu) return;

      navToggle.classList.remove("is-open");
      menu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Abrir menú");
    });
  }

  /* ============================
     INIT
  ============================ */

  function initApp() {
    initNavigation();
    initActiveNav();
    initInternalLinks();
    initLevelRecommendation();
    initAccordion();
    initTabs();
    initPlanner();
    initChecklist();
    initKeyboardSupport();
  }

  document.addEventListener("DOMContentLoaded", initApp);
})();