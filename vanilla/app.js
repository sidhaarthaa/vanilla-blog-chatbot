(function () {
  const categoryLabels = {
    software: "Software",
    tech: "Tech",
    "how-to": "How To",
    "product-updates": "Product Updates"
  };

  function triggerHaptic() {
    if (window.matchMedia("(max-width: 809.98px)").matches && "vibrate" in navigator) {
      navigator.vibrate(8);
    }
  }

  function bindGlobalHaptics() {
    document.addEventListener(
      "pointerdown",
      (event) => {
        const target = event.target instanceof Element ? event.target.closest("a,button") : null;
        if (target) triggerHaptic();
      },
      { passive: true }
    );
  }

  function bindNavPressEffect() {
    const navButtons = Array.from(document.querySelectorAll(".glass-nav a, .glass-nav button"));
    if (!navButtons.length) return;

    const clear = (el) => {
      el.classList.remove("nav-pressed");
    };

    navButtons.forEach((el) => {
      el.addEventListener(
        "pointerdown",
        () => {
          el.classList.add("nav-pressed");
          setTimeout(() => clear(el), 180);
        },
        { passive: true }
      );
      el.addEventListener("pointerup", () => clear(el));
      el.addEventListener("pointercancel", () => clear(el));
      el.addEventListener("blur", () => clear(el));
    });
  }

  function isInternalPageLink(link) {
    const href = link.getAttribute("href");
    if (!href) return false;
    if (href.startsWith("#")) return false;
    if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) return false;
    if (link.hasAttribute("download")) return false;
    if (link.target && link.target !== "_self") return false;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) {
      return false;
    }

    return true;
  }

  function setupPageNavigationAnimation() {
    const animateIn = () => {
      document.body.classList.remove("page-fade-out");
      document.body.classList.add("page-fade-in");
      setTimeout(() => {
        document.body.classList.remove("page-fade-in");
      }, 260);
    };

    animateIn();
    window.addEventListener("pageshow", animateIn);

    document.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!target) return;
      if (!isInternalPageLink(target)) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      const nextHref = target.href;
      document.body.classList.add("page-fade-out");
      setTimeout(() => {
        window.location.href = nextHref;
      }, 170);
    });
  }

  function formatDate(dateValue) {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return dateValue;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function getQueryValue(name) {
    const url = new URL(window.location.href);
    return url.searchParams.get(name);
  }

  function setQueryValue(name, value) {
    const url = new URL(window.location.href);
    if (!value) {
      url.searchParams.delete(name);
    } else {
      url.searchParams.set(name, String(value));
    }
    history.replaceState({}, "", url.toString());
  }

  function estimateReadingTimeFromText(text) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    return `${mins} min read`;
  }

  function startISTClock() {
    const targets = Array.from(document.querySelectorAll(".ist-time"));
    if (!targets.length) return;

    const formatter = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });

    const render = () => {
      const stamp = formatter.format(new Date()).replace(/\./g, ":");
      targets.forEach((node) => {
        node.textContent = `${stamp} IST`;
        node.classList.remove("tick");
        void node.offsetWidth;
        node.classList.add("tick");
      });
    };

    render();
    setInterval(render, 1000);
  }

  function getSheetsWebhookUrl() {
    const meta = document.querySelector('meta[name="chatbot-sheets-webhook"]');
    const raw = (meta?.content || "").trim();
    if (!raw || raw.startsWith("PASTE_")) return "";
    return raw;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function normalizePhone(value) {
    const trimmed = value.trim();
    if (!trimmed) return "";
    const cleaned = trimmed.replace(/[^\d+]/g, "");
    if (cleaned.startsWith("+")) return cleaned;
    return cleaned.replace(/\D/g, "");
  }

  function isValidPhone(value) {
    const digits = value.replace(/[^\d]/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }

  async function sendLeadToGoogleSheets(webhookUrl, payload) {
    if (!webhookUrl) return false;
    const body = new URLSearchParams(payload).toString();

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body
      });
      if (response.ok || response.type === "opaque") return true;
    } catch (error) {
      void error;
    }

    try {
      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body
      });
      return true;
    } catch (error) {
      void error;
      return false;
    }
  }

  function initLeadChatbot() {
    if (!document.body) return;

    const webhookUrl = getSheetsWebhookUrl();
    const shell = document.createElement("aside");
    shell.className = "chatbot-shell";
    shell.innerHTML = `
      <button type="button" class="chatbot-toggle haptic-target" aria-expanded="false" aria-controls="leadChatPanel">
        Chat
      </button>
      <section class="chatbot-panel" id="leadChatPanel" aria-label="Lead chatbot" hidden>
        <header class="chatbot-header">
          <h3>Quick Contact</h3>
          <button type="button" class="chatbot-close haptic-target" aria-label="Close chatbot">x</button>
        </header>
        <div class="chatbot-messages" id="chatbotMessages" aria-live="polite"></div>
        <form class="chatbot-form" id="chatbotForm">
          <input
            id="chatbotInput"
            class="chatbot-input"
            type="text"
            autocomplete="off"
            placeholder="Type here..."
            required
          />
          <button type="submit" class="chatbot-send haptic-target">Send</button>
        </form>
      </section>
    `;

    document.body.appendChild(shell);

    const toggle = shell.querySelector(".chatbot-toggle");
    const panel = shell.querySelector(".chatbot-panel");
    const close = shell.querySelector(".chatbot-close");
    const messages = shell.querySelector(".chatbot-messages");
    const form = shell.querySelector("#chatbotForm");
    const input = shell.querySelector("#chatbotInput");
    const send = shell.querySelector(".chatbot-send");

    const state = {
      open: false,
      started: false,
      step: "name",
      lead: {
        name: "",
        email: "",
        phone: ""
      }
    };

    function addMessage(text, type) {
      const row = document.createElement("p");
      row.className = `chatbot-message ${type === "user" ? "is-user" : "is-bot"}`;
      row.textContent = text;
      messages.appendChild(row);
      messages.scrollTop = messages.scrollHeight;
    }

    function setStep(nextStep) {
      state.step = nextStep;
      if (nextStep === "name") input.placeholder = "Enter your full name";
      if (nextStep === "email") input.placeholder = "Enter your email";
      if (nextStep === "phone") input.placeholder = "Enter your phone number";
      if (nextStep === "done") input.placeholder = "Type restart to submit another response";
    }

    function askCurrentQuestion() {
      if (state.step === "name") addMessage("Hi, what is your name?", "bot");
      if (state.step === "email") addMessage("Great. Please enter your email address.", "bot");
      if (state.step === "phone") addMessage("Thanks. What is your phone number?", "bot");
    }

    function resetConversation() {
      state.lead = { name: "", email: "", phone: "" };
      setStep("name");
      messages.innerHTML = "";
      addMessage("Hi, what is your name?", "bot");
      input.value = "";
      input.focus();
    }

    async function handleSubmission() {
      addMessage("Submitting your details to Google Sheets...", "bot");

      const payload = {
        timestamp: new Date().toISOString(),
        name: state.lead.name,
        email: state.lead.email,
        phone: state.lead.phone,
        page: window.location.href,
        userAgent: navigator.userAgent
      };

      input.disabled = true;
      send.disabled = true;

      const sent = await sendLeadToGoogleSheets(webhookUrl, payload);

      input.disabled = false;
      send.disabled = false;

      if (sent) {
        addMessage("Done. Your details were sent successfully.", "bot");
      } else if (!webhookUrl) {
        addMessage("Webhook URL is not configured yet. Add it in the page meta tag to push rows to Sheets.", "bot");
      } else {
        addMessage("I couldn't reach Google Sheets right now. Please try again.", "bot");
      }

      setStep("done");
      addMessage("Type restart to submit another response.", "bot");
      input.value = "";
      input.focus();
    }

    function openChat() {
      state.open = true;
      shell.classList.add("is-open");
      panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      if (!state.started) {
        state.started = true;
        setStep("name");
        askCurrentQuestion();
      }
      input.focus();
    }

    function closeChat() {
      state.open = false;
      shell.classList.remove("is-open");
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", () => {
      if (state.open) {
        closeChat();
      } else {
        openChat();
      }
    });

    close.addEventListener("click", closeChat);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;

      if (state.step === "done") {
        if (value.toLowerCase() === "restart") {
          resetConversation();
        } else {
          addMessage(value, "user");
          addMessage("Type restart to begin again.", "bot");
          input.value = "";
        }
        return;
      }

      addMessage(value, "user");

      if (state.step === "name") {
        if (value.length < 2) {
          addMessage("Please enter a valid name.", "bot");
          input.value = "";
          return;
        }
        state.lead.name = value;
        setStep("email");
        askCurrentQuestion();
        input.value = "";
        return;
      }

      if (state.step === "email") {
        if (!isValidEmail(value)) {
          addMessage("That email looks invalid. Please re-enter.", "bot");
          input.value = "";
          return;
        }
        state.lead.email = value;
        setStep("phone");
        askCurrentQuestion();
        input.value = "";
        return;
      }

      if (state.step === "phone") {
        const normalized = normalizePhone(value);
        if (!isValidPhone(normalized)) {
          addMessage("Please enter a valid phone number with country code if needed.", "bot");
          input.value = "";
          return;
        }
        state.lead.phone = normalized;
        input.value = "";
        await handleSubmission();
      }
    });
  }

  async function fetchPostsIndex() {
    const res = await fetch("./posts-index.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Unable to load posts index");
    return res.json();
  }

  function renderBlogCard(post, eagerImage) {
    const article = document.createElement("a");
    article.className = "blog-card haptic-target";
    article.href = `./post.html?slug=${encodeURIComponent(post.slug)}`;

    const readTime = post.readingTime || estimateReadingTimeFromText(`${post.title} ${post.excerpt}`);
    const category = categoryLabels[post.category] || "General";
    const loading = eagerImage ? "eager" : "lazy";
    const fetchpriority = eagerImage ? "high" : "low";

    article.innerHTML = `
      <div class="blog-card-image-wrap">
        <img
          class="blog-card-image"
          src="${post.coverImage}"
          alt="${post.title}"
          loading="${loading}"
          fetchpriority="${fetchpriority}"
          decoding="async"
        />
      </div>
      <div class="blog-card-content">
        <p class="blog-card-meta">${formatDate(post.date)} / ${readTime}</p>
        <h3>${post.title}</h3>
        <p class="blog-card-category">${category}</p>
      </div>
    `;
    return article;
  }

  function renderPagination(totalPages, activePage) {
    const container = document.getElementById("pagination");
    if (!container) return;

    if (totalPages <= 1) {
      container.innerHTML = "";
      return;
    }

    container.innerHTML = "";
    for (let page = 1; page <= totalPages; page += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `page-number haptic-target${page === activePage ? " active" : ""}`;
      button.setAttribute("aria-label", `Go to page ${page}`);
      button.setAttribute("aria-current", page === activePage ? "page" : "false");
      button.textContent = String(page);
      button.addEventListener("click", () => {
        if (page === activePage) return;
        setQueryValue("page", page);
        initBlogPage().catch(console.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      container.appendChild(button);
    }
  }

  async function initBlogPage() {
    const container = document.getElementById("blogGrid");
    if (!container) return;

    const posts = await fetchPostsIndex();
    const perPage = 6;
    const totalPages = Math.max(1, Math.ceil(posts.length / perPage));
    const raw = Number.parseInt(getQueryValue("page") || "1", 10);
    const activePage = Number.isNaN(raw) ? 1 : Math.min(Math.max(raw, 1), totalPages);
    const start = (activePage - 1) * perPage;
    const pagePosts = posts.slice(start, start + perPage);

    container.innerHTML = "";
    pagePosts.forEach((post, index) => {
      const node = renderBlogCard(post, index < 2);
      node.style.animationDelay = `${Math.min(index * 45, 360)}ms`;
      container.appendChild(node);
    });

    renderPagination(totalPages, activePage);
  }

  function markdownInlineToHtml(text) {
    return text
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  function markdownToHtml(markdown) {
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let i = 0;
    let inCode = false;
    let codeLang = "";
    let listState = null;

    function closeListIfNeeded() {
      if (!listState) return;
      out.push(listState === "ol" ? "</ol>" : "</ul>");
      listState = null;
    }

    while (i < lines.length) {
      const line = lines[i];

      if (line.startsWith("```")) {
        closeListIfNeeded();
        if (!inCode) {
          inCode = true;
          codeLang = line.replace("```", "").trim();
          out.push(`<pre><code${codeLang ? ` class="language-${codeLang}"` : ""}>`);
        } else {
          inCode = false;
          out.push("</code></pre>");
        }
        i += 1;
        continue;
      }

      if (inCode) {
        out.push(line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
        i += 1;
        continue;
      }

      if (!line.trim()) {
        closeListIfNeeded();
        i += 1;
        continue;
      }

      if (/^#{1,6}\s+/.test(line)) {
        closeListIfNeeded();
        const level = line.match(/^#+/)[0].length;
        out.push(`<h${level}>${markdownInlineToHtml(line.replace(/^#{1,6}\s+/, ""))}</h${level}>`);
        i += 1;
        continue;
      }

      if (/^>\s?/.test(line)) {
        closeListIfNeeded();
        out.push(`<blockquote><p>${markdownInlineToHtml(line.replace(/^>\s?/, ""))}</p></blockquote>`);
        i += 1;
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        if (listState !== "ol") {
          closeListIfNeeded();
          listState = "ol";
          out.push("<ol>");
        }
        out.push(`<li>${markdownInlineToHtml(line.replace(/^\d+\.\s+/, ""))}</li>`);
        i += 1;
        continue;
      }

      if (/^-\s+/.test(line)) {
        if (listState !== "ul") {
          closeListIfNeeded();
          listState = "ul";
          out.push("<ul>");
        }
        out.push(`<li>${markdownInlineToHtml(line.replace(/^-\s+/, ""))}</li>`);
        i += 1;
        continue;
      }

      if (line.includes("|") && i + 1 < lines.length && /^\|?\s*-{3,}/.test(lines[i + 1])) {
        closeListIfNeeded();
        const headers = line
          .split("|")
          .map((cell) => cell.trim())
          .filter(Boolean);
        out.push("<table><thead><tr>");
        headers.forEach((cell) => out.push(`<th>${markdownInlineToHtml(cell)}</th>`));
        out.push("</tr></thead><tbody>");
        i += 2;
        while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
          const cells = lines[i]
            .split("|")
            .map((cell) => cell.trim())
            .filter(Boolean);
          out.push("<tr>");
          cells.forEach((cell) => out.push(`<td>${markdownInlineToHtml(cell)}</td>`));
          out.push("</tr>");
          i += 1;
        }
        out.push("</tbody></table>");
        continue;
      }

      if (/^!\[[^\]]*\]\(([^)]+)\)/.test(line)) {
        closeListIfNeeded();
        const match = line.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
        out.push(`<img class="mdx-image" src="${match[2]}" alt="${match[1]}" loading="lazy" />`);
        i += 1;
        continue;
      }

      closeListIfNeeded();
      out.push(`<p>${markdownInlineToHtml(line)}</p>`);
      i += 1;
    }

    closeListIfNeeded();
    return out.join("\n");
  }

  function parseFrontmatter(markdown) {
    if (!markdown.startsWith("---")) return { frontmatter: {}, content: markdown };
    const end = markdown.indexOf("\n---", 3);
    if (end === -1) return { frontmatter: {}, content: markdown };

    const raw = markdown.slice(3, end).trim();
    const content = markdown.slice(end + 4).trim();
    const frontmatter = {};

    raw.split("\n").forEach((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      const value = line
        .slice(idx + 1)
        .trim()
        .replace(/^"|"$/g, "");
      frontmatter[key] = value;
    });

    return { frontmatter, content };
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }

  async function initPostPage() {
    const slug = getQueryValue("slug");
    const container = document.getElementById("postContainer");
    if (!slug || !container) {
      if (container) {
        container.innerHTML =
          '<p class="post-excerpt">Missing post slug. Go back to <a class="back-link" href="./blog.html">blog</a>.</p>';
      }
      return;
    }

    const [indexRes, markdownRes] = await Promise.all([
      fetch("./posts-index.json", { cache: "no-store" }),
      fetch(`../content/posts/${slug}.md`, { cache: "no-store" })
    ]);

    if (!indexRes.ok || !markdownRes.ok) {
      container.innerHTML =
        '<p class="post-excerpt">Post not found. Go back to <a class="back-link" href="./blog.html">blog</a>.</p>';
      return;
    }

    const posts = await indexRes.json();
    const postMeta = posts.find((post) => post.slug === slug);
    const markdown = await markdownRes.text();
    const parsed = parseFrontmatter(markdown);

    const title = postMeta?.title || parsed.frontmatter.title || "Post";
    const excerpt = postMeta?.excerpt || parsed.frontmatter.excerpt || "";
    const coverImage = postMeta?.coverImage || parsed.frontmatter.coverImage || "";
    const dateValue = postMeta?.date || parsed.frontmatter.date || "";
    const author = postMeta?.author || parsed.frontmatter.author || "Sai Karthik";
    const category = categoryLabels[postMeta?.category || parsed.frontmatter.category] || "General";
    const readingTime = estimateReadingTimeFromText(parsed.content);
    const contentHtml = markdownToHtml(parsed.content);

    document.title = `${title} | Sai Karthik`;

    container.innerHTML = `
      <header class="post-hero page-reveal">
        ${
          coverImage
            ? `<div class="post-cover-wrap"><img class="post-cover" src="${coverImage}" alt="${title}" loading="eager" fetchpriority="high" /></div>`
            : ""
        }
        <h1>${title}</h1>
        <div class="post-meta-row">
          <p class="post-meta">${formatDate(dateValue)} / ${readingTime} / ${author} / ${category}</p>
          <button type="button" class="share-button haptic-target" id="shareLinkButton">Share link</button>
        </div>
        <p class="post-excerpt">${excerpt}</p>
      </header>
      <section class="post-content page-reveal delayed">${contentHtml}</section>
      <div class="post-back"><a href="./blog.html" class="back-link haptic-target">Back to all posts</a></div>
    `;

    const shareButton = document.getElementById("shareLinkButton");
    if (shareButton) {
      shareButton.addEventListener("click", async () => {
        try {
          await copyToClipboard(window.location.href);
          shareButton.textContent = "Copied";
          setTimeout(() => {
            shareButton.textContent = "Share link";
          }, 1200);
        } catch (error) {
          console.error(error);
          shareButton.textContent = "Copy failed";
          setTimeout(() => {
            shareButton.textContent = "Share link";
          }, 1200);
        }
      });
    }
  }

  async function boot() {
    setupPageNavigationAnimation();
    bindGlobalHaptics();
    bindNavPressEffect();
    startISTClock();
    initLeadChatbot();

    const page = document.body.dataset.page;
    if (page === "blog") await initBlogPage();
    if (page === "post") await initPostPage();
  }

  boot().catch((error) => {
    console.error(error);
  });
})();
