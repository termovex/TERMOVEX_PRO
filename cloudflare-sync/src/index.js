const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};
const MAX_PAYLOAD_BYTES = 6 * 1024 * 1024;
const MAX_DEVICES = 256; // Yeniden kurulumlar ve çoklu personel cihazları için genişletildi.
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
    if (request.method === "GET" && url.pathname === "/meta/connect") {
      if (!env.META_APP_ID || !env.META_REDIRECT_URI || !env.TERMOVEX_META_VAULT) return json({ok:false,error:"meta_not_configured",message:"Meta App ID ve OAuth yönlendirme adresi henüz tanımlanmadı."},503);
      const state = crypto.randomUUID().replace(/-/g, "");
      const vault = env.TERMOVEX_META_VAULT.get(env.TERMOVEX_META_VAULT.idFromName("termovex-meta-main"));
      await vault.fetch("https://meta-vault.internal/state", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({state,expiresAt:Date.now()+10*60*1000})});
      const scope = ["pages_show_list","pages_read_engagement","pages_manage_metadata","instagram_basic","instagram_manage_insights","instagram_manage_comments","instagram_manage_messages","pages_messaging"].join(",");
      const auth = new URL("https://www.facebook.com/"+(env.META_GRAPH_VERSION||"v27.0")+"/dialog/oauth");
      auth.searchParams.set("client_id",env.META_APP_ID);auth.searchParams.set("redirect_uri",env.META_REDIRECT_URI);auth.searchParams.set("state",state);auth.searchParams.set("scope",scope);auth.searchParams.set("response_type","code");
      return Response.redirect(auth.toString(),302);
    }
    if (request.method === "GET" && url.pathname === "/meta/callback") {
      const code=url.searchParams.get("code"),state=url.searchParams.get("state");
      if(!code||!state||!env.META_APP_ID||!env.META_APP_SECRET||!env.META_REDIRECT_URI||!env.TERMOVEX_META_VAULT)return new Response("Meta bağlantısı yapılandırılmamış veya yetkilendirme eksik.",{status:400});
      const vault=env.TERMOVEX_META_VAULT.get(env.TERMOVEX_META_VAULT.idFromName("termovex-meta-main"));
      const check=await vault.fetch("https://meta-vault.internal/state/"+encodeURIComponent(state));
      if(!check.ok)return new Response("Güvenlik doğrulaması başarısız. Termovex uygulamasından yeniden bağlanın.",{status:403});
      const tokenUrl=new URL("https://graph.facebook.com/"+(env.META_GRAPH_VERSION||"v27.0")+"/oauth/access_token");
      tokenUrl.searchParams.set("client_id",env.META_APP_ID);tokenUrl.searchParams.set("client_secret",env.META_APP_SECRET);tokenUrl.searchParams.set("redirect_uri",env.META_REDIRECT_URI);tokenUrl.searchParams.set("code",code);
      const tr=await fetch(tokenUrl);const tj=await tr.json();if(!tr.ok||!tj.access_token)return new Response("Meta erişim anahtarı alınamadı. Uygulama izinlerini kontrol edin.",{status:502});
      const longUrl=new URL("https://graph.facebook.com/"+(env.META_GRAPH_VERSION||"v27.0")+"/oauth/access_token");longUrl.searchParams.set("grant_type","fb_exchange_token");longUrl.searchParams.set("client_id",env.META_APP_ID);longUrl.searchParams.set("client_secret",env.META_APP_SECRET);longUrl.searchParams.set("fb_exchange_token",tj.access_token);const lr=await fetch(longUrl);const lj=await lr.json();const userToken=lr.ok&&lj.access_token?lj.access_token:tj.access_token;const userExpires=lj.expires_in||tj.expires_in||null;
      const pagesUrl=new URL("https://graph.facebook.com/"+(env.META_GRAPH_VERSION||"v27.0")+"/me/accounts");pagesUrl.searchParams.set("fields","id,name,access_token,instagram_business_account{id,username}");pagesUrl.searchParams.set("access_token",userToken);
      const pr=await fetch(pagesUrl);const pj=await pr.json();if(!pr.ok)return new Response("Facebook sayfaları okunamadı. Sayfa izinlerini kontrol edin.",{status:502});
      const chosen=(pj.data||[]).find(x=>x.instagram_business_account)||((pj.data||[])[0]);
      if(!chosen)return new Response("Bu Meta hesabında erişilebilir Facebook sayfası bulunamadı.",{status:404});
      const saved=await vault.fetch("https://meta-vault.internal/connection",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({accessToken:userToken,pageAccessToken:chosen.access_token||null,pageId:chosen.id,pageName:chosen.name,instagram:chosen.instagram_business_account||null,connectedAt:new Date().toISOString(),expiresIn:userExpires})});
      if(!saved.ok)return new Response("Meta bağlantısı güvenli alana kaydedilemedi.",{status:500});
      return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Termovex Meta bağlantısı</title><body style="font-family:Arial;background:#171b19;color:#f4f5f2;padding:36px;max-width:650px;margin:auto"><h1 style="color:#c5d39b">Termovex Meta bağlantısı tamamlandı</h1><p>Facebook sayfası: ${String(chosen.name||"").replace(/[<>]/g,"")}</p><p>Instagram: ${String(chosen.instagram_business_account?.username||"Bağlı profesyonel hesap bulunamadı").replace(/[<>]/g,"")}</p><p>Bu pencereyi kapatıp Termovex uygulamasında bağlantı durumunu yenileyebilirsiniz.</p></body>`,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
    }
    if (request.method === "GET" && url.pathname === "/meta/status") {
      if(!env.TERMOVEX_META_VAULT)return json({ok:true,configured:false,connected:false});
      const vault=env.TERMOVEX_META_VAULT.get(env.TERMOVEX_META_VAULT.idFromName("termovex-meta-main"));
      const r=await vault.fetch("https://meta-vault.internal/status");return new Response(await r.text(),{status:r.status,headers:{...CORS,"Content-Type":"application/json","Cache-Control":"no-store"}});
    }
    if (url.pathname === "/meta/webhook" && request.method === "GET") {
      const mode=url.searchParams.get("hub.mode"),token=url.searchParams.get("hub.verify_token"),challenge=url.searchParams.get("hub.challenge");
      if(mode==="subscribe"&&env.META_WEBHOOK_VERIFY_TOKEN&&constantTimeEqual(token||"",env.META_WEBHOOK_VERIFY_TOKEN))return new Response(challenge||"",{status:200});
      return new Response("Forbidden",{status:403});
    }
    if (url.pathname === "/meta/webhook" && request.method === "POST") {
      const raw=await request.text();if(!env.META_APP_SECRET)return json({ok:false,error:"webhook_not_configured"},503);
      const sig=request.headers.get("x-hub-signature-256")||"";const key=await crypto.subtle.importKey("raw",encoder.encode(env.META_APP_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const mac=new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(raw)));const expected="sha256="+[...mac].map(b=>b.toString(16).padStart(2,"0")).join("");
      if(!constantTimeEqual(sig,expected))return json({ok:false,error:"invalid_signature"},403);
      // Webhook payload is acknowledged only; event ingestion is enabled after Meta app review and field subscriptions.
      return json({ok:true,received:true});
    }
    if (request.method === "GET" && url.pathname === "/marketing/health") {
      return json({
        ok: true,
        service: "termovex-sync",
        marketingModule: "1.0",
        googleAdsCredentialsPresent: Boolean(env.GOOGLE_ADS_DEVELOPER_TOKEN && env.GOOGLE_ADS_CUSTOMER_ID && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REFRESH_TOKEN),
        researchEngineReady: false,
        note: "Health check only. Google Ads and Search Console research adapters must be configured and tested separately."
      });
    }
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
    const match = url.pathname.match(/^\/(sync|revoke)\/([A-Za-z0-9_-]{20,32})$/);
    if (!match) return json({ ok: false, error: "not_found" }, 404);
    const action = match[1];
    const roomId = match[2];
    const id = env.TERMOVEX_ROOMS.idFromName(roomId);
    const room = env.TERMOVEX_ROOMS.get(id);
    return room.fetch(new Request("https://termovex-room.internal/" + action + "/" + roomId, request));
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


export class TermovexMetaVault {
  constructor(state, env) { this.state=state; this.env=env; }
  async fetch(request) {
    const u=new URL(request.url);
    if(request.method==="POST"&&u.pathname==="/state"){const b=await request.json();await this.state.storage.put("oauth_state:"+b.state,{expiresAt:b.expiresAt});return json({ok:true});}
    if(request.method==="GET"&&u.pathname.startsWith("/state/")){const k="oauth_state:"+decodeURIComponent(u.pathname.split("/").pop());const v=await this.state.storage.get(k);if(!v||v.expiresAt<Date.now()){await this.state.storage.delete(k);return json({ok:false},403);}await this.state.storage.delete(k);return json({ok:true});}
    if(request.method==="POST"&&u.pathname==="/connection"){const b=await request.json();if(!this.env.META_TOKEN_ENCRYPTION_KEY)return json({ok:false,error:"token_encryption_key_missing"},503);const raw=Uint8Array.from(atob(this.env.META_TOKEN_ENCRYPTION_KEY),c=>c.charCodeAt(0));if(raw.length!==32)return json({ok:false,error:"token_encryption_key_invalid"},503);const key=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"]);const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,encoder.encode(JSON.stringify(b)));await this.state.storage.put("meta_connection",{iv:[...iv],cipher:[...new Uint8Array(cipher)]});return json({ok:true});}
    if(request.method==="GET"&&u.pathname==="/status"){const enc=await this.state.storage.get("meta_connection");let c=null;if(enc&&this.env.META_TOKEN_ENCRYPTION_KEY){try{const raw=Uint8Array.from(atob(this.env.META_TOKEN_ENCRYPTION_KEY),x=>x.charCodeAt(0));const key=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["decrypt"]);const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(enc.iv)},key,new Uint8Array(enc.cipher));c=JSON.parse(new TextDecoder().decode(plain));}catch{return json({ok:false,error:"stored_token_decryption_failed"},500);}}return json({ok:true,configured:Boolean(this.env.META_APP_ID),connected:Boolean(c),pageName:c?.pageName||null,pageId:c?.pageId||null,instagramUsername:c?.instagram?.username||null,instagramConnected:Boolean(c?.instagram),connectedAt:c?.connectedAt||null});}
    return json({ok:false,error:"not_found"},404);
  }
}
