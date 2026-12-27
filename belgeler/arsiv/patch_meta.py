from pathlib import Path
p=Path('/mnt/data/termovex_meta_prep/cloudflare-sync/src/index.js')
s=p.read_text()
s=s.replace('"Access-Control-Allow-Methods": "POST, OPTIONS",','"Access-Control-Allow-Methods": "GET, POST, OPTIONS",')
s=s.replace('''    if (request.method === "GET" && url.pathname === "/marketing/health") {''','''    if (request.method === "GET" && url.pathname === "/meta/connect") {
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
      const pagesUrl=new URL("https://graph.facebook.com/"+(env.META_GRAPH_VERSION||"v27.0")+"/me/accounts");pagesUrl.searchParams.set("fields","id,name,access_token,instagram_business_account{id,username}");pagesUrl.searchParams.set("access_token",tj.access_token);
      const pr=await fetch(pagesUrl);const pj=await pr.json();if(!pr.ok)return new Response("Facebook sayfaları okunamadı. Sayfa izinlerini kontrol edin.",{status:502});
      const chosen=(pj.data||[]).find(x=>x.instagram_business_account)||((pj.data||[])[0]);
      if(!chosen)return new Response("Bu Meta hesabında erişilebilir Facebook sayfası bulunamadı.",{status:404});
      const saved=await vault.fetch("https://meta-vault.internal/connection",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({accessToken:tj.access_token,pageId:chosen.id,pageName:chosen.name,instagram:chosen.instagram_business_account||null,connectedAt:new Date().toISOString(),expiresIn:tj.expires_in||null})});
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
    if (request.method === "GET" && url.pathname === "/marketing/health") {''')
s=s.replace('''    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);''','''    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);''',1)
s += '''\n\nexport class TermovexMetaVault {\n  constructor(state, env) { this.state=state; this.env=env; }\n  async fetch(request) {\n    const u=new URL(request.url);\n    if(request.method==="POST"&&u.pathname==="/state"){const b=await request.json();await this.state.storage.put("oauth_state:"+b.state,{expiresAt:b.expiresAt});return json({ok:true});}\n    if(request.method==="GET"&&u.pathname.startsWith("/state/")){const k="oauth_state:"+decodeURIComponent(u.pathname.split("/").pop());const v=await this.state.storage.get(k);if(!v||v.expiresAt<Date.now()){await this.state.storage.delete(k);return json({ok:false},403);}await this.state.storage.delete(k);return json({ok:true});}\n    if(request.method==="POST"&&u.pathname==="/connection"){const b=await request.json();await this.state.storage.put("meta_connection",b);return json({ok:true});}\n    if(request.method==="GET"&&u.pathname==="/status"){const c=await this.state.storage.get("meta_connection");return json({ok:true,configured:Boolean(this.env.META_APP_ID),connected:Boolean(c),pageName:c?.pageName||null,pageId:c?.pageId||null,instagramUsername:c?.instagram?.username||null,instagramConnected:Boolean(c?.instagram),connectedAt:c?.connectedAt||null});}\n    return json({ok:false,error:"not_found"},404);\n  }\n}\n'''
p.write_text(s)

w=Path('/mnt/data/termovex_meta_prep/cloudflare-sync/wrangler.toml')
t=w.read_text()+'''\n[[durable_objects.bindings]]\nname = "TERMOVEX_META_VAULT"\nclass_name = "TermovexMetaVault"\n\n[[migrations]]\ntag = "v2"\nnew_sqlite_classes = ["TermovexMetaVault"]\n\n[vars]\nMETA_GRAPH_VERSION = "v27.0"\nMETA_REDIRECT_URI = "https://termovex-sync.tolcaytetikel.workers.dev/meta/callback"\n'''
w.write_text(t)

h=Path('/mnt/data/termovex_meta_prep/app/src/main/assets/index.html')
s=h.read_text()
s=s.replace("const nav=[['overview','Genel Bakış'],['keywords','Arama Kelimeleri'],['leads','Müşteri Adayları'],['campaigns','Reklam Taslakları'],['settings','Ayarlar']];","const nav=[['overview','Genel Bakış'],['keywords','Arama Kelimeleri'],['leads','Müşteri Adayları'],['campaigns','Reklam Taslakları'],['social','Instagram & Facebook'],['settings','Ayarlar']];")
s=s.replace(" } else if(tab==='campaigns'){", " } else if(tab==='social'){\n  body=`<div class=\"panel\"><h2>Meta hesap bağlantısı</h2><p class=\"muted\">Instagram Business ve bağlı Facebook işletme sayfası tek Meta yetkilendirmesiyle bağlanır. Meta geliştirici kaydı ve uygulama kimlik bilgileri girilene kadar bağlantı düğmesi devre dışı kalır.</p><div class=\"tvxm-row\"><div><strong>Instagram Business</strong><small>İçerik erişimi, Insights, yorumlar ve izin verilirse mesajlar</small></div><span class=\"tvxm-badge warn\" id=\"tvxMetaIgStatus\">Durum kontrol ediliyor</span></div><div class=\"tvxm-row\"><div><strong>Facebook işletme sayfası</strong><small>Sayfa etkileşimi, yorumlar ve Messenger izinleri</small></div><span class=\"tvxm-badge warn\" id=\"tvxMetaFbStatus\">Durum kontrol ediliyor</span></div><div class=\"tvxm-actions\" style=\"margin-top:14px\"><button class=\"btn gold\" onclick=\"tvxMetaConnect()\">Meta hesabını bağla</button><button class=\"btn light\" onclick=\"tvxMetaRefresh()\">Durumu yenile</button></div><div class=\"tvxm-note\" style=\"margin-top:12px\">Gizlilik sınırı: Instagram profil ziyaretçilerinin isim listesi Meta API üzerinden sunulmaz. Hesap ve içerik Insights verileri, yorumlar, bahsetmeler ve izinli mesajlar gösterilebilir.</div></div><div class=\"panel\"><h2>Kurulum kontrol listesi</h2><div class=\"tvxm-row\"><div><strong>Meta geliştirici uygulaması</strong><small>App ID ve App Secret</small></div><span class=\"tvxm-badge warn\">Kayıt bekliyor</span></div><div class=\"tvxm-row\"><div><strong>OAuth yönlendirme adresi</strong><small>/meta/callback</small></div><span class=\"tvxm-badge\">Kaynakta hazır</span></div><div class=\"tvxm-row\"><div><strong>Webhook doğrulama ucu</strong><small>/meta/webhook</small></div><span class=\"tvxm-badge\">Kaynakta hazır</span></div><div class=\"tvxm-row\"><div><strong>Gelişmiş erişim ve uygulama incelemesi</strong><small>Meta onayı gerekli</small></div><span class=\"tvxm-badge warn\">Bekliyor</span></div></div>`;\n } else if(tab==='campaigns'){" )
s=s.replace("function tvxMktExport(){", "async function tvxMetaRefresh(){const m=tvxMktData(),base=(m.settings.workerUrl||'').replace(/\\/$/,'');if(!base){alert('Önce Ayarlar bölümünden Cloudflare Worker adresini kaydedin.');return}try{const r=await fetch(base+'/meta/status'),j=await r.json();const ig=document.getElementById('tvxMetaIgStatus'),fb=document.getElementById('tvxMetaFbStatus');if(ig)ig.textContent=j.instagramConnected?'Bağlı: @'+(j.instagramUsername||'Instagram'):'Bağlı değil';if(fb)fb.textContent=j.connected?'Bağlı: '+(j.pageName||'Facebook sayfası'):'Bağlı değil';}catch(e){alert('Meta bağlantı durumu alınamadı. Worker adresini kontrol edin.')}}\nasync function tvxMetaConnect(){const m=tvxMktData(),base=(m.settings.workerUrl||'').replace(/\\/$/,'');if(!base){alert('Önce Ayarlar bölümünden Cloudflare Worker adresini kaydedin.');return}try{const r=await fetch(base+'/meta/status'),j=await r.json();if(!j.configured){alert('Meta uygulaması henüz kaydedilmedi. Kayıt sonrasında App ID ve App Secret sunucuya eklenecek.');return}window.open(base+'/meta/connect','_blank','noopener');}catch(e){alert('Worker bağlantısı kurulamadı.')}}\nfunction tvxMktExport(){")
s=s.replace("m.settings.frequency=f.frequency.value;m.settings.districts=f.districts.value.split(',').map(x=>x.trim()).filter(Boolean);m.settings.workerUrl=f.workerUrl.value.trim().replace(/\\/$/,'');tvxMktSave()}","m.settings.frequency=f.frequency.value;m.settings.districts=f.districts.value.split(',').map(x=>x.trim()).filter(Boolean);m.settings.workerUrl=f.workerUrl.value.trim().replace(/\\/$/,'');tvxMktSave();if(tvxMarketingTab==='social')tvxMetaRefresh()}")
h.write_text(s)
