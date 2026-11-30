import "./style.css";
import { firebaseConfigured, initializeCipherVeil, askCipherVeil, getAppCheckStatus } from "./firebase.js";

const app = document.querySelector("#app");
let ready = false;
let busy = false;

const paths = {
  shield: '<path d="M12 3 4.5 6v5.2c0 4.4 3.1 7.8 7.5 9.8 4.4-2 7.5-5.4 7.5-9.8V6L12 3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4"/>',
  cloud: '<path d="M7 18a5 5 0 0 1-.6-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7Z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || ""}</svg>`;

function render() {
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#"><span class="brand-mark">${icon("shield")}</span><span>CIPHER<span class="brand-light">VEIL</span><small>HYBRID INTELLIGENCE</small></span></a>
        <div class="top-status"><span class="live-dot"></span><span>${firebaseConfigured ? "SETUP READY" : "SETUP REQUIRED"}</span><span class="version">WEB / CHROME</span></div>
      </header>
      <main>
        <section class="hero">
          <div class="eyebrow"><span class="eyebrow-line"></span> PRIVATE AI. NO COMPROMISE.</div>
          <h1>Think freely.<br><span>Keep control.</span></h1>
          <p class="hero-copy">Smart Hybrid is the default: CipherVeil tries on-device intelligence when your browser supports it, then falls back to cloud AI when needed.</p>
          <div class="trust-row"><span>${icon("lock")} Privacy-aware</span><span>${icon("cpu")} On-device first</span><span>${icon("cloud")} Cloud fallback</span></div>
        </section>
        <section class="workspace">
          <aside class="rail">
            <div class="rail-label">SYSTEM STATUS</div>
            <div class="status-card"><div class="status-head"><span class="status-icon">${icon("cpu")}</span><span class="status-name">ON-DEVICE MODEL</span></div><div class="status-value" id="local-status">Checking browser…</div><div class="status-note" id="local-note">Chrome Desktop 139+ required</div></div>
            <div class="status-card"><div class="status-head"><span class="status-icon cloud">${icon("cloud")}</span><span class="status-name">CLOUD INFERENCE</span></div><div class="status-value" id="cloud-status">${firebaseConfigured ? "Ready to connect" : "Needs setup"}</div><div class="status-note">Firebase AI Logic · Gemini</div></div>
            <div class="status-card"><div class="status-head"><span class="status-icon">${icon("shield")}</span><span class="status-name">APP CHECK</span></div><div class="status-value" id="appcheck-status">Pending</div><div class="status-note">Protection for AI requests</div></div>
            <div class="privacy-note"><span>${icon("lock")}</span><div><strong>Your prompts stay yours.</strong><p>This demo does not save prompt history to a server-side database. Cloud requests are processed by the configured model.</p></div></div>
          </aside>
          <section class="chat-panel">
            <div class="panel-head"><div><div class="panel-kicker">CIPHERVEIL ASSISTANT</div><h2>Your private thinking space</h2></div><span class="mode-pill"><i></i> SMART HYBRID · DEFAULT</span></div>
            <div class="conversation" id="conversation">
              <div class="welcome"><div class="welcome-symbol">${icon("spark")}</div><h3>What’s on your mind?</h3><p>Ask for a summary, a plan, an explanation, or a fresh perspective. Smart Hybrid automatically prefers on-device inference when supported and falls back to cloud inference when needed.</p>
                <div class="suggestions">
                  <button class="suggestion" data-prompt="Explain how to protect my personal information when using AI tools.">Protect my privacy <span>↗</span></button>
                  <button class="suggestion" data-prompt="Turn this idea into a clear, practical three-step action plan: launching a small online business.">Make an action plan <span>↗</span></button>
                  <button class="suggestion" data-prompt="Explain hybrid AI inference in simple language and give one practical example.">Explain hybrid AI <span>↗</span></button>
                </div>
              </div>
            </div>
            <form class="composer" id="prompt-form"><label class="sr-only" for="prompt">Your prompt</label><textarea id="prompt" rows="2" placeholder="Ask CipherVeil anything…" maxlength="4000"></textarea><div class="composer-bottom"><span class="input-hint">Single-turn text inference · Up to 4,000 characters</span><button class="send-btn" id="send-btn" type="submit" ${!firebaseConfigured ? "disabled" : ""}>Send ${icon("arrow")}</button></div></form>
            <div class="panel-foot"><span>POWERED BY FIREBASE AI LOGIC</span><span>SMART HYBRID ROUTING</span></div>
          </section>
        </section>
        <section class="how-it-works"><div class="section-kicker">THE HYBRID ADVANTAGE</div><div class="steps">
          <article><span class="step-number">01</span><h3>Try local first</h3><p>On supported Chrome desktops, Gemini Nano can process text directly on the device.</p></article>
          <article><span class="step-number">02</span><h3>Fall back gracefully</h3><p>If local inference is unavailable, Firebase AI Logic uses the configured cloud model.</p></article>
          <article><span class="step-number">03</span><h3>Show the truth</h3><p>Each answer reports the SDK's actual inference source: on-device or in-cloud.</p></article>
        </div></section>
      </main>
      <footer><span>© 2026 CIPHER VEIL · BUILT BY JOAB PETERS</span><span>PRIVACY IS A FEATURE, NOT A FOOTNOTE.</span></footer>
    </div>`;

  document.querySelectorAll(".suggestion").forEach(button => button.addEventListener("click", () => {
    document.querySelector("#prompt").value = button.dataset.prompt;
    document.querySelector("#prompt").focus();
  }));
  document.querySelector("#prompt-form").addEventListener("submit", sendPrompt);
  updateBrowserStatus();

  if (firebaseConfigured) {
    try {
      initializeCipherVeil();
      ready = true;
      document.querySelector("#cloud-status").textContent = "Connected";
      document.querySelector("#appcheck-status").textContent = getAppCheckStatus();
      document.querySelector("#send-btn").disabled = false;
    } catch (error) {
      document.querySelector("#cloud-status").textContent = "Configuration error";
      showToast(error.message);
    }
  }
}

async function updateBrowserStatus() {
  const status = document.querySelector("#local-status");
  const note = document.querySelector("#local-note");
  if (!("LanguageModel" in self) || !/Chrome\/(1[3-9]\d|[2-9]\d\d)/.test(navigator.userAgent)) {
    status.textContent = "Not available here";
    note.textContent = "Requires Chrome Desktop 139+ and supported hardware";
    return;
  }
  try {
    const availability = await LanguageModel.availability();
    status.textContent = availability === "available" ? "Available" : availability === "downloading" ? "Downloading" : availability;
    note.textContent = availability === "available" ? "Ready for local text inference" : "Local model may need to download";
  } catch {
    status.textContent = "Unavailable";
    note.textContent = "Chrome Prompt API could not be initialized";
  }
}

function appendMessage(role, content, meta = "") {
  const conversation = document.querySelector("#conversation");
  if (conversation.querySelector(".welcome")) conversation.innerHTML = "";
  const node = document.createElement("article");
  node.className = `message ${role}`;
  node.innerHTML = `<div class="message-top"><span>${role === "user" ? "YOU" : "CIPHERVEIL"}</span>${meta ? `<span class="source-tag">${meta}</span>` : ""}</div><div class="message-content"></div>`;
  node.querySelector(".message-content").textContent = content;
  conversation.appendChild(node);
  conversation.scrollTop = conversation.scrollHeight;
  return node;
}

async function sendPrompt(event) {
  event.preventDefault();
  if (busy) return;
  const input = document.querySelector("#prompt");
  const prompt = input.value.trim();
  if (!prompt) return;
  if (!ready) return showToast("Connect Firebase AI Logic first. Follow README.md setup instructions.");

  busy = true;
  input.value = "";
  document.querySelector("#send-btn").disabled = true;
  appendMessage("user", prompt);
  const pending = appendMessage("assistant", "Preparing the best available inference route…", "ROUTING");
  try {
    const result = await askCipherVeil(prompt, progress => {
      pending.querySelector(".message-content").textContent = `Preparing on-device model… ${progress}%`;
    });
    pending.querySelector(".message-content").textContent = result.text;
    const tag = result.source === "ON_DEVICE" ? "ON-DEVICE · PRIVATE" : result.source === "IN_CLOUD" ? "CLOUD · FIREBASE" : "SOURCE UNAVAILABLE";
    pending.querySelector(".source-tag").textContent = tag;
    pending.classList.add(result.source === "ON_DEVICE" ? "local-answer" : "cloud-answer");
  } catch (error) {
    pending.querySelector(".message-content").textContent = `Request failed: ${error.message}\n\nCheck Firebase AI Logic setup, App Check registration, internet connection, and model availability.`;
    pending.querySelector(".source-tag").textContent = "ERROR";
  } finally {
    busy = false;
    document.querySelector("#send-btn").disabled = false;
    input.focus();
  }
}

function showToast(message) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 6000);
}

render();
