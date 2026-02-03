import { Hono } from "hono";
import { GoogleGenAI } from "@google/genai";

type Bindings = {
  GEMINI_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

const toBase64 = (bytes: Uint8Array) => {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
};

const fromBase64 = (b64: string) => {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
};

app.post("/process", async (c) => {
  const body = await c.req.parseBody();

  const image = body["image"];
  const prompt = typeof body["prompt"] === "string" ? body["prompt"] : "";

  if (!(image instanceof File)) {
    return c.json({ error: "image (File) is required" }, 400);
  }
  if (!prompt) {
    return c.json({ error: "prompt is required" }, 400);
  }

  const ai = new GoogleGenAI({ apiKey: c.env.GEMINI_API_KEY });

  // File -> base64
  const ab = await image.arrayBuffer();
  const base64Image = toBase64(new Uint8Array(ab));

  //nanoBananaProに画像を送る
  const res = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: [
      { text: prompt },
      {
        inlineData: {
          mimeType: image.type || "image/png",
          data: base64Image,
        },
      },
    ],
  });
  
  // 返ってくる parts の inlineData が画像（公式例と同様）
  const parts = res.candidates?.[0]?.content?.parts ?? [];
  const imgPart = parts.find((p: any) => p.inlineData?.data);

  if (!imgPart) {
    // 画像が返らない場合はテキストを返す（エラー調査用）
    const text = parts.map((p: any) => p.text).filter(Boolean).join("\n");
    return c.json({ error: "no image returned", text }, 502);
  }

  const outB64 = imgPart.inlineData?.data as string;
  const outMime = (imgPart.inlineData?.mimeType as string) || "image/png";
  const outBytes = fromBase64(outB64);

  return new Response(outBytes, {
    headers: { "content-type": outMime, "cache-control": "no-store" },
  });
});

export default { fetch: app.fetch };