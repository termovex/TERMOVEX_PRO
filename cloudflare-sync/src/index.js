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

function decodeStaffPasswordHash(value) {
  // Eski/yenilenmiş personel kayıtlarında ayraç ve Base64 biçimi farklı
  // gelebilir. Yalnızca 16 bayt salt + 32 bayt SHA-256 özeti kabul edilir.
  let saltPart = "", hashPart = "";
  if (value && typeof value === "object" && !Array.isArray(value)) {
    saltPart = String(value.salt || "");
    hashPart = String(value.hash || value.digest || "");
  } else {
    const raw = String(value || "").trim();
    const parts = raw.split(/[.|:]/);
    if (parts.length !== 2) return null;
    [saltPart, hashPart] = parts;
  }
  const decode = part => {
    const clean = String(part).replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) throw new Error("bad_base64");
    const padded = clean + "=".repeat((4 - clean.length % 4) % 4);
    return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
  };
  try {
    const salt = decode(saltPart), hash = decode(hashPart);
    if (salt.length !== 16 || hash.length !== 32) return null;
    return { salt, hash };
  } catch { return null; }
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

    // Personel girişi: kullanıcı adı/şifre ile tek seferlik eşleştirme profili döndürür.
    if (url.pathname === "/staff/login" || url.pathname === "/staff/change-password") {
      const directory = env.TERMOVEX_STAFF.get(env.TERMOVEX_STAFF.idFromName("termovex-staff-directory"));
      const route = url.pathname.endsWith("change-password") ? "change-password" : "login";
      return directory.fetch(new Request("https://termovex-staff.internal/" + route, request));
    }
    // Personel kaydı/iptali yalnızca ana tabletin ana bağlantı anahtarıyla yapılabilir.
    const adminMatch = url.pathname.match(/^\/staff\/(register|revoke)$/);
    if (adminMatch) {
      let body;
      try { body = await request.clone().json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
      const roomId = String(body.mainRoomId || "");
      if (!/^[A-Za-z0-9_-]{20,32}$/.test(roomId)) return json({ ok: false, error: "invalid_main_room" }, 400);
      const id = env.TERMOVEX_ROOMS.idFromName(roomId);
      const room = env.TERMOVEX_ROOMS.get(id);
      return room.fetch(new Request("https://termovex-room.internal/admin/" + adminMatch[1], {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
      }));
    }

    const match = url.pathname.match(/^\/(sync|revoke)\/([A-Za-z0-9_-]{20,32})$/);
    if (!match) return json({ ok: false, error: "not_found" }, 404);
    const action = match[1];
    const roomId = match[2];
    const id = env.TERMOVEX_ROOMS.idFromName(roomId);
    const room = env.TERMOVEX_ROOMS.get(id);
    return room.fetch(new Request("https://termovex-room.internal/" + action + "/" + roomId, request));
  }
};

// Merkezi personel dizini. Şifreler PBKDF2 özeti olarak saklanır; düz metin saklanmaz.
export class TermovexStaffDirectory {
  constructor(state, env) { this.state = state; this.env = env; }
  async fetch(request) {
    const path = new URL(request.url).pathname;
    let body;
    try { body = await request.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
    const username = String(body.username || "").trim().toLocaleLowerCase("tr-TR");
    if (path === "/change-password") {
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (!/^[a-z0-9._-]{3,40}$/.test(username) || currentPassword.length < 4 || currentPassword.length > 128 || newPassword.length < 8 || newPassword.length > 128) {
        return json({ ok: false, error: "invalid_password_request" }, 400);
      }
      const account = await this.state.storage.get("staff:" + username);
      if (!account) return json({ ok: false, error: "account_not_found" }, 404);
      if (account.active !== true) return json({ ok: false, error: "account_inactive" }, 403);
      const decodedHash = decodeStaffPasswordHash(account.passwordHash);
      if (!decodedHash) return json({ ok: false, error: "password_hash_invalid" }, 409);
      try {
        const salt = decodedHash.salt;
        const expected = decodedHash.hash;
        const oldKey = await crypto.subtle.importKey("raw", encoder.encode(currentPassword), "PBKDF2", false, ["deriveBits"]);
        const oldBits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" }, oldKey, 256);
        if (!constantTimeEqual([...new Uint8Array(oldBits)].map(x => String.fromCharCode(x)).join(""), [...expected].map(x => String.fromCharCode(x)).join(""))) {
          return json({ ok: false, error: "current_password_mismatch" }, 401);
        }
        const newSalt = crypto.getRandomValues(new Uint8Array(16));
        const newKey = await crypto.subtle.importKey("raw", encoder.encode(newPassword), "PBKDF2", false, ["deriveBits"]);
        const newBits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: newSalt, iterations: 120000, hash: "SHA-256" }, newKey, 256);
        const toB64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
        account.passwordHash = toB64(newSalt) + "." + toB64(newBits);
        account.updatedAt = Date.now();
        await this.state.storage.put("staff:" + username, account);
        await this.state.storage.delete("login_fail:" + username);
        return json({ ok: true, passwordChanged: true });
      } catch {
        return json({ ok: false, error: "password_change_failed" }, 500);
      }
    }
    if (path === "/login") {
      if (!/^[a-z0-9._-]{3,40}$/.test(username) || String(body.password || "").length < 4 || String(body.password || "").length > 128) return json({ ok: false, error: "invalid_credentials" }, 401);
      const throttleKey = "login_fail:" + username;
      const throttle = await this.state.storage.get(throttleKey) || { count: 0, until: 0 };
      if (Number(throttle.until || 0) > Date.now()) return json({ ok: false, error: "too_many_attempts" }, 429);
      const account = await this.state.storage.get("staff:" + username);
      if (!account) {
        const count = Number(throttle.count || 0) + 1;
        await this.state.storage.put(throttleKey, { count, until: count >= 8 ? Date.now() + 15 * 60 * 1000 : 0 });
        return json({ ok: false, error: "account_not_found" }, 401);
      }
      if (account.active !== true) return json({ ok: false, error: "account_inactive" }, 403);
      const decodedHash = decodeStaffPasswordHash(account.passwordHash);
      if (!decodedHash) return json({ ok: false, error: "password_hash_invalid" }, 401);
      try {
        const salt = decodedHash.salt;
        const expected = decodedHash.hash;
        const key = await crypto.subtle.importKey("raw", encoder.encode(String(body.password || "")), "PBKDF2", false, ["deriveBits"]);
        const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" }, key, 256);
        if (!constantTimeEqual([...new Uint8Array(bits)].map(x => String.fromCharCode(x)).join(""), [...expected].map(x => String.fromCharCode(x)).join(""))) {
          const count = Number(throttle.count || 0) + 1;
          await this.state.storage.put(throttleKey, { count, until: count >= 8 ? Date.now() + 15 * 60 * 1000 : 0 });
          return json({ ok: false, error: "password_mismatch" }, 401);
        }
      } catch {
        const count = Number(throttle.count || 0) + 1;
        await this.state.storage.put(throttleKey, { count, until: count >= 8 ? Date.now() + 15 * 60 * 1000 : 0 });
        return json({ ok: false, error: "password_hash_invalid" }, 401);
      }
      await this.state.storage.delete(throttleKey);
      return json({ ok: true, username, staffKey: account.staffKey, staffName: account.staffName,
        permissions: account.permissions || [], pageActions: account.pageActions || {}, syncCode: account.syncCode });
    }
    if (path === "/register" || path === "/revoke") {
      if (!/^[a-z0-9._-]{3,40}$/.test(username) || typeof body.staffKey !== "string") return json({ ok: false, error: "invalid_account" }, 400);
      if (path === "/revoke") {
        const account = await this.state.storage.get("staff:" + username);
        if (!account) return json({ ok: false, error: "staff_not_found" }, 404);
        account.active = false; await this.state.storage.put("staff:" + username, account);
        return json({ ok: true, revoked: true });
      }
      if (!decodeStaffPasswordHash(body.passwordHash) ||
          !/^TVXNET1\|[A-Za-z0-9_-]{20,32}\|[A-Za-z0-9_-]{40,64}\|[A-Za-z0-9_-]{40,64}$/.test(String(body.syncCode || ""))) {
        return json({ ok: false, error: "invalid_staff_credentials" }, 400);
      }
      const safeActions = {};
      if (body.pageActions && typeof body.pageActions === "object" && !Array.isArray(body.pageActions)) {
        for (const [page, actions] of Object.entries(body.pageActions).slice(0,40)) {
          if (typeof page === "string" && Array.isArray(actions)) safeActions[page.slice(0,80)] = actions.filter(x => ["create","edit","delete"].includes(x)).slice(0,3);
        }
      }
      const account = { username, staffKey: body.staffKey, staffName: String(body.staffName || "Personel").slice(0,100),
        passwordHash: body.passwordHash, syncCode: body.syncCode, permissions: Array.isArray(body.permissions) ? body.permissions.filter(x => typeof x === "string").slice(0,40) : [],
        pageActions: safeActions, active: body.active !== false, updatedAt: Date.now() };
      await this.state.storage.put("staff:" + username, account);
      // Hesap yeniden kaydedildiğinde eski hatalı denemelerden kalan geçici kilidi kaldır.
      await this.state.storage.delete("login_fail:" + username);
      return json({ ok: true, username, active: account.active });
    }
    return json({ ok: false, error: "not_found" }, 404);
  }
}

export class TermovexRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
    const url = new URL(request.url);
    if (url.pathname === "/admin/register" || url.pathname === "/admin/revoke") {
      let adminBody;
      try { adminBody = await request.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
      if (!/^[A-Za-z0-9_-]{40,64}$/.test(adminBody.mainAccessToken || "")) return json({ ok: false, error: "invalid_admin" }, 401);
      const suppliedHash = await sha256Hex(adminBody.mainAccessToken);
      const saved = await this.state.storage.get("access_hash");
      // Ana oda ilk kez personel kaydı için kullanılıyorsa, yüksek entropili
      // ana erişim anahtarı bu Durable Object üzerinde ilk yönetici kanıtı olur.
      if (!saved) await this.state.storage.put("access_hash", suppliedHash);
      else if (!constantTimeEqual(saved, suppliedHash)) return json({ ok: false, error: "invalid_admin" }, 403);
      if (await this.state.storage.get("revoked")) return json({ ok: false, error: "main_connection_revoked" }, 403);
      const directory = this.env.TERMOVEX_STAFF.get(this.env.TERMOVEX_STAFF.idFromName("termovex-staff-directory"));
      const action = url.pathname.endsWith("/register") ? "register" : "revoke";
      const clean = { ...adminBody }; delete clean.mainAccessToken; delete clean.mainRoomId;
      return directory.fetch(new Request("https://termovex-staff.internal/" + action, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(clean) }));
    }
    const pathMatch = url.pathname.match(/^\/(sync|revoke)\/([A-Za-z0-9_-]{20,32})$/);
    if (!pathMatch) return json({ ok: false, error: "invalid_room" }, 400);
    const action = pathMatch[1];
    const routeRoomId = pathMatch[2];
    let raw, body;
    try {
      raw = await request.text();
      if (encoder.encode(raw).byteLength > MAX_PAYLOAD_BYTES + 16 * 1024) return json({ ok: false, error: "request_too_large" }, 413);
      body = JSON.parse(raw);
    } catch { return json({ ok: false, error: "invalid_json" }, 400); }

    if (body?.roomId !== routeRoomId || body?.app !== "TERMOVEX.PRO" ||
        !/^[A-Za-z0-9_-]{40,64}$/.test(body.accessToken || "")) {
      return json({ ok: false, error: "invalid_request" }, 400);
    }
    const accessHash = await sha256Hex(body.accessToken);
    const savedHash = await this.state.storage.get("access_hash");
    if (savedHash && !constantTimeEqual(savedHash, accessHash)) {
      return json({ ok: false, error: "connection_code_invalid" }, 403);
    }
    if (action === "revoke") {
      if (!savedHash) return json({ ok: false, error: "connection_code_not_registered" }, 404);
      await this.state.storage.put("revoked", true);
      const keys = await this.state.storage.list({ prefix: "snapshot:" });
      for (const key of keys.keys()) await this.state.storage.delete(key);
      return json({ ok: true, revoked: true });
    }
    // İlk geçerli istemci yüksek entropili erişim anahtarını odaya kaydeder.
    if (!savedHash) await this.state.storage.put("access_hash", accessHash);
    if (await this.state.storage.get("revoked")) return json({ ok: false, error: "connection_revoked" }, 403);
    if (!/^[A-Za-z0-9_-]{8,100}$/.test(body.deviceId || "") || typeof body.payload !== "string" ||
        !["company", "staff"].includes(body.scope)) {
      return json({ ok: false, error: "invalid_request" }, 400);
    }
    if (encoder.encode(body.payload).byteLength > MAX_PAYLOAD_BYTES || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(body.payload)) {
      return json({ ok: false, error: "encrypted_payload_too_large_or_invalid" }, 413);
    }

    const roomScope = await this.state.storage.get("room_scope");
    const existingSnapshots = await this.state.storage.list({ prefix: "snapshot:" });
    if (!roomScope && existingSnapshots.size > 0) {
      return json({ ok: false, error: "legacy_room_requires_new_pairing" }, 409);
    }
    if (roomScope && roomScope !== body.scope) {
      return json({ ok: false, error: "room_scope_mismatch" }, 403);
    }
    if (!roomScope) await this.state.storage.put("room_scope", body.scope);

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
