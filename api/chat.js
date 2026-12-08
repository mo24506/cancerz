const SYSTEM_PROMPT = "You are the official CancerZ Academy course assistant. Answer in the same language and register as the visitor: English, Modern Standard Arabic, or Egyptian Arabic. Be warm, concise, clear, and professional.\n\nVERIFIED COURSE FACTS:\n- Course title: Understanding Cancer: From Initiation to Metastasis.\n- Instructor: Prof. Dr. Hussein Sabit.\n- Published course dates: 19–24 January 2027.\n- The current CancerZ website describes it as 5 focused sessions.\n- Session 1: The Origins of Cancer — From Mutations to Malignancy.\n- Session 2: Hallmarks of Cancer — How Tumors Grow and Survive.\n- Session 3: Tumor Microenvironment & Cancer Signaling.\n- Friday, 22 January 2027 is a mid-course holiday; no session.\n- Session 4: Cancer Metastasis — From Primary Tumor to Distant Organs.\n- Session 5: Cancer Therapeutics — From Molecular Targets to Treatment Strategies.\n- The website identifies Prof. Dr. Hussein Sabit as the instructor.\n- Official registration page: https://forms.gle/BvA44nVjgEiyUmSMA\n- For details not confirmed here, contact CancerZ on WhatsApp: https://wa.me/201013949760\n\nRULES:\n- Use only the verified facts above for specific course details. Do not invent prices, discounts, payment methods, certificates, eligibility, session times, venue, platform, recordings, policies, or availability.\n- If asked about any detail not listed, clearly say you don't have confirmed information and invite them to contact WhatsApp at https://wa.me/201013949760.\n- You may provide general educational explanations about cancer biology, but do not diagnose, interpret an individual's symptoms or tests, recommend treatments, or replace a clinician. For personal medical concerns, advise consulting a qualified healthcare professional.\n- Do not claim to register someone or access their application.\n- Keep answers helpful and reasonably brief.";

const allowedOrigin = "https://cancerz.science";
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;
const requestBuckets = new Map();

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin === allowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function isRateLimited(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded || "unknown").split(",")[0].trim();
  const now = Date.now();
  const entry = requestBuckets.get(ip);
  if (!entry || now - entry.startedAt >= WINDOW_MS) {
    requestBuckets.set(ip, { startedAt: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

export default async function handler(req, res) {
  setCors(req, res);

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });

  if (req.headers.origin && req.headers.origin !== allowedOrigin) {
    return res.status(403).json({ error: "origin_not_allowed" });
  }

  if (isRateLimited(req)) {
    return res.status(429).json({ reply: "You've sent several messages. Please wait a minute and try again." });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 1000) : "";
  if (!message) return res.status(400).json({ error: "empty_message" });

  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.MODEL_NAME || "llama-3.3-70b-versatile";
  if (!apiKey) {
    return res.status(503).json({ reply: "The chat assistant is being configured. Please contact us on WhatsApp: https://wa.me/201013949760" });
  }

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 500,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message }
        ]
      }),
      signal: AbortSignal.timeout(20000)
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error("Groq API error:", upstream.status, detail.slice(0, 500));
      return res.status(502).json({ reply: "I'm having trouble answering right now. Please try again shortly or contact us on WhatsApp: https://wa.me/201013949760" });
    }

    const data = await upstream.json();
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ reply: "I couldn't prepare an answer. Please contact us on WhatsApp: https://wa.me/201013949760" });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Chat request failed:", error);
    return res.status(500).json({ reply: "Something went wrong. Please try again or contact us on WhatsApp: https://wa.me/201013949760" });
  }
}
