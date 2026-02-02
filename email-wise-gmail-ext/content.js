// EmailWise Assist – Gmail Sidebar Injector
(() => {
  const LOVABLE_URL = "https://email-wise-assist.lovable.app";
  const SIDEBAR_ID = "emailwise-sidebar";

  function getOpenEmail() {
    // Gmail DOM is unstable – try multiple selectors
    const bodyEl =
      document.querySelector("div.a3s.aiL") ||
      document.querySelector("div.a3s.aXjCH") ||
      document.querySelector("div[role='listitem'] div.a3s");

    const subjectEl =
      document.querySelector("h2.hP") || // opened email subject
      document.querySelector("span.bog"); // fallback

    const subject = subjectEl ? subjectEl.innerText.trim() : "";
    const body = bodyEl ? bodyEl.innerText.trim() : "";

    if (!subject && !body) return null;

    return {
      subject,
      body,
      raw: `Subject: ${subject}\n\n${body}`.trim()
    };
  }

  function ensureSidebar() {
    if (document.getElementById(SIDEBAR_ID)) return;

    const sidebar = document.createElement("div");
    sidebar.id = SIDEBAR_ID;
    sidebar.innerHTML = `
      <div id="emailwise-header">
        <span>EmailWise Assist</span>
        <button id="emailwise-close" title="Close">×</button>
      </div>
      <iframe
        id="emailwise-frame"
        src="${LOVABLE_URL}"
        allow="clipboard-read; clipboard-write"
      ></iframe>
    `;

    document.body.appendChild(sidebar);

    // Close button
    sidebar.querySelector("#emailwise-close").onclick = () => sidebar.remove();

    const frame = sidebar.querySelector("#emailwise-frame");

    // Send email context to Lovable every 2s
    setInterval(() => {
      const email = getOpenEmail();
      if (!email) return;

      frame.contentWindow?.postMessage(
        { type: "GMAIL_EMAIL_CONTEXT", payload: email },
        "*"
      );
    }, 2000);

    // Listen for commands from Lovable (insert draft)
    window.addEventListener("message", (event) => {
      const msg = event.data;
      if (!msg || !msg.type) return;

      if (msg.type === "INSERT_GMAIL_DRAFT" && typeof msg.payload?.text === "string") {
        insertIntoDraft(msg.payload.text);
      }
    });
  }

  function findDraftBox() {
    const boxes = Array.from(
      document.querySelectorAll("div[role='textbox'][aria-label]")
    );
    return boxes.find((b) => b.offsetParent !== null);
  }

  function insertIntoDraft(text) {
    const box = findDraftBox();
    if (!box) return;

    box.focus();
    document.execCommand("insertText", false, text);
  }

  // Init
  ensureSidebar();
})();
