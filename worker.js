// Cloudflare Worker: keep GEMINI_API_KEY as a secret; never put it in index.html.
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return reply({ error: "Use POST." }, 405, cors);
    if (!env.GEMINI_API_KEY) return reply({ error: "Worker chưa được cấu hình GEMINI_API_KEY." }, 500, cors);
    try {
      const body = await request.json();
      const character = body.character || {};
      const history = Array.isArray(body.history) ? body.history.slice(-24) : [];
      const contents = history.map(m => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: String(m.text || "").slice(0, 6000) }]
      }));
      const system = [
        `Bạn đang nhập vai nhân vật hư cấu ${character.name || "NPC"} trong một câu chuyện tương tác bằng tiếng Việt.`,
        character.persona || "",
        "QUY TẮC: Viết văn xuôi fanfiction tự nhiên, giàu không khí và tương tác; đan xen lời thoại, hành động, biểu cảm và nội tâm vừa phải. Không viết thay lời thoại, hành động, suy nghĩ, cảm xúc hoặc quyết định của người dùng. Không tự kết thúc cảnh quá sớm; tạo điểm mở tự nhiên để người dùng phản hồi. Giữ nhất quán các chi tiết trong lịch sử. Nếu cùng tuổi, xưng cậu-tớ khi phù hợp. Nội dung thân thiện, phù hợp tuổi teen; không tình dục hóa nhân vật vị thành niên."
      ].filter(Boolean).join("\n\n");
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { temperature: 0.9, maxOutputTokens: 900 }
        })
      });
      const data = await response.json();
      if (!response.ok) return reply({ error: data.error?.message || "Gemini API error" }, response.status, cors);
      const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
      return reply({ reply: text || "Tớ chưa nghĩ ra câu trả lời." }, 200, cors);
    } catch (e) {
      return reply({ error: e.message || "Bad request" }, 400, cors);
    }
  }
};
function reply(data, status, cors) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}