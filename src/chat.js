(() => {
  const data = window.NOVEX_DATA;
  const panel = document.querySelector("#chat-panel");
  const launcher = document.querySelector("#chat-launcher");
  const messages = document.querySelector("#chat-messages");
  const suggestions = document.querySelector("#chat-suggestions");
  const form = document.querySelector("#chat-form");
  const input = document.querySelector("#chat-input");
  const modeLabel = document.querySelector("#chat-mode");
  const welcome = "Hello, I'm NOVEX AI — your Digital Project Consultant. Tell me about your business and what you'd like to build, and I'll recommend the right solution.";
  const prompts = [
    "I need an online store for my business.",
    "I need a website that brings customers.",
    "I want an AI assistant like you.",
    "What are your prices in USD?",
    "I want a free mini-audit."
  ];
  const storageKey = "novex-ai-consultant-v2";
  const fresh = () => ({
    history: [],
    lead: { service: "", projectType: "", goal: "", features: "", complexity: "", budget: "", timeline: "", name: "", email: "" },
    step: ""
  });
  let state = fresh();
  let ai = false, busy = false;
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey));
    if (stored && Array.isArray(stored.history) && stored.lead) state = stored;
  } catch {}
  function save() { try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {} }
  function draw(role, text, card = false) {
    const bubble = document.createElement("div");
    bubble.className = card ? "chat-card" : "chat-message " + role;
    bubble.textContent = text;
    messages.append(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  }
  function add(role, text, card = false) {
    state.history.push({ role, content: text });
    state.history = state.history.slice(-50);
    draw(role, text, card);
    save();
  }
  function renderSuggestions() {
    suggestions.replaceChildren();
    const items = state.history.some(m => m.role === "user")
      ? (state.step === "brief" ? ["Send my project brief", "Continue on WhatsApp"] : [])
      : prompts;
    items.forEach(prompt => {
      const button = document.createElement("button");
      button.type = "button"; button.textContent = prompt;
      button.addEventListener("click", () => send(prompt));
      suggestions.append(button);
    });
  }
  function setMode(enabled) {
    ai = enabled;
    modeLabel.textContent = ai ? "Senior Digital Project Consultant" : "Project consultant · guided mode";
  }
  window.NOVEX_CONFIG.then(config => setMode(config.aiEnabled));
  setMode(false);
  draw("assistant", welcome);
  state.history.forEach(item => draw(item.role, item.content));
  renderSuggestions();

  const RULES = [
    ["web", /online store|e.?commerce|shop|store|sell|furniture|products/i, "E-commerce store"],
    ["web", /website|landing page|portfolio|business site/i, "Business website"],
    ["ai", /ai assistant|chatbot|chat bot|\bai\b|agent/i, "AI assistant"],
    ["messages", /whats\s?app|booking|appointment|ordering/i, "WhatsApp ordering / booking"],
    ["flow", /automat|workflow|repetitive|leads/i, "Business automation"],
    ["software", /dashboard|saas|software|management system|custom app/i, "Custom software"],
    ["creative", /branding|social media|content|video|advertis/i, "Creative & content"]
  ];
  const FEATURES = {
    "E-commerce store": "Product catalog with photos and prices, cart, WhatsApp checkout, cash on delivery, and search/filter so customers find pieces fast.",
    "Business website": "Clear services and prices, trust sections, WhatsApp contact, maps, and SEO basics so Google customers find you.",
    "AI assistant": "An assistant like me on your site: answers questions 24/7, recommends products or services, captures leads and hands over to WhatsApp.",
    "WhatsApp ordering / booking": "Customers order or book in a few taps; details arrive pre-filled on your WhatsApp, ready to confirm.",
    "Business automation": "Lead capture, follow-up reminders and routine workflows handled automatically, with human review where it matters.",
    "Custom software": "A tailored dashboard or internal system. Scope and architecture are confirmed with our founder before we commit.",
    "Creative & content": "Brand visuals, social content and campaign assets matched to your website."
  };
  function briefText() {
    const l = state.lead;
    return ["PROJECT BRIEF",
      "Project type: " + (l.projectType || "To confirm"),
      "Goal: " + (l.goal || "To discuss"),
      "Key features: " + (l.features || FEATURES[l.projectType] || "To discuss"),
      "Complexity: " + (l.complexity || "Starter"),
      "Budget: " + (l.budget || "Not provided"),
      "Timeline: " + (l.timeline || "Not provided"),
      "Name: " + (l.name || "Not provided"),
      "Email: " + (l.email || "Not provided")].join("\n");
  }
  function guided(text) {
    const l = state.lead;
    if (/price|cost|usd|package|how much/i.test(text) && !l.projectType) {
      return { text: "Our founding prices (USD): first project $99 including 1 month of maintenance for the first 50 clients; the first 5 review slots are $79. Business Website from $249. AI + Automation from $149 setup + $29/month. What would you like to build?" };
    }
    if (/free.*audit|mini-audit/i.test(text)) {
      return { text: "We offer a free mini-audit: share your Instagram or website and we'll reply with 3 things losing you customers. You can claim it on WhatsApp using the button below, or tell me about your project here." };
    }
    if (/send my project brief/i.test(text)) { submitLead(); return null; }
    if (/continue on whatsapp/i.test(text)) {
      const url = "https://wa.me/923710305077?text=" + encodeURIComponent("Hi NOVEX, here is my project brief:\n" + briefText());
      window.open(url, "_blank", "noopener");
      return { text: "I've opened WhatsApp with your brief pre-filled. Founder Zayn replies personally." };
    }
    if (state.step === "goal") {
      l.goal = text; state.step = "features";
      return { text: "Good. Which features matter most — for example online payments, bookings, product catalog, customer accounts, or something else?" };
    }
    if (state.step === "features") {
      l.features = text;
      l.complexity = /payment|account|dashboard|multi|integration|api/i.test(text) ? "Standard" : "Starter";
      state.step = "budget";
      return { text: "That sounds like a " + l.complexity.toLowerCase() + "-level build. Do you have a budget range in mind (USD)? You can say “not sure”." };
    }
    if (state.step === "budget") {
      l.budget = text; state.step = "timeline";
      return { text: "And your ideal timeline — for example 2 weeks, 1 month, or no rush?" };
    }
    if (state.step === "timeline") {
      l.timeline = text; state.step = "name";
      return { text: "Almost done. What's your name, so our founder knows who he's replying to?" };
    }
    if (state.step === "name") {
      l.name = text; state.step = "email";
      return { text: "Thanks, " + l.name + ". What's the best email for the project brief and follow-up?" };
    }
    if (state.step === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return { text: "That email doesn't look complete — could you check it? Example: name@company.com" };
      l.email = text; state.step = "brief";
      return { text: briefText() + "\n\nTap “Send my project brief” and I'll submit it to the NOVEX team, or continue on WhatsApp.", card: true };
    }
    const match = RULES.find(([, pattern]) => pattern.test(text));
    if (match) {
      const [service, , projectType] = match;
      Object.assign(l, { service, projectType });
      state.step = "goal";
      return { text: "Great choice. For a " + projectType.toLowerCase() + ", I'd recommend: " + FEATURES[projectType] + "\n\nFirst, what's the main goal — more sales, more bookings, or saving your team time?" };
    }
    if (/service|what do you do|offer/i.test(text)) {
      return { text: "NOVEX builds:\n" + data.services.map(s => "• " + s.name + " — " + s.benefit).join("\n") + "\nWhich one fits your business?" };
    }
    return { text: "I can help you plan that. Tell me a little more: what does your business do, and what should the project achieve for you?" };
  }
  async function submitLead() {
    const l = state.lead;
    if (!l.name || !l.email) { add("assistant", "I still need your name and email before I can submit the brief."); return; }
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: l.name, contact: l.email, service: l.service || "web",
          requirements: briefText(), budget: l.budget, timeline: l.timeline
        })
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.submitted) throw new Error("not submitted");
      add("assistant", "Your project brief has been submitted to the NOVEX team. Founder Zayn will reply to " + l.email + " personally.");
      state.step = "done"; save(); renderSuggestions();
    } catch {
      add("assistant", "I couldn't submit the brief just now — email delivery may not be configured yet. Your brief is saved here; tap “Continue on WhatsApp” and it will be pre-filled for you.");
    }
  }
  async function send(text) {
    text = String(text || "").trim().slice(0, 2000);
    if (!text || busy) return;
    busy = true;
    input.value = "";
    add("user", text);
    renderSuggestions();
    const typing = draw("assistant", "•••");
    typing.classList.add("typing");
    try {
      await window.NOVEX_CONFIG;
      const localFirst = /send my project brief|continue on whatsapp/i.test(text) || ["goal","features","budget","timeline","name","email"].includes(state.step);
      if (ai && !localFirst) {
        try {
          const response = await fetch("/api/chat", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: state.history.slice(-18) })
          });
          const body = await response.json();
          if (!response.ok || !body.message || body.mode !== "ai") throw new Error("AI unavailable");
          typing.remove();
          add("assistant", body.message);
          const match = RULES.find(([, pattern]) => pattern.test(text));
          if (match) { state.lead.service = match[0]; state.lead.projectType = match[2]; save(); }
          return;
        } catch {
          setMode(false);
        }
      }
      typing.remove();
      const reply = guided(text);
      if (reply) add("assistant", reply.text, reply.card);
      renderSuggestions();
    } finally {
      typing.remove();
      busy = false;
      input.focus({ preventScroll: true });
    }
  }
  function open() {
    panel.hidden = false; launcher.hidden = true;
    launcher.setAttribute("aria-expanded", "true");
    messages.scrollTop = messages.scrollHeight;
    input.focus({ preventScroll: true });
  }
  function close() {
    panel.hidden = true; launcher.hidden = false;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus({ preventScroll: true });
  }
  launcher.addEventListener("click", open);
  document.querySelector("#chat-minimize").addEventListener("click", close);
  document.querySelector("#chat-close").addEventListener("click", close);
  document.querySelector("#chat-reset").addEventListener("click", () => {
    state = fresh(); save();
    messages.replaceChildren();
    draw("assistant", welcome);
    renderSuggestions();
    input.focus({ preventScroll: true });
  });
  panel.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
  form.addEventListener("submit", event => { event.preventDefault(); send(input.value); });
  document.querySelector("#chat-inquiry").addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("novex:inquiry", {
      detail: { service: state.lead.service, requirements: briefText() }
    }));
    close();
  });
})();
