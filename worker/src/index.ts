export interface Env {
  STICKERS_BUCKET: R2Bucket;
  WHATSAPP_VERIFY_TOKEN: string;
  WHATSAPP_ACCESS_TOKEN: string;
  WHATSAPP_PHONE_NUMBER_ID: string;
}

const MAX_STICKER_BYTES = 500 * 1000;

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (const b of bytes) {
    code += chars[b % chars.length];
  }
  return code;
}

function corsHeaders(origin: string | null): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin ?? "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    // 1. Upload sticker from browser and return a 6-char code
    if (url.pathname === "/api/stickers" && request.method === "POST") {
      const body = await request.arrayBuffer();
      if (body.byteLength === 0 || body.byteLength > MAX_STICKER_BYTES) {
        return Response.json(
          { error: "Sticker must be between 1 byte and 500 KB." },
          { status: 400, headers: corsHeaders(origin) }
        );
      }

      const code = generateCode();
      await env.STICKERS_BUCKET.put(`${code}.webp`, body, {
        httpMetadata: { contentType: "image/webp" },
      });

      return Response.json({ code }, { status: 201, headers: corsHeaders(origin) });
    }

    // 2. Serve sticker by code (used by WhatsApp Cloud API to fetch the WebP)
    if (url.pathname.startsWith("/api/stickers/") && request.method === "GET") {
      const code = url.pathname.replace("/api/stickers/", "").toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(code)) {
        return new Response("Invalid code", { status: 400 });
      }
      const obj = await env.STICKERS_BUCKET.get(`${code}.webp`);
      if (!obj) {
        return new Response("Not found", { status: 404 });
      }
      return new Response(obj.body, {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    // 3. Meta WhatsApp Cloud API Webhook Verification
    if (url.pathname === "/webhook" && request.method === "GET") {
      const mode = url.searchParams.get("hub.mode");
      const token = url.searchParams.get("hub.verify_token");
      const challenge = url.searchParams.get("hub.challenge");

      if (mode === "subscribe" && token === env.WHATSAPP_VERIFY_TOKEN && challenge) {
        return new Response(challenge, { status: 200 });
      }
      return new Response("Forbidden", { status: 403 });
    }

    // 4. Meta WhatsApp Cloud API Incoming Message
    if (url.pathname === "/webhook" && request.method === "POST") {
      const payload = (await request.json()) as {
        entry?: Array<{
          changes?: Array<{
            value?: {
              messages?: Array<{
                from: string;
                type: string;
                text?: { body: string };
              }>;
            };
          }>;
        }>;
      };

      const message = payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
      if (!message || message.type !== "text" || !message.text?.body) {
        return new Response("OK", { status: 200 });
      }

      const match = message.text.body.trim().toUpperCase().match(/^STICKER\s+([A-Z0-9]{6})$/);
      if (!match) {
        return new Response("OK", { status: 200 });
      }

      const code = match[1];
      const stickerUrl = `${url.origin}/api/stickers/${code}`;

      await fetch(
        `https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: message.from,
            type: "sticker",
            sticker: { link: stickerUrl },
          }),
        }
      );

      return new Response("OK", { status: 200 });
    }

    return new Response("Not found", { status: 404 });
  },
};
