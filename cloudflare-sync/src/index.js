const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};
const MAX_PAYLOAD_BYTES = 6 * 1024 * 1024;
const MAX_DEVICES = 8;
const encoder = new TextEncoder();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
    const match = url.pathname.match(/^\/sync\/([A-Za-z0-9_-]{20,32})$/);
    if (!match) return json({ ok: false, error: "not_found" }, 404);
    const roomId = match[1];
    const id = env.TERMOVEX_ROOMS.idFromName(roomId);
    const room = env.TERMOVEX_ROOMS.get(id);
    // Büyük JSON/şifreli veri gövdesini Worker katmanında ayrıştırmadan DO'ya aktar.
    return room.fetch(new Request("https://termovex-room.internal/sync/" + roomId, request));
  }
};

export class TermovexRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
    const url = new URL(request.url);
    const pathMatch = url.pathname.match(/^\/sync\/([A-Za-z0-9_-]{20,32})$/);
    if (!pathMatch) return json({ ok: false, error: "invalid_room" }, 400);
    const routeRoomId = pathMatch[1];
    let raw, body;
    try {
      raw = await request.text();
      if (encoder.encode(raw).byteLength > MAX_PAYLOAD_BYTES + 16 * 1024) return json({ ok: false, error: "request_too_large" }, 413);
      body = JSON.parse(raw);
    } catch { return json({ ok: false, error: "invalid_json" }, 400); }

    if (body?.roomId !== routeRoomId || body?.app !== "TERMOVEX.PRO" ||
        !/^[A-Za-z0-9_-]{40,64}$/.test(body.accessToken || "") ||
        !/^[A-Za-z0-9_-]{8,100}$/.test(body.deviceId || "") || typeof body.payload !== "string") {
      return json({ ok: false, error: "invalid_request" }, 400);
    }
    if (encoder.encode(body.payload).byteLength > MAX_PAYLOAD_BYTES || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(body.payload)) {
      return json({ ok: false, error: "encrypted_payload_too_large_or_invalid" }, 413);
    }

    const accessHash = await sha256Hex(body.accessToken);
    const savedHash = await this.state.storage.get("access_hash");
    if (savedHash && !constantTimeEqual(savedHash, accessHash)) {
      return json({ ok: false, error: "connection_code_invalid" }, 403);
    }
    // İlk geçerli istemci, rastgele ve yüksek entropili işletme erişim anahtarını o oda için kaydeder.
    if (!savedHash) await this.state.storage.put("access_hash", accessHash);

    const snapshotKey = "snapshot:" + body.deviceId;
    const existingKeys = await this.state.storage.list({ prefix: "snapshot:" });
    if (!existingKeys.has(snapshotKey) && existingKeys.size >= MAX_DEVICES) {
      return json({ ok: false, error: "device_limit_reached" }, 429);
    }
    await this.state.storage.put(snapshotKey, body.payload);

    const entries = await this.state.storage.list({ prefix: "snapshot:" });
    const snapshots = [];
    for (const [key, payload] of entries) {
      snapshots.push({ deviceId: key.slice("snapshot:".length), payload });
    }
    return json({ ok: true, snapshots, devices: snapshots.length });
  }
}
