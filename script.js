const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle?.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

const partnersDropdown = document.getElementById("partnersDropdown");
const partnersToggle = document.getElementById("partnersToggle");

partnersToggle?.addEventListener("click", (event) => {
  event.stopPropagation();
  const open = partnersDropdown.classList.toggle("open");
  partnersToggle.setAttribute("aria-expanded", String(open));
});

document.addEventListener("click", (event) => {
  if (partnersDropdown && !partnersDropdown.contains(event.target)) {
    partnersDropdown.classList.remove("open");
    partnersToggle?.setAttribute("aria-expanded", "false");
  }
});

document.querySelectorAll(".main-nav a").forEach(a => {
  a.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const filters = document.querySelectorAll(".filter");
const courseCards = document.querySelectorAll(".course-card");

filters.forEach(filter => {
  filter.addEventListener("click", () => {
    filters.forEach(f => f.classList.remove("active"));
    filter.classList.add("active");
    const selected = filter.dataset.filter;

    courseCards.forEach(card => {
      const show = selected === "all" || card.dataset.category === selected;
      card.classList.toggle("hidden", !show);
    });
  });
});

const descriptions = {
  "Beginner Tier 1 — Introductory Course": "Start your CancerZ journey with the essential foundations of cancer biology, terminology, and scientific thinking.",
  "Intermediate — Level 2 Course": "Build deeper scientific understanding through applied concepts, case-based learning, and stronger research skills.",
  "Professional / Expert Level Course": "Move into advanced cancer science with professional-level concepts, analytical thinking, and research-oriented practice.",
  "Cancer Biologist Level + Mentorship": "Reach the highest CancerZ level with advanced scientific development, guided mentorship, and career-focused direction."
};

const modal = document.getElementById("courseModal");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalEnroll = document.getElementById("modalEnroll");

function openCourse(name) {
  modalTitle.textContent = name;
  modalDescription.textContent = descriptions[name] || "A practical online learning experience from CancerZ Academy.";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeCourse() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-course]").forEach(button => {
  button.addEventListener("click", () => openCourse(button.dataset.course));
});

document.querySelectorAll("[data-close-modal]").forEach(el => {
  el.addEventListener("click", closeCourse);
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeCourse();
});

modalEnroll?.addEventListener("click", () => {
  closeCourse();
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
});

const signup = document.getElementById("signupForm");
const message = document.getElementById("formMessage");

signup?.addEventListener("submit", e => {
  e.preventDefault();
  message.textContent = "Thanks — you're on the list. This demo form is ready to connect to your email platform.";
  signup.reset();
});


// ---------- Cancer Biology webinar library ----------
const webinarModal = document.getElementById("webinarModal");
const webinarList = document.getElementById("webinarList");
const webinarInput = document.getElementById("webinarVideoInput");
const webinarPlayer = document.getElementById("webinarPlayer");
const trackCard = document.querySelector('[data-track="Cancer Biology"]');

const defaultWebinar = {
  title: "Introduction to Cancer Biology",
  category: "CANCER BIOLOGY",
  description: "Upload your first webinar video to replace this demo item."
};

function openWebinars() {
  webinarModal?.classList.add("open");
  webinarModal?.setAttribute("aria-hidden", "false");
}

function closeWebinars() {
  webinarModal?.classList.remove("open");
  webinarModal?.setAttribute("aria-hidden", "true");
  if (webinarPlayer) {
    webinarPlayer.pause();
    webinarPlayer.removeAttribute("src");
    webinarPlayer.hidden = true;
    webinarPlayer.load();
  }
}

trackCard?.addEventListener("click", (event) => {
  if (event.target.closest("button") || event.currentTarget === trackCard) {
    openWebinars();
  }
});

trackCard?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openWebinars();
  }
});

document.querySelectorAll("[data-close-webinar]").forEach(el => {
  el.addEventListener("click", closeWebinars);
});

function renderUploadedWebinar(file) {
  const url = URL.createObjectURL(file);

  webinarList.innerHTML = `
    <article class="webinar-item webinar-uploaded">
      <div class="webinar-thumbnail">
        <span>UPLOADED</span>
      </div>
      <div class="webinar-info">
        <div class="webinar-topline">
          <span class="pill teal">WEBINAR</span>
          <span>${Math.max(1, Math.round(file.size / 1024 / 1024))} MB</span>
        </div>
        <h3>${file.name.replace(/[<>&"]/g, "")}</h3>
        <p>Your uploaded webinar is ready to watch.</p>
        <button class="text-btn play-uploaded-btn" type="button">Watch webinar →</button>
      </div>
    </article>
  `;

  const playButton = webinarList.querySelector(".play-uploaded-btn");
  playButton?.addEventListener("click", () => {
    webinarPlayer.hidden = false;
    webinarPlayer.src = url;
    webinarPlayer.play().catch(() => {});
  });
}

webinarInput?.addEventListener("change", () => {
  const file = webinarInput.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("video/")) {
    alert("Please choose a video file.");
    webinarInput.value = "";
    return;
  }

  renderUploadedWebinar(file);
  webinarPlayer.hidden = false;
  webinarPlayer.src = URL.createObjectURL(file);
  webinarPlayer.load();
});

document.querySelector(".demo-webinar-btn")?.addEventListener("click", () => {
  if (!webinarPlayer) return;
  webinarPlayer.hidden = false;
  webinarPlayer.removeAttribute("src");
  webinarPlayer.poster = "";
  alert("This is a demo webinar card. Use “+ Upload webinar” to add your real video.");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeWebinars();
});


/* ---------- Live Supabase webinar library ---------- */
async function loadLiveWebinars(){
  try{
    if(!window.supabase || !window.CANCERZ_SUPABASE || !window.CANCERZ_SUPABASE.PUBLISHABLE_KEY ||
       window.CANCERZ_SUPABASE.PUBLISHABLE_KEY==="PASTE_YOUR_PUBLIC_SUPABASE_KEY_HERE") return;
    const sb=window.supabase.createClient(window.CANCERZ_SUPABASE.URL,window.CANCERZ_SUPABASE.PUBLISHABLE_KEY);
    const {data,error}=await sb.from("webinars").select("id,title,category,description,video_url,thumbnail_url,created_at").eq("status","published").order("created_at",{ascending:false});
    if(error) return;
    if(!webinarList) return;
    if(!data || data.length===0) return;
    webinarList.innerHTML=data.map(w=>`
      <article class="webinar-item">
        <div class="webinar-thumbnail ${w.thumbnail_url ? "has-thumbnail" : "webinar-gradient"}">
          ${w.thumbnail_url ? `<img src="${w.thumbnail_url}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:14px">` : "<span>WEBINAR</span>"}
        </div>
        <div class="webinar-info">
          <div class="webinar-topline">
            <span class="pill teal">${w.category || "WEBINAR"}</span>
            <span>Replay</span>
          </div>
          <h3>${String(w.title||"Webinar").replace(/[&<>"']/g,"")}</h3>
          <p>${String(w.description||"").replace(/[&<>"']/g,"")}</p>
          <button class="text-btn live-watch-btn" type="button" data-video="${w.video_url||""}">Watch webinar →</button>
        </div>
      </article>`).join("");
    webinarList.querySelectorAll(".live-watch-btn").forEach(btn=>{
      btn.addEventListener("click",()=>{
        if(!btn.dataset.video) return;
        webinarPlayer.hidden=false;
        webinarPlayer.src=btn.dataset.video;
        webinarPlayer.load();
        webinarPlayer.play().catch(()=>{});
      });
    });
  }catch(e){
    console.warn("Live webinar loading skipped.",e);
  }
}
loadLiveWebinars();


/* ---------- Prof. Hussein Sabit profile ---------- */
const sabitModal = document.getElementById("sabitModal");
const sabitTrigger = document.getElementById("sabitTrigger");

function openSabitProfile(){
  sabitModal?.classList.add("open");
  sabitModal?.setAttribute("aria-hidden","false");
}
function closeSabitProfile(){
  sabitModal?.classList.remove("open");
  sabitModal?.setAttribute("aria-hidden","true");
}
sabitTrigger?.addEventListener("click", openSabitProfile);
document.querySelectorAll("[data-close-sabit]").forEach(el=>el.addEventListener("click", closeSabitProfile));
document.addEventListener("keydown", e=>{
  if(e.key==="Escape") closeSabitProfile();
});




/* ---------- Early Bird course pre-registration ---------- */
const earlyBirdForm = document.getElementById("earlyBirdForm");
const earlyBirdMessage = document.getElementById("earlyBirdMessage");

earlyBirdForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("earlyBirdName")?.value.trim() || "";
  const phone = document.getElementById("earlyBirdPhone")?.value.trim() || "";
  if (!name || !phone) {
    earlyBirdMessage.textContent = "Please enter your full name and mobile number to continue.";
    return;
  }
  earlyBirdMessage.textContent = "Thank you. Opening the official registration form — please complete and submit it to finish your application.";
  window.location.assign("https://forms.gle/BvA44nVjgEiyUmSMA");
});


/* ---------- CancerZ AI course assistant ---------- */
(() => {
  const widget = document.getElementById("czChatWidget");
  const launcher = document.getElementById("czChatLauncher");
  const close = document.getElementById("czChatClose");
  const panel = document.getElementById("czChatPanel");
  const form = document.getElementById("czChatForm");
  const input = document.getElementById("czChatInput");
  const messages = document.getElementById("czChatMessages");
  const send = document.getElementById("czChatSend");
  if (!widget || !form || !input || !messages) return;

  const toggle = (open) => {
    widget.classList.toggle("open", open);
    launcher?.setAttribute("aria-expanded", String(open));
    panel?.setAttribute("aria-hidden", String(!open));
    if (open) setTimeout(() => input.focus(), 80);
  };
  launcher?.addEventListener("click", () => toggle(!widget.classList.contains("open")));
  close?.addEventListener("click", () => toggle(false));

  function addMessage(text, role) {
    const bubble = document.createElement("div");
    bubble.className = "cz-chat-message " + role;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || send.disabled) return;
    addMessage(message, "user");
    input.value = "";
    input.style.height = "42px";
    send.disabled = true;
    const typing = addMessage("Thinking…", "assistant typing");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      const data = await response.json().catch(() => ({}));
      typing.remove();
      if (!response.ok && !data.reply) throw new Error("Chat service unavailable");
      addMessage(data.reply || "Please try again or contact us on WhatsApp: https://wa.me/201013949760", "assistant");
    } catch (error) {
      typing.remove();
      addMessage("The assistant is temporarily unavailable. Please contact us on WhatsApp: https://wa.me/201013949760", "assistant");
    } finally {
      send.disabled = false;
      input.focus();
    }
  });

  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 100) + "px";
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
})();


/* ---------- 2027 CancerZ New Year gift box ---------- */
(() => {
  const storageKey = "cancerz_2027_new_year_gift_v1";
  const box = document.getElementById("giftBox");
  const openButton = document.getElementById("newYearOpen");
  const result = document.getElementById("newYearResult");
  const prizeTitle = document.getElementById("newYearPrize");
  const claimMessage = document.getElementById("newYearClaimMessage");
  const copyButton = document.getElementById("copyNewYearPrize");
  const whatsappLink = document.getElementById("whatsappNewYearPrize");
  const note = document.getElementById("newYearNote");
  if (!box || !openButton || !result || !claimMessage) return;

  const prizes = [
    { title: "10% Discount", message: "I opened the 2027 CancerZ New Year gift box and received a 10% discount." },
    { title: "20% Discount", message: "I opened the 2027 CancerZ New Year gift box and received a 20% discount." },
    { title: "Free Mentoring Session", message: "I opened the 2027 CancerZ New Year gift box and received a free mentoring session after completing the course." }
  ];

  function showPrize(prize) {
    prizeTitle.textContent = prize.title;
    const message = "Hello CancerZ! " + prize.message + " I'd like to know how I can apply/redeem this gift. Please confirm the details. Thank you!";
    claimMessage.value = message;
    whatsappLink.href = "https://wa.me/201013949760?text=" + encodeURIComponent(message);
    result.hidden = false;
    box.classList.add("opened");
    box.disabled = true;
    openButton.disabled = true;
    openButton.textContent = "Gift opened";
    note.textContent = "Your gift has been saved on this browser. You can copy or send your claim message below.";
  }

  let savedPrize = null;
  try { savedPrize = localStorage.getItem(storageKey); } catch (error) {}
  if (savedPrize) {
    try {
      const prize = JSON.parse(savedPrize);
      if (prizes.some(item => item.title === prize.title)) showPrize(prize);
    } catch (error) {}
  }

  function openGift() {
    if (savedPrize || box.disabled) return;
    const prize = prizes[Math.floor(Math.random() * prizes.length)];
    try { localStorage.setItem(storageKey, JSON.stringify(prize)); } catch (error) {}
    savedPrize = prize;
    box.classList.add("opening");
    openButton.disabled = true;
    box.disabled = true;
    window.setTimeout(() => showPrize(prize), 450);
  }
  box.addEventListener("click", openGift);
  openButton.addEventListener("click", openGift);

  copyButton?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(claimMessage.value);
      copyButton.textContent = "Copied!";
      window.setTimeout(() => { copyButton.textContent = "Copy message"; }, 1800);
    } catch (error) {
      claimMessage.focus();
      claimMessage.select();
      try { document.execCommand("copy"); copyButton.textContent = "Copied!"; }
      catch (copyError) { copyButton.textContent = "Select and copy"; }
    }
  });
})();
