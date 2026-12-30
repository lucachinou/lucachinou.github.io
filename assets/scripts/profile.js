(() => {
  // French → English pairs. The page is written in English.
  const translations = new Map([
    ["Projets", "Projects"],
    ["Compétences", "Skills"],
    ["À propos", "About"],
    ["Navigation principale", "Main navigation"],
    ["Lucachinou, accueil", "Lucachinou, home"],
    ["Mes liens", "My links"],
    ["Étudiant en IA et machine learning", "AI and machine learning student"],
    ["Bêta", "Beta"],
    ["Un assistant IA qui cherche dans ses documents avant de répondre. En cours.", "An AI assistant that searches its documents before answering. In progress."],
    [
      "Un tableau de bord web pour gérer des serveurs Minecraft : démarrage, arrêt, redémarrage et consultation des logs en direct.",
      "A web dashboard for managing Minecraft servers: start, stop, restart and view live logs."
    ],
    ["Machine learning, automatisation et IA", "Machine learning, automation and AI"],
    ["Plugins et mods pour Minecraft", "Plugins and mods for Minecraft"],
    ["Bots Discord et interfaces web légères", "Discord bots and lightweight web interfaces"],
    ["Outils système et travail sur la performance", "System tools and performance work"],
    [
      "Moi c’est Luca, un étudiant français qui apprend l’IA pour devenir ingénieur IA. Je crée des projets open source en machine learning avec PyTorch, TensorFlow et SpaCy, ainsi que des outils serveur et des bots — surtout en Python, Rust et Java. J’aime comprendre comment les choses fonctionnent et transformer mes expérimentations en projets concrets.",
      "I’m Luca, a French student learning AI to become an AI Engineer. I build open-source machine learning projects with PyTorch, TensorFlow and SpaCy, along with server tools and bots — mostly in Python, Rust and Java. I enjoy understanding how things work and turning experiments into real projects."
    ]
  ]);

  const englishToFrench = new Map([...translations].map(([fr, en]) => [en, fr]));

  const textBindings = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest("script, style, dialog")) continue;
    const key = node.textContent.trim();
    if (englishToFrench.has(key)) textBindings.push({ node, original: node.textContent, key });
  }

  const attributeBindings = [];
  document.querySelectorAll("[aria-label]").forEach(element => {
    const original = element.getAttribute("aria-label");
    if (englishToFrench.has(original)) attributeBindings.push({ element, original });
  });

  const toggle = document.getElementById("langToggle");
  const description = document.querySelector('meta[name="description"]');
  const englishDescription = description?.content;
  const englishTitle = document.title;

  function setLanguage(language) {
    const lang = language === "fr" ? "fr" : "en";
    document.documentElement.lang = lang;

    textBindings.forEach(({ node, original, key }) => {
      node.textContent = lang === "en" ? original : original.replace(key, () => englishToFrench.get(key));
    });
    attributeBindings.forEach(({ element, original }) => {
      element.setAttribute("aria-label", lang === "en" ? original : englishToFrench.get(original));
    });

    toggle.textContent = lang === "en" ? "FR" : "EN";
    toggle.lang = lang === "en" ? "fr" : "en";
    toggle.setAttribute("aria-label", lang === "en" ? "Passer en français" : "Switch to English");

    document.title = lang === "en" ? englishTitle : "Lucachinou — Étudiant en IA & Machine Learning";
    if (description) {
      description.content = lang === "en"
        ? englishDescription
        : "Lucachinou — J’étudie l’IA pour devenir ingénieur IA. Machine learning, projets open source et outils.";
    }

    try {
      localStorage.setItem("portfolio-language", lang);
    } catch {
      // Language switching still works when storage is unavailable.
    }
  }

  let savedLanguage = "en";
  try {
    savedLanguage = localStorage.getItem("portfolio-language") || "en";
  } catch {
    // Fall back to English.
  }

  setLanguage(savedLanguage);
  toggle.addEventListener("click", () =>
    setLanguage(document.documentElement.lang === "fr" ? "en" : "fr")
  );

  document.getElementById("year").textContent = new Date().getFullYear();
})();

(() => {
  // Passe à true quand le backend est prêt
  const AI_ENABLED = false;
  if (!AI_ENABLED) return;

  const launcher = document.getElementById("aiLauncher");
  const dialog = document.getElementById("aiDialog");
  const input = document.getElementById("aiInput");
  const feed = document.getElementById("aiFeed");
  const suggestions = document.getElementById("aiSuggestions");

  const copy = {
    en: {
      open: "Ask a question",
      close: "Close",
      label: "Your question",
      placeholder: "Ask a question…",
      send: "Send",
      projects: "What are you working on?",
      stack: "What's your stack?"
    },
    fr: {
      open: "Poser une question",
      close: "Fermer",
      label: "Ta question",
      placeholder: "Pose ta question…",
      send: "Envoyer",
      projects: "Tu bosses sur quoi ?",
      stack: "Tu codes avec quoi ?"
    }
  };

  const language = () => (document.documentElement.lang === "fr" ? "fr" : "en");

  launcher.hidden = false;

  function refreshLanguage() {
    const text = copy[language()];
    launcher.setAttribute("aria-label", text.open);
    launcher.title = text.open;
    document.getElementById("aiClose").setAttribute("aria-label", text.close);
    document.getElementById("aiInputLabel").textContent = text.label;
    document.getElementById("aiSend").setAttribute("aria-label", text.send);
    input.placeholder = text.placeholder;
    suggestions.querySelectorAll("[data-ai-question]").forEach(button => {
      button.textContent = text[button.dataset.aiQuestion];
    });
  }

  refreshLanguage();
  new MutationObserver(refreshLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  launcher.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
  });
  document.getElementById("aiClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => launcher.focus());

  // Close when clicking outside the panel
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
      dialog.close();
    }
  });

  function appendMessage(text, fromUser) {
    const message = document.createElement("p");
    message.className = "ai-message" + (fromUser ? " ai-message--user" : "");
    message.textContent = text;
    feed.append(message);
    feed.scrollTop = feed.scrollHeight;
    return message;
  }

  // TODO: connect to the API, then display the reply with appendMessage(reply, false)
  async function sendToAssistant(question) {}

  function submitQuestion(question) {
    const text = question.trim();
    if (!text) return;
    appendMessage(text, true);
    suggestions.hidden = true;
    input.value = "";
    input.focus();
    sendToAssistant(text);
  }

  document.getElementById("aiForm").addEventListener("submit", event => {
    event.preventDefault();
    submitQuestion(input.value);
  });

  suggestions.addEventListener("click", event => {
    const button = event.target.closest("[data-ai-question]");
    if (button) submitQuestion(button.textContent);
  });
})();
