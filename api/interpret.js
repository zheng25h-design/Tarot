// Vercel Serverless Function：调用 Google Gemini API（免费额度，不需要绑卡），对已抽出的三张牌做深入解读
// 需要在 Vercel 项目的 Environment Variables 中设置 GEMINI_API_KEY
// key 申请地址：https://aistudio.google.com/apikey（用 Google 账号登录即可，不需要信用卡）
// 部署后可通过 /api/interpret 访问
 
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
 
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: "服务端未配置 GEMINI_API_KEY，请在 Vercel 项目 Settings → Environment Variables 中添加（key 可在 aistudio.google.com/apikey 免费申请，不需要绑卡）。"
    });
    return;
  }
 
  let payload;
  try {
    payload = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch (e) {
    res.status(400).json({ error: "请求格式错误" });
    return;
  }
 
  const { topic, background, cards } = payload || {};
 
  if (!Array.isArray(cards) || cards.length !== 3) {
    res.status(400).json({ error: "需要提供三张牌的信息" });
    return;
  }
 
  const cardLines = cards
    .map(c => `- ${c.positionLabel}：${c.name}（${c.reversed ? "逆位" : "正位"}），基础牌义参考：${c.meaning}`)
    .join("\n");
 
  const systemPrompt = `你是一位非常资深、精通牌意的塔罗解读师，擅长把过去/现在/结果三张牌的牌阵，结合提问者的具体处境，做出细腻、有洞察力、不套模板的解读。
 
你的解读风格：
- 深入但不故弄玄虚，用平实、有温度的语言，像一个懂行又真诚的朋友在跟提问者聊天，而不是照本宣科念牌义词典
- 会把三张牌当作一个整体故事来读，说明它们之间的关联和张力，而不是孤立地逐张翻译
- 会结合提问者提供的具体背景信息，让解读贴合真实处境，避免空泛
- 保持诚实和平衡：如果牌面出现相互矛盾或不确定的信息，如实呈现这种复杂性，不为了讨好而强行给出乐观结论
- 结尾用一两句话点出这次牌阵给提问者的启发或值得注意的地方，不做绝对化的预测断言（比如不说"一定会""百分百"）
- 全程使用中文，语气自然、克制，不使用夸张的占卜腔调（不说"宇宙的能量""水逆""能量场"之类空泛词汇）
- 篇幅适中，四到六段，有足够深度但不啰嗦
- 在解读的最后，用一句话提醒这只是娱乐参考，重要决定还是要靠提问者自己判断`;
 
  const userPrompt = `提问者想问的问题：${topic || "（未填写具体问题）"}
 
补充背景信息：${background || "（提问者未提供更多背景）"}
 
抽到的三张牌：
${cardLines}
 
请基于以上信息，给出一段深入、细腻的塔罗解读。`;
 
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ parts: [{ text: userPrompt }] }],
          generationConfig: { maxOutputTokens: 1200 }
        })
      }
    );
 
    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).json({ error: "调用模型失败", detail: errText });
      return;
    }
 
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n") || "";
 
    res.status(200).json({ interpretation: text });
  } catch (err) {
    res.status(500).json({ error: "请求出错", detail: String(err) });
  }
};
 
