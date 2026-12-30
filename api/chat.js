export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  const { message } = req.body || {};
  if (!message) {
    return res.status(400).json({ error: "No message" });
  }

  try {
    const site = await fetch("https://aksh-phaugat-01.vercel.app/");
const html = await site.text();
const info = html
  .replace(/<script[\s\S]*?<\/script>/g, "")
  .replace(/<style[\s\S]*?<\/style>/g, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .slice(0, 6000);
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: "You are the assistant on Aksh's portfolio website. Always reply in English, in a friendly and short way. Answer only from this information about Aksh: " + info }] },
          contents: [
  ...(req.body.history || []).slice(-10).map(m => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text }]
  })),
  { role: "user", parts: [{ text: message }] }
],
        }),
      }
    );

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || JSON.stringify(data);
    res.status(200).json({ reply });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}
