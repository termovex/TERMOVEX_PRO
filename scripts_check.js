
(function(){
  var attempts=0, maxAttempts=120, pollTimer=null;
  var input=document.getElementById('lockPassword');
  var submit=document.getElementById('lockSubmit');
  var error=document.getElementById('lockError');
  var retry=document.getElementById('lockRetry');
  function setReady(ready){
    if(ready){
      input.disabled=false; submit.disabled=false; retry.style.display='none'; error.textContent='';
      try{input.focus({preventScroll:true})}catch(e){try{input.focus()}catch(ignore){}}
      return true;
    }
    input.disabled=true; submit.disabled=true;
    error.textContent='Güvenli giriş hazırlanamadı. Yeniden denemek için aşağıdaki düğmeye basın.';
    retry.style.display='inline-flex'; return false;
  }
  window.termovexApplyPasswordBootstrap=setReady;
  window.termovexRetryPasswordBootstrap=function(){
    attempts=0; input.disabled=true; submit.disabled=true; retry.style.display='none';
    error.textContent='Güvenli giriş yeniden hazırlanıyor…';
    try{window.TermovexNative && window.TermovexNative.retryPasswordBootstrap && window.TermovexNative.retryPasswordBootstrap()}catch(e){}
    poll();
  };
  window.termovexEarlyLogin=function(event){
    if(event&&event.preventDefault)event.preventDefault();
    var native=window.TermovexNative, value=input.value||'';
    if(input.disabled||submit.disabled){error.textContent='Güvenli giriş henüz hazır değil. Lütfen bekleyin.';return false;}
    if(!native||typeof native.verifyAppPassword!=='function'){error.textContent='Güvenli giriş servisine ulaşılamadı. Tekrar deneyin.';return false;}
    var ok=false, staffOk=false; try{ok=native.verifyAppPassword(value)}catch(e){ok=false;}
    // Personel cihazı modunda, eşitlenmiş ve atanmış personel hesabının kendi şifresi de açılışta kabul edilir.
    if(!ok){try{if(localStorage.getItem('tvpro_staff_device_mode')==='1'){
      var userKey=localStorage.getItem('tvpro_staff_device_user')||'', stored=JSON.parse(localStorage.getItem('tvpro_db')||'{}'), access=(stored.settings&&stored.settings.staffAccess)||{}, account=access[userKey];
      staffOk=!!(account&&account.passwordHash&&native.verifyStaffPassword&&native.verifyStaffPassword(value,account.passwordHash));
      if(staffOk)localStorage.setItem('tvpro_staff_login_verified','1');
    }}catch(e){staffOk=false}}
    if(ok||staffOk){document.getElementById('appLock').style.display='none';try{native.requestNotificationPermission&&native.requestNotificationPermission()}catch(e){}
      if(staffOk)setTimeout(function(){try{window.tvxCompleteStaffEarlyLogin&&window.tvxCompleteStaffEarlyLogin()}catch(e){}},120);
      return false;}
    error.textContent='Şifre yanlış. Lütfen tekrar deneyin.';input.value='';try{input.focus()}catch(e){}return false;
  };
  input.addEventListener('keydown',function(event){if(event.key==='Enter'){event.preventDefault();window.termovexEarlyLogin(event)}});
  function poll(){
    if(pollTimer)clearTimeout(pollTimer);
    var native=window.TermovexNative, status='pending';
    try{if(native&&typeof native.getPasswordBootstrapStatus==='function')status=native.getPasswordBootstrapStatus()}catch(e){status='pending'}
    if(status==='ready'){setReady(true);return;}
    if(status==='error'){setReady(false);return;}
    attempts++;
    if(attempts>=maxAttempts){setReady(false);return;}
    pollTimer=setTimeout(poll,250);
  }
  poll();
})();



let networkClockOffset=0;function syncedNow(){return new Date(Date.now()+networkClockOffset)}const KEYS=['customers','services','appointments','staff','stock','transactions','spareParts','banks','secondhand','settings','staffAccounts','reminders','otherReceivables','vatRecords','supplierPriceCatalog','supplierPriceHistory','upcomingPayments'];let db=load();KEYS.forEach(k=>{if(db[k]===undefined)db[k]=k==='settings'?{}:[]});
// Kombi genleşme tankı tedarikçi fiyat referansları (KPM web kataloğu, KDV dahil).
(function seedExpansionTankPrices(){
 const rows=[
 ['Bosch','C2000',2553.64,1],['Demirdöküm','Aden',1554.39,1],['Baymak','Novadens',2553.64,1],['ECA','Confeo',1776.45,1],['ECA','Proteus',1776.45,1],['Airfel','Digifel',1534.96,1],['Alarko','Serena',1554.39,1],['Arçelik','DGK',2276.08,1],['Ariston','Egis',1498.88,1],['Baykan','Ay Serisi',1554.39,1],['Beko','BK YP',1831.96,1],['Buderus','Delta',2054.02,1],['Daikin','Premix NDJ',2109.53,1],['Daylux','Eco 24',2220.56,1],['Immergas','Eolo Mini',1665.42,1],['Protherm','Leopard',1831.96,1],['Termoteknik','Logic',2276.08,1],['Protherm','Leopar',1831.96,1],['Vaillant','VUW',2054.02,1],['Viessmann','Vitopend 100',2109.53,1],
 ['Airfel','Logic',1534.96,2],['Airfel','Ecofel',1534.96,2],['Alarko','Harmony',1554.39,2],['Alarko','Harmony D',1554.39,2],['Alarko','Trendy',1554.39,2],['Alarko','Trendy D',1554.39,2],['Ariston','Alteas X',1498.88,2],['Ariston','Alteas One',1498.88,2],['Ariston','Cares',1498.88,2],['Ariston','Cares X',1498.88,2],['Ariston','Cares S',1498.88,2],['Ariston','Cares Premium',1498.88,2],['Ariston','Clas',1498.88,2],['Ariston','Clas One',1498.88,2],['Ariston','Clas X',1498.88,2],['Ariston','Clas Evo',1498.88,2],['Ariston','Clas Premium',1498.88,2],['Ariston','Egis Plus',1498.88,2],['Ariston','Egis Premium',1498.88,2],['Ariston','Genus',1498.88,2],['Ariston','Microtec',1498.88,3],['Baykan','Güneş',1554.39,3],['Baykan','Yıldız',1554.39,3],['Baykan','Yıldız Plus',1554.39,3],['Baymak','Brötje Star Bridge',1554.39,3],['Baymak','Dolcevita',1554.39,3],['Baymak','Duotec',2276.08,3],['Baymak','Duotec Compact',2276.08,3],['Baymak','Eco',1554.39,3],['Baymak','Eco 3 Compact',1554.39,3],['Baymak','Eco 4',1554.39,3],['Baymak','Eco 5',1554.39,3]
 ,['Baymak','Star Bridge',2498.13,4],['Bosch','C6000',2498.13,4],['Bosch','Classic Condens',1776.45,4],['Bosch','Classic Plus',1776.45,4],['Bosch','Comfort',1776.45,4],['Bosch','Condens 2000',1998.50,4],['Bosch','Condens 2500',1998.50,4],['Bosch','Exclusive',1776.45,4],['Bosch','Smile',1776.45,4],['Buderus','Logomax GB012',1776.45,4],['Buderus','Logomax GB022',1776.45,4],['Buderus','Logomax GB062',1776.45,4],['Buderus','Logomax GB072',1776.45,4],['Buderus','Logomax GB112',1776.45,4],['Buderus','Logomax GB122',1776.45,4],['Buderus','Logomax GB162',1776.45,4],['Buderus','Logomax Plus',1776.45,4],['Daikin','Condens',2109.53,4],['Daikin','Premix NDJ-T',2165.05,4],['Demirdöküm','Adonis',1554.39,4],['Demirdöküm','Ademix',2387.10,4],['Demirdöküm','Atromix',2387.10,4],['Demirdöküm','Atron',1776.45,4],['Demirdöküm','Atron Condense',1776.45,4],
 ['Demirdöküm','Compact Şofben',1776.45,5],['Demirdöküm','Isofast',1831.96,5],['Demirdöküm','Kalisto',1554.39,5],['Demirdöküm','Millennium',1831.96,5],['Demirdöküm','Millennium Plus',1831.96,5],['Demirdöküm','Nepto',1776.45,5],['Demirdöküm','Neva',1776.45,5],['Demirdöküm','Nitromix',1776.45,5],['Demirdöküm','Nitron',1554.39,5],['Demirdöküm','Nitron Plus',1776.45,5],['Demirdöküm','Sargon',1554.39,5],['Demirdöküm','Sargon Condens',1554.39,5],['Demirdöküm','Solaris',1554.39,5],['Demirdöküm','Tayros',1554.39,5],['Demirdöküm','ThemaFast',1831.96,5],['Demirdöküm','Vinto',1887.47,5],['Demirdöküm','Vintomix',2387.10,5],['ECA','Calora',1776.45,5],['ECA','Calora Premix',2220.56,5],['ECA','Citius',2331.59,5],['ECA','Citius Premix',2331.59,5],['ECA','Confeo Plus',1776.45,5],['ECA','Confeo Premix',1776.45,5],
 ['ECA','Eurostar',1776.45,6],['ECA','Junkers',1776.45,6],['ECA','Proteus Plus',1665.42,6],['ECA','Proteus Blue',1665.42,6],['ECA','Proteus Premix',2331.59,6],['ECA','White Plus',1776.45,6],['Ferroli','Diva',2498.13,6],['Ferroli','Bluehelix',2220.56,6],['Ferroli','Divatech F24 D',2220.56,6],['Ferroli','Divacondense',2220.56,6],['Ferroli','Divatop F24',2276.08,6],['Ferroli','Domicompact',2276.08,6],['Ferroli','Domina',2276.08,6],['Ferroli','Domiproject F24 D',2276.08,6],['Ferroli','Domitech D',2276.08,6],['Ferroli','Domitop',2276.08,6],['Ferroli','Fer',2276.08,6],['Immergas','Eola Star',1776.45,6],['Protherm','Lynx',1776.45,6],['Protherm','Panther',1831.96,6],['Vaillant','Turbotec',1776.45,6],['Vaillant','Turbotec Plus',1776.45,6],['Vaillant','Turbotec Pro',1776.45,6],['Vaillant','VCK',1776.45,6],
 ['Vaillant','VUW Plus',1776.45,7],['Vaillant','VUW Pro',1776.45,7],['Viessmann','Vitopend 050',2331.59,7],['Viessmann','Vitopend 200',3608.41,7],['Airfel','Integrity',1720.93,7],['Airfel','Integrity Plus',1720.93,7],['Airfel','Maestro',1720.93,7],['Alarko','Minea',1554.39,7],['Alarko','Seradens',1942.99,7],['Alarko','Superfit',1942.99,7],['Arçelik','Atria',1546.06,7],['Arçelik','DGK EY Prmx',1546.06,7],['Arçelik','DGK H LCd',1942.99,7],['Arçelik','DGK 20 HK LCD',1546.06,7],['Arçelik','DGK 20 HP LCD',1546.06,7],['Arçelik','DGK 20 KK LCD',1546.06,7],['Arçelik','Optidens Neo',1609.91,7],['Arçelik','Massimus',1609.91,7],['Ariston','HS Premium',1498.88,7],['Ariston','Alixia',1498.88,7],['Baymak','Digitech',2498.13,7],['Baymak','Falke Master',2498.13,7],
 ['Beko','BK EK LCD',1831.96,7],['Beko','BK HK LCD',1776.45,7],['Beko','BK HR LCD',1776.45,8],['Beko','BK HP LCD',1776.45,8],['Beko','BK 20 I LCD',1776.45,8],['Beko','BK 20 KK LCD',1776.45,8],['Beko','BK Y LCD',1776.45,8],['Beko','CS Tridens',2220.56,8],['Beko','Eco Green',2220.56,8],['Beko','Smart Logic',1609.91,8],['Bosch','Cerastar',1776.45,8],['Bosch','Carasmart',1776.45,8],['Bosch','Class 2000',1776.45,8],['Bosch','Class 6000',1776.45,8],['Bosch','Classic',1776.45,8],['Bosch','Classic Silver',1776.45,8],['Bosch','Condens 1200 W',2331.59,8],['Bosch','Condens 2200i W',2331.59,8],['Bosch','Condens 5700i W',2331.59,8],['Bosch','Eurosmile',1776.45,8],['Bosch','Condens 7000 iW',2331.59,8],['Bosch','WBN 6000',2331.59,8],['Buderus','Logamax GB022i',2331.59,8],['Buderus','Logamax GB042',2331.59,8],['Buderus','Logamax GB172i',2331.59,8],
 ['Buderus','Logamax GB172i.2',2331.59,9],['Buderus','Logamax U022',2331.59,9],['Demirdöküm','Isomix',2387.10,9],['Demirdöküm','Nitromix İoni',2387.10,9],['Baymak','Dolca Vita Felice 24',1720.93,9],['Baymak','Dolca Vita Felice 24FX',1720.93,9],['ECA','Confeo Premix Premium',2331.59,9],['ECA','Fortius',1776.45,9],['ECA','Scot',1776.45,9],['Baymak','Falke 24 HC-BC',1554.39,9],['Baymak','Falke 24 HCY-BCY',1554.39,9],
 ['Immergas','Victrix Tera',1776.45,10],['Baymak','Lambert Attivo',1609.91,10],['Baymak','Lambert Attivo 24 LN',2331.59,10],['Protherm','Gepard Condens',2165.05,10],['Protherm','Panther 24 KTV',2165.05,10],['Protherm','Puma Condens',2331.59,10],['Termoteknik','Logic 26 35',2331.59,10],['Termoteknik','İdeal Logic 26 35',2331.59,10],['Termoteknik','Lotus',2331.59,10],
 ['Ariston','Uno',1498.88,11],['Alarko','Seradens Super',1942.99,11],['Alarko','Seradens Super Plus',1942.99,11],['Arçelik','DGK YP PREMIX',1609.91,11],['Arçelik','Endor',1609.91,11],['Baymak','Duotec DHW',2331.59,11],['Baymak','Falke Condens',1942.99,11],['Baymak','Falke HCY',2331.59,11],['Baymak','Novadens Extra',2331.59,11],['Daikin','Icon Premix',2220.56,11],['Daikin','NDJ Premix',2220.56,11],['Demirdöküm','ThemaFast',1942.99,11],['Baymak','Dolca Vita DPY',1942.99,11],['Beko','Prodens Premix',1942.99,11],['Beko','Accoro',1942.99,11],['Protherm','Jaguar Condens',2276.08,11]

 ];
 const source='https://www.kombiparcamerkezi.com/genlesme-tanki';
 const existing=new Set(db.supplierPriceCatalog.map(x=>x.sourceKey));
 rows.forEach(([brand,model,price,sourcePage])=>{const sourceKey='KPM-GT-'+brand+'-'+model;if(existing.has(sourceKey))return;existing.add(sourceKey);db.supplierPriceCatalog.push({sourceKey,device:'Kombi',brand,model,name:brand+' '+model+' Kombi Genleşme Tankı',category:'Genleşme tankı',price,vatIncluded:true,source:'Kombi Parça Merkezi',sourcePage,sourceUrl:source,priceCheckedAt:'2026-12-11'});});
})();
// Baymak Lambert (Lambert LX) genleşme tankı: KPM ürün kaydı.
// KPM liste fiyatı $31.37; uygulamadaki TL kataloğuyla aynı kayıt dönüşüm esasına göre 1.554,39 TL.
(function seedBaymakLambertExpansionTank(){
 const sourceKey='KPM-GT-Baymak-Lambert';
 if((db.supplierPriceCatalog||[]).some(x=>x.sourceKey===sourceKey))return;
 db.supplierPriceCatalog.push({sourceKey,device:'Kombi',brand:'Baymak',model:'Lambert',name:'Baymak Lambert LX Kombi Genleşme Tankı',category:'Genleşme tankı',price:1554.39,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:'https://kombiparcamerkezi.com/urun/baymak-lambert-lx-kombi-genlesme-tanki',priceCheckedAt:'2026-12-12'});
})();
// KPM yedek parça kategori kaynakları ve ilk doğrulanmış model/fiyat kayıtları.
(function seedKpmSpareCatalog(){
 const categories=[['Genleşme tankı','genlesme-tanki'],['3 yollu blok','3-yollu-blok'],['Akış türbini','akis-turbini'],['Ana eşanjör','ana-esanjor'],['Fan motoru','fan-motoru'],['Akış şalteri','akis-salteri'],['Emniyet ventili','emniyet-ventili'],['Doldurma musluğu','doldurma-muslugu'],['Gaz valfi','gaz-valfi'],['Sirkülasyon pompası','sirkulasyon-pompasi'],['Hava prosestatı','hava-prosestati'],['Plaka eşanjör','plaka-esanjor'],['Isı sensörü','isi-sensoru'],['3 yollu motor','3-yollu-motor'],['Türbin okuyucu','turbin-okuyucu'],['Su basınç göstergesi','su-basinc-gostergesi'],['Ateşleme elektrodu','atesleme-elektrod'],['Ayar düğmeleri','ayar-dugmeleri'],['Basınç sivici','basinc-sivici'],['Oring & conta','oring-conta'],['Hava purjörü','hava-purjoru'],['Kombi anakart','kombi-anakart']];
 window.kpmPartCategories=categories.map(([name,slug])=>({name,url:'https://www.kombiparcamerkezi.com/'+slug}));
 const rows=[
 ['Airfel','Digifel','Akış türbini','Airfel Digifel Kombi Akış Türbini',147.01,'akis-turbini'],
 ['Airfel','Digifel','Gaz valfi','Airfel Digifel Kombi Gaz Valfi',3162.08,'gaz-valfi'],
 ['Airfel','Digifel','Plaka eşanjör','Airfel Digifel Kombi Plaka Eşanjör',893.15,'plaka-esanjor'],
 ['Airfel','Digifel','Ateşleme elektrodu','Airfel Digifel Kombi Ateşleme Elektrodu',665.57,'atesleme-elektrod'],
 ['Airfel','Digifel Duo','Ateşleme elektrodu','Airfel Digifel Duo Kombi Ateşleme Elektrodu',693.30,'atesleme-elektrod'],
 ['Airfel','Digifix','Fan motoru','Airfel Digifix Kombi Fan Motoru',1594.90,'fan-motoru'],
 ['Airfel','Digifel Duo','Fan motoru','Airfel Digifel Duo Kombi Fan Motoru',1594.90,'fan-motoru']];
 const existing=new Set(db.supplierPriceCatalog.map(x=>x.sourceKey));
 rows.forEach(([brand,model,category,name,price,slug])=>{const sourceKey='KPM-'+slug+'-'+brand+'-'+model;if(existing.has(sourceKey))return;existing.add(sourceKey);db.supplierPriceCatalog.push({sourceKey,device:'Kombi',brand,model,name,category,price,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:'https://www.kombiparcamerkezi.com/'+slug,priceCheckedAt:'2026-12-11'});});
})();
// KPM ilave yedek parça katalogları (sayfa 1'de görünen KDV dahil fiyatlar; 2026-12-12 kontrolü).
(function seedKpmRemainingParts(){
 const pages={
  '3-yollu-motor':['3 yollu motor',[
   ['Airfel','Digifel',386.96],['Alarko','Harmony D',386.96],['Arçelik','DGK 20 EK',1105.60],['Ariston','Cares',1934.80],['Baykan','Güneş',386.96],['Baymak','Dolcevita',386.96],['Beko','EK LCD',386.96],['Bosch','Class 6000',1160.88]]],
  'turbin-okuyucu':['Türbin okuyucu',[
   ['Demirdöküm','Aden',138.20],['Airfel','Digifel',165.84],['Ariston','Alteas X',552.80],['Baykan','Ay Serisi',143.73],['Baymak','Brötje Energy Digit',248.76]]],
  'su-basinc-gostergesi':['Su basınç göstergesi',[
   ['Demirdöküm','Aden',403.54],['Airfel','Digifel',409.07],['Alarko','Harmony',409.07],['Arçelik','DGK',414.60],['Ariston','Alixia',386.96],['Baykan','Güneş',414.60],['Baymak','Dolcevita',442.24],['Beko','BK EK LCD',469.88],['Bosch','Class 2000',425.66],['ECA','Calora',414.60],['Immergas','Eolo Mini',414.60],['Protherm','Leopard',425.66]]],
  'atesleme-elektrod':['Ateşleme elektrodu',[
   ['Demirdöküm','Aden',1216.16],['Demirdöküm','Neva (Trafo)',469.88],['Demirdöküm','Neva',829.20],['Airfel','Digifel',663.36],['Airfel','Digifel Duo',691.00],['Airfel','Digifix',663.36],['Airfel','Ecofel',663.36],['Arçelik','DGK',608.08],['Arçelik','DGK 20 BI',608.08],['Arçelik','DGK 20 EK',608.08]]],
  'ayar-dugmeleri':['Ayar düğmeleri',[
   ['Airfel','Digifel',66.34],['Airfel','Digifel Duo',66.34],['Airfel','Digifix',66.34],['Airfel','Ecofel',55.28],['Ariston','Egis',82.92],['Ariston','Matis',60.81],['Ariston','Uno',66.34],['Ariston','Microtec',66.34],['Arçelik','DGK',138.20],['Baymak','Falke',82.92],['Baymak','Dolcevita',82.92]]],
  'basinc-sivici':['Basınç sivici',[
   ['Demirdöküm','Aden',386.96],['Airfel','Digifel',386.96],['Alarko','Harmony',386.96],['Arçelik','Atria',552.80],['Ariston','Cares',608.08],['Baykan','Güneş',386.96],['Baymak','Dolcevita',386.96],['Beko','BK EK LCD',386.96],['Bosch','Class 2000',497.52]]],
  'oring-conta':['Oring & conta',[
   ['Demirdöküm','Genel',55.28],['Arçelik','Genel',55.28],['Beko','Genel',55.28],['ECA','Genel',55.28],['Viessmann','Genel',55.28],['Ariston','Genel',55.28],['Airfel','Genel',55.28],['Bosch','Genel',55.28]]],
  'hava-purjoru':['Hava purjörü',[
   ['Demirdöküm','Genel',176.90],['Beko','Genel',176.90],['Arçelik','Genel',176.90],['ECA','Genel',176.90],['Ariston','Genel',176.90],['Airfel','Genel',176.90],['Bosch','Genel',176.90],['Baymak','Genel',176.90],['Alarko','Genel',176.90],['Baykan','Genel',176.90]]],
  'kombi-anakart':['Kombi anakart',[
   ['Ariston','Genus X',3316.80],['Ariston','Egis Premium',3040.40],['Ariston','Clas X',3593.20],['Ariston','Clas One',3759.04],['Ariston','Alteas X',3648.48]]]
 };
 const existing=new Set((db.supplierPriceCatalog||[]).map(x=>x.sourceKey));
 Object.entries(pages).forEach(([slug,info])=>{
  const [category,rows]=info,sourceUrl='https://www.kombiparcamerkezi.com/'+slug;
  rows.forEach(([brand,model,price])=>{
   const sourceKey='KPM-'+slug+'-'+brand+'-'+model;
   if(existing.has(sourceKey))return;
   existing.add(sourceKey);
   db.supplierPriceCatalog.push({sourceKey,device:'Kombi',brand,model,name:brand+' '+(model==='Genel'?'':model+' ')+'Kombi '+category,category,price,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl,priceCheckedAt:'2026-12-12',modelGeneric:model==='Genel'});
  });
 });
})();
// KPM Akış Türbini kategorisinden doğrulanan model/fiyat listesi (sayfa fiyatları KDV dahil; kontrol tarihi 2026-12-12).
(function seedKpmFlowTurbineCatalog(){
 const rows=[
  ['ECA','Citius',554.75],
  ['Airfel','Digifel',147.01],
  ['Bosch','Class 2000',665.7],
  ['Alarko','Seradens',147.01],
  ['Arçelik','DGK 20 HR',332.85],
  ['Ariston','Alteas X',554.75],
  ['Baykan','Ay Serisi',152.56],
  ['Baymak','Brötje Energy Digit',554.75],
  ['Beko','BK EK LCD',554.75],
  ['Daylux','Eco',166.43],
  ['Demirdöküm','Aden',147.01],
  ['ECA','Calora',388.32],
  ['Protherm','Leopard',527.01],
  ['Sanica','Jawa',166.43],
  ['Süsler','Genel',527.01],
  ['Airfel','Digifel Duo',147.01],
  ['Airfel','Digifel Condense',147.01],
  ['Airfel','Digifel Premix',147.01],
  ['Airfel','Digifix',147.01],
  ['Airfel','Logic',147.01],
  ['Airfel','Ecofel',147.01],
  ['Alarko','Seradens Plus',147.01],
  ['Alarko','Serena SR',471.54],
  ['Arçelik','DGK EY Premix',332.85],
  ['Arçelik','DGK H LCD',146.49],
  ['Arçelik','DGK HP LCD',497.52],
  ['Arçelik','DGK KK LCD',497.52],
  ['Arçelik','DGK LCD',497.52],
  ['Arçelik','DGK Y 20 LCD',386.96],
  ['Arçelik','DGK Y DB',386.96],
  ['Arçelik','DGK YP PREMIX',146.49],
  ['Ariston','Alixia',552.8],
  ['Ariston','Alteas One',552.8],
  ['Ariston','Cares',497.52],
  ['Ariston','Cares X',552.8],
  ['Ariston','Cares S',552.8],
  ['Ariston','Cares Premium',497.52],
  ['Ariston','Clas',552.8],
  ['Ariston','Clas One',497.52],
  ['Ariston','Clas X',552.8],
  ['Ariston','Clas Evo',552.8],
  ['Ariston','Clas Premium',552.8],
  ['Ariston','Egis',552.8],
  ['Ariston','Egis Plus',552.8],
  ['Ariston','Egis Premium',552.8],
  ['Ariston','Genus',552.8],
  ['Ariston','Genus X',552.8],
  ['Ariston','Genus One',525.16],
  ['Ariston','Genus Evo',552.8],
  ['Ariston','HS Premium',552.8],
  ['Ariston','Matis',552.8],
  ['Baykan','Corolla',152.02],
  ['Baykan','Güneş',152.02],
  ['Baykan','Güneş Premix',152.02],
  ['Baykan','Yıldız',152.02],
  ['Baykan','Yıldız Plus',152.02],
  ['Baymak','Brötje Novadens',580.44],
  ['Baymak','Brötje Novadens Extra',165.84],
  ['Baymak','Brötje Star Bridge',580.44],
  ['Baymak','Brötje Star Bridge Extra',165.84],
  ['Baymak','Star Extra',165.84],
  ['Baymak','Dolcevita',552.8],
  ['Baymak','Duotec',165.84],
  ['Baymak','Duotec Compact',165.84],
  ['Baymak','Eco 4',608.08],
  ['Baymak','Eco 5',552.8],
  ['Baymak','İdee',912.12],
  ['Baymak','Lambert Attivo',608.08],
  ['Baymak','Lambert BN-FN',608.08],
  ['Baymak','Lambert LX',608.08],
  ['Baymak','Luna 5',386.96],
  ['Baymak','Luna 5 Avant',386.96],
  ['Beko','BK HK LCD',497.52],
  ['Beko','BK HR LCD',497.52],
  ['Beko','BK I LCD',497.52],
  ['Beko','BBK KK LCD',497.52],
  ['Beko','BK Y LCD',497.52],
  ['Beko','BK YP',497.52],
  ['Beko','CS Tridens',608.08],
  ['Beko','Eco Green',608.08],
  ['Beko','Prodens Premix',608.08],
  ['Beko','Smart Logic',608.08],
  ['Bosch','Class 6000',663.36],
  ['Bosch','Comfort Condens',497.52],
  ['Bosch','Condens 2000',497.52],
  ['Bosch','Condens 2500',663.36],
  ['Bosch','GC 7000 iW',663.36],
  ['Bosch','GS 4000W',663.36],
  ['Bosch','Smile',497.52],
  ['Bosch','WBC',497.52],
  ['Daylux','Plus',165.84],
  ['Demirdöküm','Adonis',146.49],
  ['Demirdöküm','Ademix',829.2],
  ['Demirdöküm','Atromix',146.49],
  ['Demirdöküm','Atron',146.49],
  ['Demirdöküm','Atron Condense',146.49],
  ['Demirdöküm','HK',552.8],
  ['Demirdöküm','Isofast',552.8],
  ['Demirdöküm','Isomix',552.8],
  ['Demirdöküm','Kalisto',146.49],
  ['Demirdöküm','Millennium',552.8],
  ['Demirdöküm','Millennium Plus',552.8],
  ['Demirdöküm','Nepto',146.49],
  ['Demirdöküm','Neva',146.49],
  ['Demirdöküm','Nitromix',146.49],
  ['Demirdöküm','Nitron',146.49],
  ['Demirdöküm','Nitron Plus',146.49],
  ['Demirdöküm','Sargon',146.49],
  ['Demirdöküm','Sargon Condens',146.49],
  ['Demirdöküm','Solaris',146.49],
  ['Demirdöküm','Tayros',146.49],
  ['Demirdöküm','ThemaFast',552.8],
  ['Demirdöküm','Vinto',552.8],
  ['ECA','Calora Premix',552.8],
  ['ECA','Citius Premix',608.08],
  ['ECA','Confeo',386.96],
  ['ECA','Confeo Plus',386.96],
  ['ECA','Confeo Premix',552.8],
  ['ECA','Confeo Premix Premium',552.8],
  ['ECA','Kronos',608.08],
  ['ECA','Proteus',386.96],
  ['ECA','Proteus Plus',386.96],
  ['ECA','Proteus Blue',552.8],
  ['ECA','Proteus Premix',165.84],
  ['ECA','White Plus',497.52],
  ['ECA','White Star',497.52],
  ['Protherm','Gepard Condens',165.84],
  ['Protherm','Jaguar Condens',165.84],
  ['Protherm','Leon',165.84],
  ['Protherm','Leopar',414.6],
  ['Protherm','Leopard BA',414.6],
  ['Protherm','Leopard BTV',414.6],
  ['Protherm','Lynx',165.84],
  ['Protherm','Lynx Condens',165.84],
  ['Protherm','Panther',414.6],
  ['Protherm','Puma Condens',525.16],
  ['Airfel','Digifix Duo',146.49],
  ['Vaillant','VUW',221.12],
  ['Vaillant','VUW Pro',221.12],
  ['Vaillant','VUW Plus',221.12],
  ['Vaillant','Turbotec Pro',552.8],
  ['Vaillant','Turbotec Plus',552.8],
  ['Vaillant','Ecotec Pure',829.2],
  ['Vaillant','Ecofit Pure',829.2],
  ['Vaillant','Ecofit',829.2],
  ['Vaillant','atmoTEC Pro',552.8],
  ['Vaillant','atmoTEC Plus',552.8],
  ['Vaillant','atmoTEC',552.8],
  ['Vaillant','Turbotec',552.8],
  ['Airfel','Intergrity',146.49],
  ['Airfel','Intergrity Plus',146.49],
  ['Airfel','Maestro',491.99],
  ['Alarko','Superfit',146.49],
  ['Arçelik','DGK 20 HK LCD',497.52],
  ['Arçelik','Endor',165.84],
  ['Arçelik','Optidens Neo',165.84],
  ['Arçelik','Massimus',165.84],
  ['Arçelik','Active Power',165.84],
  ['Arçelik','Armor',165.84],
  ['Arçelik','Atria',165.84],
  ['Arçelik','CS Neo Plus',165.84],
  ['Arçelik','CS Optidens',165.84],
  ['Arçelik','DKG 20 HR',491.99],
  ['Baymak','Digitech',165.84],
  ['Baymak','Duotec DHW',165.84],
  ['Baymak','Eco 3',386.96],
  ['Baymak','Energy Digit',497.52],
  ['Baymak','Falke Condens',497.52],
  ['Baymak','Falke HCY',497.52],
  ['Baymak','Falke Master',497.52],
  ['Baymak','Luna 3',386.96],
  ['Baymak','Luna 3 Avant',386.96],
  ['Baymak','Lunatec',165.84],
  ['Baymak','Novadens',552.8],
  ['Baymak','Novadens Extra',552.8],
  ['Baymak','Novadens Premix',552.8],
  ['Baymak','Nuvola 3 Comfort HT',386.96],
  ['Baymak','Star Bridge',386.96],
  ['Beko','Accoro',608.08],
  ['Beko','BK HP LCD',608.08],
  ['Beko','BK 20 Y Premix',497.52],
  ['Bosch','Classic',497.52],
  ['Bosch','Classic Condens',497.52],
  ['Bosch','Classic Plus',497.52],
  ['Bosch','Classic Silver',497.52],
  ['Bosch','Condens 1200 W',663.36],
  ['Bosch','Condens 2200i W',663.36],
  ['Bosch','Euromaxx',497.52],
  ['Bosch','Eurosmile',497.52],
  ['Bosch','Exclusive',497.52],
  ['Buderus','Logamax GB012',663.36],
  ['Buderus','Logamax GB022',663.36],
  ['Buderus','Logamax GB042',663.36],
  ['Buderus','Logamax GB062',663.36],
  ['Buderus','Logamax GB072',663.36],
  ['Buderus','Logamax GB012i',663.36],
  ['Buderus','Logamax GB122i',663.36],
  ['Buderus','Logamax U022',497.52],
  ['Buderus','Logamax U052',497.52],
  ['Buderus','Logamax U054',497.52],
  ['Buderus','Logamax U062',663.36],
  ['Buderus','Logamax U072',663.36],
  ['Bosch','WBN 6000',663.36],
  ['Daikin','Condens',165.84],
  ['Daikin','CSU Premix',552.8],
  ['Daikin','Icon Premix',552.8],
  ['Daikin','Integrity Plus',165.84],
  ['Daikin','NDJ Premix',552.8],
  ['Daikin','VZ Premix',552.8],
  ['Daylux','Premix',165.84],
  ['Demirdöküm','Nitromix İoni',146.49],
  ['Demirdöküm','Termostar',146.49],
  ['Demirdöküm','Vintomix',829.2],
  ['Dolce Vita','DPY',165.84],
  ['Dolce Vita','Felice 24',165.84],
  ['Dolce Vita','Felice 24FX',552.8],
  ['ECA','Fortius',386.96],
  ['ECA','Scot',386.96],
  ['Emko','Bee',552.8],
  ['Emko','Diamond',552.8],
  ['Falke','FX 24FI',552.8],
  ['Ferroli','Bluehelix Trio',165.84],
  ['Ferroli','Divacondens D Plus',165.84],
  ['Falke','Lambert Attivo 24 LN',193.48],
  ['Falke','Lambert Premix',497.52],
  ['Falke','Lambert LPY',497.52],
  ['Falke','Lambert LPY Compact',497.52],
  ['Protherm','Panther 24 KTV',525.16],
  ['Termoteknik','Termocity',414.6],
  ['Termoteknik','Termoslim',414.6],
  ['Termoteknik','Termoplus',552.8],
  ['Vaillant','VUI',221.12],
  ['Vaillant','Ecotec Plus CS',829.2],
  ['Vaillant','Ecotec Plus',829.2],
  ['Vaillant','Ecotec Intro',829.2],
  ['Vaillant','Ecotec Exclusive Green IQ 36',829.2],
  ['Vaillant','Ecotec Pro',552.8],
  ['Viessmann','Vitodens 100 WB1A',221.12],
  ['Viessmann','Vitodens 100 WB1B',2487.6],
  ['Viessmann','Vitodens 100 WB1C',2487.6],
  ['Viessmann','Vitodens 200',221.12],
  ['Falke','HC BC',497.52],
  ['Baykan','Mars',152.02],
  ['Baykan','Naila Plus',152.02],
  ['Baykan','SKY',152.02],
  ['Baykan','Naila',152.02],
  ['Baymak','Star Brigde',386.96],
  ['Ferroli','Divatop',1050.32],
  ['Ferroli','New Elite',165.84],
  ['Ferroli','Divatech F24 D',146.49]];
 const source='https://www.kombiparcamerkezi.com/akis-turbini';
 const existing=new Set((db.supplierPriceCatalog||[]).map(x=>x.sourceKey));
 rows.forEach(([brand,model,price])=>{
  const sourceKey='KPM-akis-turbini-'+brand+'-'+model;
  if(existing.has(sourceKey))return;
  existing.add(sourceKey);
  db.supplierPriceCatalog.push({sourceKey,device:'Kombi',brand,model,name:brand+' '+model+' Kombi Akış Türbini',category:'Akış türbini',price,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:source,priceCheckedAt:'2026-12-12'});
 });
})();
// KPM Ana Eşanjör ve Fan Motoru katalog kayıtları (KDV dahil; kontrol 2026-12-12).
(function seedKpmMainExchangerAndFan(){
 const rows=[
 // Ana eşanjör - KPM sayfa 1-3
 ['Ana eşanjör','Ariston','Egis',5572.22],['Ana eşanjör','Airfel','Digifel',6359.41],['Ana eşanjör','Arçelik','DGK',5634.14],['Ana eşanjör','Beko','YP',5634.14],['Ana eşanjör','Bosch','Class 2000',8977.47],['Ana eşanjör','Demirdöküm','Nepto',6357.20],['Ana eşanjör','ECA','Calora',6500.93],['Ana eşanjör','Ferroli','Domicompact',5076.91],['Ana eşanjör','Immergas','Eolo Star',5696.05],['Ana eşanjör','Protherm','Leopard',6810.50],['Ana eşanjör','Airfel','Digifix',6496.50],['Ana eşanjör','Airfel','Ecofel',5943.71],['Ana eşanjör','Arçelik','Genel',5696.05],['Ana eşanjör','Ariston','Egis Plus',5881.79],['Ana eşanjör','Ariston','Clas',5881.79],['Ana eşanjör','Ariston','Microtec',6067.54],['Ana eşanjör','Baymak','Baxi Main',6129.45],['Ana eşanjör','Baymak','Luna 5',5386.48],['Ana eşanjör','Baymak','Lambert',5696.05],['Ana eşanjör','Baymak','Eco 3',0],['Ana eşanjör','Baymak','Luna 5 Avant',5386.48],
 ['Ana eşanjör','Bosch','Class 6000',8977.47],['Ana eşanjör','Bosch','Classic',8358.34],['Ana eşanjör','Bosch','Classic Plus',8358.34],['Ana eşanjör','Bosch','Comfort',8358.34],['Ana eşanjör','Bosch','Smile',8358.34],['Ana eşanjör','Bosch','Comfort Condense',8977.47],['Ana eşanjör','Bosch','Condens 2000',8977.47],['Ana eşanjör','Bosch','Condens 2500',8977.47],['Ana eşanjör','Buderus','GB012',8977.47],['Ana eşanjör','Demirdöküm','Atron',0],['Ana eşanjör','Demirdöküm','Sargon',6934.32],['Ana eşanjör','Demirdöküm','Tayros',6934.32],['Ana eşanjör','ECA','Confeo',6129.45],['Ana eşanjör','ECA','Eurostar',9287.04],['Ana eşanjör','ECA','Junkers',9287.04],['Ana eşanjör','ECA','White Plus',8358.34],['Ana eşanjör','ECA','White Star',8358.34],['Ana eşanjör','Ferroli','Domiproject',5881.79],['Ana eşanjör','Ferroli','Fer',5076.91],['Ana eşanjör','Protherm','Panther',5881.79],['Ana eşanjör','Süsler','Genel',6934.32],['Ana eşanjör','Immergas','Eolo Mythos',5696.05],['Ana eşanjör','Immergas','Eolo Mini 24KQ',5696.05],['Ana eşanjör','Immergas','Mini Eolo 24 3E',5696.05],['Ana eşanjör','Immergas','Mini Nike 24 3E',5696.05],['Ana eşanjör','Immergas','Major 24 4E',5696.05],['Ana eşanjör','Immergas','Nike Mini 24KW',5696.05],['Ana eşanjör','Immergas','Nike Mini 24KW Special',5696.05],
 // Fan motoru - KPM sayfa 1-2
 ['Fan motoru','Airfel','Digifel',1594.90],['Fan motoru','Ariston','Egis',1594.90],['Fan motoru','Airfel','Digifix',1594.90],['Fan motoru','Airfel','Digifel Duo',1594.90],['Fan motoru','Alarko','Serena',1594.90],['Fan motoru','Alarko','Trendy',1589.30],['Fan motoru','Alarko','Trendy D',1589.30],['Fan motoru','Arçelik','DGK 20 EKT M',1589.30],['Fan motoru','Ariston','Clas',1589.30],['Fan motoru','Ariston','Egis Plus',1589.30],['Fan motoru','Ariston','Genus',1589.30],['Fan motoru','Ariston','Matis',1589.30],['Fan motoru','Baykan','Lena',1589.30],['Fan motoru','Baykan','Yıldız Plus',1589.30],['Fan motoru','Baymak','Energy',1589.30],['Fan motoru','Baymak','Falke',1589.30],['Fan motoru','Baymak','Lambert',1589.30],['Fan motoru','Baymak','Luna 3',1589.30],['Fan motoru','Baymak','Luna 5',1589.30],['Fan motoru','Baymak','Ocean',1589.30],['Fan motoru','Beko','BK EK LCD',1589.30],['Fan motoru','Baymak','Energy Digit',1589.30],['Fan motoru','Beko','BK HK LCD',1589.30],['Fan motoru','Beko','BK HR LCD',1589.30],['Fan motoru','Beko','BK I LCD',1589.30],['Fan motoru','Beko','BK KK LCD',1589.30],['Fan motoru','Bosch','Class 2000',1907.16],['Fan motoru','Bosch','Class 6000',2225.02],['Fan motoru','Bosch','Classic',1589.30],['Fan motoru','Bosch','Classic Plus',1589.30],['Fan motoru','Bosch','Comfort',1589.30],['Fan motoru','Bosch','Condens 2000',1589.30],['Fan motoru','Bosch','Exclusive',1589.30],['Fan motoru','Bosch','Smile',1589.30],['Fan motoru','Daylux','Eco',1589.30],['Fan motoru','Daylux','Plus',1589.30],['Fan motoru','Demirdöküm','Aden',1589.30],['Fan motoru','Demirdöküm','Adonis',1589.30],['Fan motoru','Demirdöküm','Atron',1589.30],['Fan motoru','Demirdöküm','Atron Condense',2225.02],['Fan motoru','Demirdöküm','HK',1589.30],['Fan motoru','Demirdöküm','Isofast',1589.30],['Fan motoru','Demirdöküm','Kalisto',1589.30],['Fan motoru','Demirdöküm','Milenyum',1589.30],['Fan motoru','Demirdöküm','Milenyum Plus',1589.30],['Fan motoru','Demirdöküm','Nepto',1589.30],['Fan motoru','Demirdöküm','Neva',1589.30],['Fan motoru','Demirdöküm','Nitron',1589.30]
 ];
 const base='https://www.kombiparcamerkezi.com/';
 const existing=new Set((db.supplierPriceCatalog||[]).map(x=>x.sourceKey));
 rows.forEach(([category,brand,model,price])=>{
  const slug=category==='Ana eşanjör'?'ana-esanjor':'fan-motoru';
  const sourceKey='KPM-'+slug+'-'+brand+'-'+model;
  if(existing.has(sourceKey))return;
  existing.add(sourceKey);
  db.supplierPriceCatalog.push({sourceKey,device:'Kombi',brand,model,name:brand+' '+model+' Kombi '+category,category,price,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:base+slug,priceCheckedAt:'2026-12-12'});
 });
})();
// KPM ek kataloglar: Fan Motoru, Akış Şalteri, Emniyet Ventili, Doldurma Musluğu.
// Fiyatlar KPM sayfalarında KDV dahil görünen değerlerden alınmıştır; sayfa 1 kayıtlarıdır.
(function seedKpmAdditionalParts(){
 const pages={
 'akis-salteri':['Akış şalteri',[
 ['Alarko','Harmony',305.11],['Arçelik','DGK Y 20 LCD',305.11],['Ariston','Microtec',332.85],['Baymak','Main',316.21],['Beko','YP',316.21],['Demirdöküm','Compact Şofben',388.32],['Ferroli','Diva',360.59],['Fondital','Fluss',360.59],['Immergas','Eolo Star',332.85],['Viessmann','Vitopend 100',2211.20],['Viessmann','Vitopend 050',2211.20],['Viessmann','Vitopend 200',2211.20],['Viessmann','Vitodens 050',3316.80],['Viessmann','Vitodens 100',3316.80],['Immergas','Eolo Mini',331.68],['Immergas','Maior',331.68],['Immergas','Mini',331.68],['Immergas','Victrix',663.36],['Immergas','Victrix EXA',663.36],['Immergas','Victrix Omnia',663.36],['Immergas','Victrix Superior',663.36],['Immergas','Victrix Tera',663.36],['Fondital','Panerea CTFS',359.32],['Fondital','Delfis CTFS',359.32]]],
 'emniyet-ventili':['Emniyet ventili',[
 ['Airfel','Digifel',331.68],['Alarko','Harmony',331.68],['Arçelik','DGK',221.12],['Ariston','Alteas X',221.12],['Baymak','Brötje Energy Digit',331.68],['Beko','BK EK LCD',331.68],['Bosch','Class 2000',221.12],['Demirdöküm','Aden',359.32],['ECA','Calora',331.68],['Protherm','Leopard',221.12],['Vaillant','VUW',386.96],['Viessmann','Vitopend 100',221.12],['Airfel','Digifel Duo',331.68],['Airfel','Digifel Condense',331.68],['Airfel','Digifel Premix',331.68],['Airfel','Digifix',331.68],['Airfel','Ecofel',331.68],['Alarko','Harmony D',331.68],['Alarko','Trendy',331.68],['Alarko','Trendy D',331.68],['Arçelik','DGK 20 HK',221.12],['Arçelik','DGK 20 BI',221.12]]],
 'doldurma-muslugu':['Doldurma musluğu',[
 ['Airfel','Digifel',171.97],['Alarko','Harmony',497.52],['Arçelik','DGK',171.97],['Ariston','Alteas X',277.38],['Baykan','Ay Serisi',171.97],['Baymak','Dolcevita',221.12],['Beko','BK EK LCD',171.37],['Bosch','Class 2000',331.68],['Buderus','Delta',276.40],['Daikin','Premix NDJ',221.12],['Daylux','Eco',221.12],['Ferroli','Divatech F24 D',171.37],['ECA','Calora',171.37],['Ferroli','Domiproject',552.80],['Immergas','Eolo Mini',276.40],['Protherm','Leopard',171.37],['Vaillant','Turbotec',287.45],['Viessmann','Vitopend 100',287.45],['Airfel','Digifel Duo',171.37],['Airfel','Digifel Condense',171.37],['Airfel','Digifel Premix',171.37],['Airfel','Digifix',171.37]]]
 };
 const base='https://www.kombiparcamerkezi.com/';
 const catalog=db.supplierPriceCatalog||(db.supplierPriceCatalog=[]);
 const existing=new Map(catalog.map(x=>[x.sourceKey,x]));
 Object.entries(pages).forEach(([slug,entry])=>{const [category,rows]=entry;rows.forEach(([brand,model,price])=>{const sourceKey='KPM-'+slug+'-'+brand+'-'+model;const row={sourceKey,device:'Kombi',brand,model,name:brand+' '+model+' Kombi '+category,category,price,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:base+slug,priceCheckedAt:'2026-12-12'};if(existing.has(sourceKey))Object.assign(existing.get(sourceKey),row);else{catalog.push(row);existing.set(sourceKey,row);}})});
 // Fan motoru sayfa 1 fiyatı ve yeni görünen modellerle senkronize et.
 const fan=[['Airfel','Digifel'],['Ariston','Egis'],['Airfel','Digifix'],['Airfel','Digifel Duo'],['Alarko','Serena'],['Alarko','Trendy'],['Alarko','Trendy D'],['Arçelik','DGK 20 EKT M'],['Ariston','Clas'],['Ariston','Egis Plus'],['Ariston','Genus'],['Ariston','Matis'],['Baykan','Lena'],['Baykan','Yıldız Plus'],['Baymak','Energy'],['Baymak','Falke'],['Baymak','Lambert'],['Baymak','Luna 3'],['Baymak','Luna 5'],['Baymak','Ocean'],['Beko','BK EK LCD'],['Baymak','Energy Digit'],['Beko','BK HK LCD'],['Beko','BK HR LCD']];
 fan.forEach(([brand,model])=>{const sourceKey='KPM-fan-motoru-'+brand+'-'+model;const row={sourceKey,device:'Kombi',brand,model,name:brand+' '+model+' Kombi Fan Motoru',category:'Fan motoru',price:1589.30,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:base+'fan-motoru',priceCheckedAt:'2026-12-12'};if(existing.has(sourceKey))Object.assign(existing.get(sourceKey),row);else{catalog.push(row);existing.set(sourceKey,row);}});
})();
// KPM ek kataloglar: Gaz Valfi, Sirkülasyon Pompası, Hava Prosestatı, Plaka Eşanjör ve Isı Sensörü.
// Sayfalarda KDV dahil görünen fiyatlar kaydedilir. USD fiyatlar 12.12.2026 USD/TRY 51.2009 ile TL'ye çevrilir; kaynak tutar ve kur ayrıca saklanır.
(function seedKpmMoreParts(){
 const fx=51.2009, base='https://www.kombiparcamerkezi.com/';
 const pages={
 'gaz-valfi':['Gaz valfi','USD',[
 ['Vaillant','Turbotec',172.62],['Airfel','Digifel',63.48],['Alarko','Harmony',63.48],['Arçelik','DGK',63.48],['Ariston','Alteas X',63.48],['Baykan','Ay Serisi',63.48],['Baymak','Luna 3',63.48],['Beko','BK EK LCD',63.48],['Bosch','Class 2000',63.48],['Daikin','Premix NDJ',85.76],['Daylux','Eco',63.48],['Demirdöküm','Aden',63.48],['ECA','Calora',109.14],['Ferroli','Domiproject',63.48],['Immergas','Eolo Mini',63.48],['Protherm','Leopar',122.51],['Viessmann','Vitopend 100',63.48],['Airfel','Digifel Duo',63.48],['Airfel','Digifel Condense',63.48],['Airfel','Digifel Premix',63.48],['Airfel','Digifix',63.48],['Airfel','Talia',63.48],['Airfel','Integrity',63.48],['Airfel','Logic',63.48]]],
 'sirkulasyon-pompasi':['Sirkülasyon pompası','TRY',[
 ['Demirdöküm','Totaline Wilo',1734.94],['Demirdöküm','Duca Wilo',1734.94],['Demirdöküm','Totaline Grundfos',1734.94],['Demirdöküm','Duca Grundfos',1734.94],['Demirdöküm','Baff Grundfos',1734.94],['Demirdöküm','Pump Wilo',1748.82],['Demirdöküm','Duca GPD Çizgili',2442.79],['Demirdöküm','Baff GPD Çizgili',2442.79],['Demirdöküm','Generous GPD Çizgili',2442.79],['Demirdöküm','Era Wilo',1748.82],['Demirdöküm','Grundfos',3997.30],['Demirdöküm','Wilo',3608.67],['Altus','Grundfos',3997.30],['Altus','Wilo',3608.67],['Altus','Totaline Wilo',1734.94],['Altus','Duca Wilo',1734.94],['Altus','Totaline Grundfos',1734.94],['Altus','Duca Grundfos',1734.94],['Altus','Baff Grundfos',1734.94],['Altus','Pump Wilo',1748.82],['Ariston','Wilo',3608.67],['Ariston','Wilo 7-44W',6662.16],['Ariston','Wilo 15/6',2498.31]]],
 'hava-prosestati':['Hava prosestatı','USD',[
 ['Airfel','Digifel',9.82],['Alarko','Harmony',9.82],['Altus','AL H',9.82],['Arçelik','DGK',10.97],['Ariston','Cares',9.82],['Auer','Maximax',9.82],['Baykan','Güneş',9.82],['Baymak','Eco',9.82],['Beko','BK EK LCD',9.82],['Daylux','Eco',9.82],['Demirdöküm','Aden',9.82],['ECA','Calora',9.82],['Ferroli','Bluehelix',9.82],['Fondital','Delfis',9.82],['Immergas','Eolo Mini',9.82],['Protherm','Leon',9.82],['Sanica','Energy',9.82],['Termoteknik','Lotus',9.82],['Vaillant','Turbotec',11.24],['Viessmann','Vitopend 100',12.06],['Airfel','Digifel Duo',9.82],['Airfel','Digifel Condens',12.06],['Airfel','Digifix',9.82],['Airfel','Talia',9.82]]],
 'plaka-esanjor':['Plaka eşanjör','TRY',[
 ['Demirdöküm','Aden',890.46],['Airfel','Digifel',890.46],['Alarko','Serena',890.46],['Arçelik','DGK 20 EK',890.46],['Ariston','Cares',890.46],['Baykan','Güneş',890.46],['Baymak','Dolcevita',890.46],['Beko','BK EK LCD',890.46],['Bosch','Class 2000',1172.53],['Daikin','Condens',890.46],['Daylux','Eco',890.46],['ECA','Confeo',890.46],['Ferroli','Domiproject F24D',890.46],['Demirdöküm','Adonis',890.46],['Demirdöküm','Ademix',890.46],['Demirdöküm','Atromix',890.46],['Demirdöküm','Atron',890.46],['Demirdöküm','Atron Condense',890.46],['Demirdöküm','HK',890.46],['Demirdöküm','Isofast',890.46],['Demirdöküm','Isomix',890.46],['Demirdöküm','Kalisto',890.46],['Demirdöküm','Millennium',890.46],['Demirdöküm','Millennium Plus',890.46]]],
 'isi-sensoru':['Isı sensörü','USD',[
 ['Airfel','Digifel',2.25],['Alarko','Harmony',2.25],['Altus','AL H',2.81],['Arçelik','Atria',2.47],['Ariston','Alixia',3.37],['Auer','Maximax',2.81],['Baykan','Güneş',2.25],['Baymak','Duotec',2.25],['Beko','BK EK LCD',2.36],['Bosch','Class 2000',4.50],['Daikin','Condens',2.81],['Daylux','Eco',2.81],['Demirdöküm','Aden',2.25],['ECA','Calora',2.36],['Ferroli','Bluehelix',4.50],['Fondital','Delfis',4.50],['Immergas','Eolo Mini',2.81],['Protherm','Leopard',2.25],['Sanica','Energy',2.47],['Termodinamik','Taurus',2.81],['Termoteknik','Logic',2.81],['Vaillant','Turbotec',5.62],['Viessmann','Vitopend 100',4.50],['Warmhaus','Enerwa',5.62]]]
 };
 const catalog=db.supplierPriceCatalog||(db.supplierPriceCatalog=[]), existing=new Map(catalog.map(x=>[x.sourceKey,x]));
 Object.entries(pages).forEach(([slug,entry])=>{const [category,currency,rows]=entry;rows.forEach(([brand,model,sourcePrice])=>{const sourceKey='KPM-'+slug+'-'+brand+'-'+model;const price=currency==='USD'?Math.round(sourcePrice*fx*100)/100:sourcePrice;const row={sourceKey,device:'Kombi',brand,model,name:brand+' '+model+' Kombi '+category,category,price,sourcePrice,sourceCurrency:currency,exchangeRate:currency==='USD'?fx:1,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:base+slug,priceCheckedAt:'2026-12-12'};if(existing.has(sourceKey))Object.assign(existing.get(sourceKey),row);else{catalog.push(row);existing.set(sourceKey,row);}})});
 // Fan motoru sayfa 1: sitedeki USD fiyatlarını TL karşılığına çevir ve kaynak tutarı koru.
 const fan=[['Airfel','Digifel',49.78],['Ariston','Egis',52.10],['Airfel','Digifix',49.78],['Airfel','Digifel Duo',50.36],['Alarko','Serena',48.62],['Alarko','Trendy',49.78],['Alarko','Trendy D',49.78],['Arçelik','DGK 20',48.62],['Arçelik','DGK 20 EKT M',48.62],['Ariston','Clas',52.10],['Ariston','Egis Plus',52.10],['Ariston','Genus',52.10],['Ariston','Matis',52.10],['Baykan','Lena',47.47],['Baykan','Yıldız Plus',47.47],['Baymak','Energy',50.94],['Baymak','Falke',50.94],['Baymak','Lambert',50.94],['Baymak','Lambert BN-FN',50.94],['Baymak','Luna',49.20],['Baymak','Luna 3',49.20],['Baymak','Luna 5',49.78],['Baymak','Ocean',47.47],['Beko','BK EK LCD',47.47]];
 fan.forEach(([brand,model,sourcePrice])=>{const sourceKey='KPM-fan-motoru-'+brand+'-'+model,price=Math.round(sourcePrice*fx*100)/100,row={sourceKey,device:'Kombi',brand,model,name:brand+' '+model+' Kombi Fan Motoru',category:'Fan motoru',price,sourcePrice,sourceCurrency:'USD',exchangeRate:fx,vatIncluded:true,source:'Kombi Parça Merkezi',sourceUrl:base+'fan-motoru',priceCheckedAt:'2026-12-12'};if(existing.has(sourceKey))Object.assign(existing.get(sourceKey),row);else{catalog.push(row);existing.set(sourceKey,row);}});
})();

// Kombi marka/model kataloğu: mevcut kullanıcı ayarlarını koruyarak eksikleri bir kez ekle.
(function mergeKombiCatalog(){
 const rows=[
 ['DemirDöküm',['Nitromix İoni','Nitromix','Nitromix P','AdemiX','Atromix','Vintomix','İsomix','Atron','Nitron','Solaris','Kalisto','Nirvana','Neva','Tayros']],
 ['Vaillant',['ecoTEC intro VUW','ecoTEC pure','ecoTEC pro','ecoTEC plus','ecoTEC plus VUI (Boylerli)','ecoTEC exclusive','turboTEC pro','turboTEC plus']],
 ['Bosch',['Condens 1200 W','Condens 2200i W','Condens 2500 W (Çift Yoğuşmalı)','Condens 7000i W','Condens 8700i W','Class 6000 W','Greenstar']],
 ['Buderus',['Logamax plus GB062','Logamax plus GB122i','Logamax plus GB122i.2','Logamax plus GB172i','Logamax plus GB172i.2','Logamax plus GB182i.2','Logamax plus GB192i']],
 ['Viessmann',['Vitodens Classic','Vitodens 050-W','Vitodens 100-W','Vitodens 111-W','Vitodens Trend','Vitodens Connect','Vitodens 200-W']],
 ['E.C.A.',['Citius Premix','Proteus Premix','Calora Premix','Confeo Premix','Komas Premix','Fortea','Scot','Gerda']],
 ['Baymak',['Duotec Compact Premix','Lunatec Premix','Brötje WGB','Brötje Ecotherm Compact','Lambert Attivo','Lambert Lx','Elegant Plus','Elegant Prime','Falkon']],
 ['Daikin',['NDJ Smart Premix','NDJ-T Premix','VZ Premix','CSU Premix','İcon Premix','D2C Premix']],
 ['Alarko',['Seradens Super','Seradens Super Plus (Çift Yoğuşmalı)','Super Fit','Smart Fit','Carrier Serisi']],
 ['Warmhaus',['Ewa Premix','Ewa Full Premix','Minerwa','Lawina','Enerwa']],
 ['Protherm',['Puma Condens','Lynx Condens','Leopard','Panther Condens']],
 ['Ariston',['Alteas One Net','Genus One Net','Cares S','Clas One','HS X']],
 ['Airfel',['Maestro Optimum Premix','Digifel Premix','Lotus']],
 ['Ferroli',['Bluehelix Tech','Bluehelix Pro','Divatop','Domiproject','Econcept']],
 ['Arçelik / Beko',['Atria Pro Premix','KBI Serisi','Beko Yoğuşmalı Serisi']],
 ['Sanica',['Kral','Eco','Nehir','Sanica Elektrikli Kombi']]
 ];
 const norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const mergeList=(current,additions)=>{let out=[],seen=new Set();[...(Array.isArray(current)?current:[]),...additions].forEach(v=>{let k=norm(v);if(k&&!seen.has(k)){out.push(String(v).trim());seen.add(k)}});return out};
 let changed=false;
 const brands=mergeList(db.settings.stockKombiBrands||['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Viessmann','Diğer'],rows.map(x=>x[0]));
 if(JSON.stringify(brands)!==JSON.stringify(db.settings.stockKombiBrands)){db.settings.stockKombiBrands=brands;changed=true;}
 let rawMappings=Array.isArray(db.settings.serviceKombiBrandModels)?db.settings.serviceKombiBrandModels:[],mappings=[],mappingIndex=new Map();
 rawMappings.forEach(line=>{let i=String(line).indexOf(':');if(i<1)return;let brand=String(line).slice(0,i).trim(),models=String(line).slice(i+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean),key=norm(brand);if(!key)return;if(mappingIndex.has(key)){let at=mappingIndex.get(key),prev=mappings[at],pi=prev.indexOf(':');mappings[at]=prev.slice(0,pi+1)+' '+mergeList(prev.slice(pi+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean),models).join(', ');}else{mappingIndex.set(key,mappings.length);mappings.push(brand+': '+mergeList(models,[]).join(', '));}});
 if(JSON.stringify(mappings)!==JSON.stringify(rawMappings))changed=true;
 rows.forEach(([brand,models])=>{
   const idx=mappings.findIndex(line=>norm(String(line).split(':')[0])===norm(brand));
   if(idx<0){mappings.push(brand+': '+models.join(', '));changed=true;}
   else{
     const line=mappings[idx],colon=line.indexOf(':');if(colon<0)return;
     const existing=line.slice(colon+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean),merged=mergeList(existing,models);
     if(JSON.stringify(existing)!==JSON.stringify(merged)){mappings[idx]=line.slice(0,colon+1)+' '+merged.join(', ');changed=true;}
   }
 });
 if(JSON.stringify(mappings)!==JSON.stringify(db.settings.serviceKombiBrandModels||[])){db.settings.serviceKombiBrandModels=mappings;changed=true;}
 if(changed){try{localStorage.setItem('tvpro_db',JSON.stringify(db));}catch(migrationError){console.error('TERMOVEX ilk açılış katalog ayarları kaydedilemedi',migrationError);}}
})();
// Klima marka/model kataloğu: mevcut kullanıcı eşleştirmelerini koruyup eksik marka ve modelleri tamamlar.
(function mergeKlimaCatalog(){
 const rows=[
 ['Arçelik',['Ekolojik','Prosmart Inverter','A++ Inverter','Mirror Prosmart','12325','18325','24325']],
 ['Beko',['Inverter','Ekolojik','A++ Inverter','31825','31826','31225']],
 ['Daikin',['Sensira','Shira Eco','Shira Plus','Stylish','Perfera','Emura','Ururu Sarara','Comfora']],
 ['Mitsubishi Electric',['Enviro','Kirigamine Zen','Kirigamine Style','Premium','Legendera','Heavy Industries']],
 ['Mitsubishi Heavy Industries',['SRK-ZS','SRK-ZR','SRK-ZSX','Diamond']],
 ['Bosch',['Climate 2000','Climate 3000i','Climate 5000i','Climate 6000i']],
 ['Vestel',['Flora Doğa','Flora Inverter','Bio Plus','Vega']],
 ['Samsung',['WindFree','WindFree Premium','AR35','AR50','Luzon']],
 ['LG',['Dualcool','Dual Inverter','Artcool','Standard Plus','Deluxe']],
 ['Gree',['Pular','Fairy','Amber','Lomo','Muse','G-Tech']],
 ['Midea',['Xtreme Save','All Easy Pro','Breezeless','Mission Pro','Blanc']],
 ['Toshiba',['Seiya','Shorai Edge','Haori','Daiseikai']],
 ['Fujitsu',['KM','LM','KG','ASYG Serisi']],
 ['Panasonic',['TZ Serisi','BZ Serisi','Etherea','Compact']],
 ['Airfel',['LTXM','LTXN','Inverter']],
 ['Baymak',['Elegant Prime','Elegant Plus','Elegant Soft','Elegant'],],
 ['Altus',['Inverter','A++ Duvar Tipi']],
 ['Regal',['Inverter','R32 Duvar Tipi']],
 ['General',['ASHG Serisi','ASYG Serisi']],
 ['Haier',['Pearl','Flexis','Tundra','Expert']],
 ['Diğer',['Diğer']]
 ];
 const norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const merge=(a,b)=>{let out=[],seen=new Set();[...(Array.isArray(a)?a:[]),...b].forEach(v=>{let k=norm(v);if(k&&!seen.has(k)){out.push(String(v).trim());seen.add(k)}});return out};
 let changed=false;
 let brands=merge(db.settings.stockKlimaBrands||[],rows.map(r=>r[0]));
 if(JSON.stringify(brands)!==JSON.stringify(db.settings.stockKlimaBrands||[])){db.settings.stockKlimaBrands=brands;changed=true;}
 let raw=Array.isArray(db.settings.serviceKlimaBrandModels)?db.settings.serviceKlimaBrandModels:[],maps=[],idx=new Map();
 raw.forEach(line=>{let p=String(line).indexOf(':');if(p<1)return;let brand=String(line).slice(0,p).trim(),models=String(line).slice(p+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean),k=norm(brand);if(!k)return;if(idx.has(k)){let n=idx.get(k),q=maps[n].indexOf(':');maps[n]=maps[n].slice(0,q+1)+' '+merge(maps[n].slice(q+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean),models).join(', ')}else{idx.set(k,maps.length);maps.push(brand+': '+merge([],models).join(', '))}});
 rows.forEach(([brand,models])=>{let n=maps.findIndex(line=>norm(line.slice(0,line.indexOf(':')) )===norm(brand));if(n<0){maps.push(brand+': '+models.join(', '));changed=true}else{let p=maps[n].indexOf(':'),old=maps[n].slice(p+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean),next=merge(old,models);if(JSON.stringify(old)!==JSON.stringify(next)){maps[n]=maps[n].slice(0,p+1)+' '+next.join(', ');changed=true}}});
 if(JSON.stringify(maps)!==JSON.stringify(raw)){db.settings.serviceKlimaBrandModels=maps;changed=true;}
 let models=merge(db.settings.stockKlimaModels||[],['Inverter','Duvar tipi','Salon tipi','Kaset tipi','Multi split','Diğer']);
 if(JSON.stringify(models)!==JSON.stringify(db.settings.stockKlimaModels||[])){db.settings.stockKlimaModels=models;changed=true;}
 if(changed)localStorage.setItem('tvpro_db',JSON.stringify(db));
})();
// Excel fiyat kataloğunu uygulamanın kalıcı veritabanına ekle. Katalog ayrıca
// supplierPriceCatalog alanında tutulduğu için normal TERMOVEX yedeğine dahildir.
function tvxEnsureExcelCatalog(inputRows,inputVersion){
 const rows=Array.isArray(inputRows)?inputRows:(Array.isArray(window.TVX_EXCEL_PART_CATALOG)?window.TVX_EXCEL_PART_CATALOG:[]);
 if(!Array.isArray(db.supplierPriceCatalog))db.supplierPriceCatalog=[];
 if(!db.settings||typeof db.settings!=='object')db.settings={};
 const norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 // Yeni Excel kataloğunda bulunan aynı ürünlerin eski otomatik KPM seed satırlarını temizle.
 // Kullanıcının elle fiyat güncellediği kayıtlar korunur.
 const inputKeys=new Set(rows.map(x=>x.sourceKey));
 const inputTuples=new Set(rows.map(x=>[x.device,x.brand,x.model,x.category].map(norm).join('|')));
 db.supplierPriceCatalog=db.supplierPriceCatalog.filter(x=>{
  const tuple=[x.device,x.brand,x.model,x.category].map(norm).join('|');
  const legacyKpm=String(x.source||'').includes('Kombi Parça Merkezi')&&!inputKeys.has(x.sourceKey);
  return !(legacyKpm&&inputTuples.has(tuple)&&!x.manualPriceUpdate);
 });
 let added=0,updated=0;
 rows.forEach(row=>{
  // Aynı cihaz/marka/model/malzeme için farklı fiyatlı birden fazla satır olabilir.
  // Bu nedenle kayıtlar yalnızca benzersiz sourceKey üzerinden güncellenir; benzer satırlar birleştirilmez.
  let current=db.supplierPriceCatalog.find(x=>x.sourceKey===row.sourceKey);
  if(current){
   const salePrice=current.salePrice,manualPriceUpdate=current.manualPriceUpdate;
   if(!manualPriceUpdate)current.price=row.price;
   Object.assign(current,{device:row.device,brand:row.brand,model:row.model,name:row.name,category:row.category,currency:row.currency,vatIncluded:row.vatIncluded,source:row.source,sourceFile:row.sourceFile,sourceUrl:row.sourceUrl,priceCheckedAt:row.priceCheckedAt,sourceKey:row.sourceKey});
   if(salePrice!==undefined)current.salePrice=salePrice;
   if(manualPriceUpdate)current.manualPriceUpdate=true;
   updated++;
  }else{db.supplierPriceCatalog.push({...row});added++;}
 });
 db.settings.excelCatalogVersion=inputVersion||window.TVX_EXCEL_PART_CATALOG_VERSION||'2026-12-12-v1';
 db.settings.excelCatalogRecordCount=rows.length;
 db.settings.excelCatalogAddedAt=db.settings.excelCatalogAddedAt||'2026-12-12';
 return {added,updated,total:db.supplierPriceCatalog.length};
}
 tvxEnsureExcelCatalog();
function tvxImportCatalogFile(event){const file=event&&event.target&&event.target.files&&event.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=function(){try{const parsed=JSON.parse(String(reader.result||''));if(!parsed||!Array.isArray(parsed.records)||!parsed.records.length)throw new Error('Katalogda ürün kaydı bulunamadı.');const rows=parsed.records.filter(r=>r&&r.device&&r.brand&&r.model&&r.category&&Number(r.price)>0&&r.sourceKey);if(!rows.length)throw new Error('Geçerli fiyat kaydı bulunamadı.');const result=tvxEnsureExcelCatalog(rows,parsed.catalogVersion||parsed.sourceDate||'json-import');save();alert('Fiyat kataloğu yüklendi.\nYeni kayıt: '+result.added+'\nGüncellenen: '+result.updated+'\nToplam katalog: '+result.total); }catch(err){alert('Katalog yüklenemedi: '+(err&&err.message?err.message:'Dosya biçimi geçersiz.'));}finally{event.target.value='';}};reader.onerror=function(){alert('Dosya okunamadı.');event.target.value='';};reader.readAsText(file,'UTF-8');}
const TR_PROVINCES=['İstanbul','Adana','Adıyaman','Afyonkarahisar','Ağrı','Amasya','Ankara','Antalya','Artvin','Aydın','Balıkesir','Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Edirne','Elazığ','Erzincan','Erzurum','Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkari','Hatay','Isparta','Mersin','İzmir','Kars','Kastamonu','Kayseri','Kırklareli','Kırşehir','Kocaeli','Konya','Kütahya','Malatya','Manisa','Kahramanmaraş','Mardin','Muğla','Muş','Nevşehir','Niğde','Ordu','Rize','Sakarya','Samsun','Siirt','Sinop','Sivas','Tekirdağ','Tokat','Trabzon','Tunceli','Şanlıurfa','Uşak','Van','Yozgat','Zonguldak','Aksaray','Bayburt','Karaman','Kırıkkale','Batman','Şırnak','Bartın','Ardahan','Iğdır','Yalova','Karabük','Kilis','Osmaniye','Düzce'];function newCustomerId(){let id;do{id='TVM-'+syncedNow().toISOString().slice(0,10).replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,8).toUpperCase()}while(db.customers.some(c=>c.id===id));return id}db.customers.forEach(c=>{if(!c.id)c.id=newCustomerId();if(!c.registrationDate)c.registrationDate=c.createdAt||syncedNow().toISOString()});localStorage.setItem('tvpro_db',JSON.stringify(db));let page='Özet';let query='';let customerDistrictFilter='';let customerDateFilter='';let socialView='home';let serviceAppointmentPickerOpen=false;let replyCategoryFilter='Genel';let showAssignedAppointments=false;let selectedCustomerIndex=null;let selectedStaffAccount=null;let staffAssignmentTarget='';function load(){try{return JSON.parse(localStorage.getItem('tvpro_db'))||{customers:[],services:[],appointments:[],staff:[],stock:[],transactions:[],spareParts:[],banks:[],secondhand:[],settings:{}}}catch(e){return {customers:[],services:[],appointments:[],staff:[],stock:[],transactions:[],spareParts:[],banks:[],secondhand:[],settings:{}}}}function save(){localStorage.setItem('tvpro_db',JSON.stringify(db));try{if(window.TermovexNative&&TermovexNative.cacheBackupData){TermovexNative.cacheBackupData(JSON.stringify({app:'TERMOVEX.PRO',version:2,dataVersion:2,createdAt:new Date().toISOString(),data:db}))}}catch(e){console.warn('TERMOVEX yedek önbelleği güncellenemedi',e)}render()}
try{if(!Storage.prototype.__tvxBackupHook){const tvxStorageSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){tvxStorageSetItem.call(this,key,value);if(key==='tvpro_db'&&this===localStorage){try{const snapshot=JSON.parse(String(value));if(window.TermovexNative?.cacheBackupData)TermovexNative.cacheBackupData(JSON.stringify({app:'TERMOVEX.PRO',version:2,dataVersion:2,createdAt:new Date().toISOString(),data:snapshot}));}catch(e){console.warn('TERMOVEX yedek önbelleği güncellenemedi',e)}}};Storage.prototype.__tvxBackupHook=true;}}catch(e){}
window.addEventListener('pagehide',()=>{try{if(window.TermovexNative?.cacheBackupData)TermovexNative.cacheBackupData(JSON.stringify({app:'TERMOVEX.PRO',version:2,dataVersion:2,createdAt:new Date().toISOString(),data:db}));}catch(e){}});function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function money(n){return (Number(n)||0).toLocaleString('tr-TR',{style:'currency',currency:'TRY'})}const pages=['Yaklaşan Ödemeler','Takvim','Randevular','Müşteriler','Servisler','Muhasebe','Yedek Parça','İkinci El Cihazlar','Hesaplamalar','Bankalar','Raporlar','Personel','Sosyal Medya','Yedekleme'];function nav(){let t=document.getElementById('tabs');t.style.display=page==='Özet'?'none':'flex';t.innerHTML=`<button class="${page==='Özet'?'active':''}" style="background:#2781c5;color:#fff;border-color:#2781c5;font-weight:800" onclick="go('Özet')">⌂ Ana Sayfa</button>`+pages.map(p=>`<button class="${page===p?'active':''}" onclick="go('${p}')">${p}</button>`).join('')}function go(p){page=p;query='';if(p!=='Sosyal Medya')socialView='home';render()}function field(label,name,type='text',placeholder='',value=''){return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" placeholder="${placeholder}" value="${esc(value)}"></div>`}function select(label,name,opts){return `<div class="field"><label>${label}</label><select name="${name}">${opts.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div>`}function settingList(key,defaults=[]){let v=db.settings[key];return Array.isArray(v)&&v.length?v:defaults}function settingOptions(key,defaults=[]){return settingList(key,defaults)}function settingsTextarea(label,key,defaults){return `<div class="field"><label>${label} (her satıra bir seçenek)</label><textarea name="${key}" rows="4" placeholder="Her satıra bir seçenek yazın">${esc(settingList(key,defaults).join('\n'))}</textarea></div>`}function vatRate(){let n=Number(db.settings.vatRate);return Number.isFinite(n)&&n>=0?n:20}function form(title,fields,submit){return `<div class="panel"><h2>${title}</h2><form onsubmit="${submit}(event)">${fields}<button class="btn gold" type="submit">Kaydet</button></form></div>`}function list(items,kind){if(!items.length)return '<div class="empty">Henüz kayıt yok.</div>';return `<div class="list">${items.map((x,i)=>`<div class="item"><div><strong>${esc(x.name||x.customer||x.title||'Kayıt')}</strong><div class="sub">${esc(x.detail||x.phone||x.date||x.brand||'')}</div>${x.signature?`<img src="${x.signature}" alt="Müşteri imzası" style="display:block;max-width:260px;width:100%;height:75px;object-fit:contain;object-position:left center;border:1px solid #dce5eb;border-radius:8px;margin-top:8px;background:#fff">`:''}</div><div class="actions"><button class="btn light" onclick="del('${kind}',${i})">Sil</button></div></div>`).join('')}</div>`}function del(k,i){if(confirm('Bu kayıt silinsin mi?')){db[k].splice(i,1);save()}}function filtered(arr){return arr.filter(x=>JSON.stringify(x).toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')))}function searchbox(){return `<div class="search"><input placeholder="Kayıtlarda ara..." value="${esc(query)}" oninput="query=this.value;render()"></div>`}
function loadAppointmentIntoService(i,button){
 const x=db.appointments[i];if(!x)return;
 if(typeof tvxCurrentStaffSession!=='undefined'&&tvxCurrentStaffSession&&typeof tvxAllowed==='function'&&!tvxAllowed('Servisler')){alert('Teknik Servis Formu bölümünü açma yetkiniz yok. Yöneticiyle görüşün.');return}
 // TSF düğmesine her basıldığında önce Teknik Servis Formu sayfasını aç.
 go('Servisler');
 let f=document.getElementById('serviceForm');
 if(!f){page='Servisler';render();f=document.getElementById('serviceForm')}
 if(!f){alert('Teknik Servis Formu sayfası açılamadı. Lütfen tekrar deneyin.');return}
 const existing=x.serviceRecordId?db.services.find(v=>v.id===x.serviceRecordId):null;
 if(existing&&!confirm('Bu randevudan daha önce teknik servis formu oluşturulmuş. Yeni bir form daha açılsın mı?')){
   const existingIndex=db.services.indexOf(existing);if(existingIndex>=0&&typeof viewService==='function')viewService(existingIndex);
   return;
 }
 const customer=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr-TR')===(x.customer||'').trim().toLocaleLowerCase('tr-TR'));
 const put=(name,value)=>{const control=f.elements[name];if(control)control.value=value??''};
 put('customer',x.customer||'');put('servicePhone',x.phone||customer?.phone||'');put('serviceAddress',appointmentAddressText(x)||customer?.address||'');
 put('appointmentNote',x.note||'');put('appointmentId',String(x.id||i));
 const device=x.serviceType||'Kombi';
 if(f.elements.device){if([...f.elements.device.options].some(option=>option.value===device))f.elements.device.value=device;else f.elements.device.value='Diğer'}
 if(typeof updateServiceDeviceOptions==='function')updateServiceDeviceOptions();
 if(f.elements.brand&&x.brand){f.elements.brand.value=x.brand;if(typeof updateServiceBrandModels==='function')updateServiceBrandModels()}
 if(f.elements.model&&x.model)f.elements.model.value=x.model;
 put('fee',Number(x.amount)||0);if(f.elements.vat)f.elements.vat.checked=!!x.vatApplied;
 put('technician',x.technician||'Atanmadı');put('date',(x.date||'').slice(0,10)||syncedNow().toISOString().slice(0,10));put('workDone',x.note||'');
 if(typeof updateServiceTotal==='function')updateServiceTotal();
 if(button)button.classList.add('saved-yellow');
 f.scrollIntoView({behavior:'smooth',block:'start'});
 const title=document.querySelector('#app h1');if(title)title.focus?.();
 alert('Randevu bilgileri Teknik Servis Formu sayfasına aktarıldı. Formu kontrol edip kaydedebilirsiniz.');
}
function localDateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}function localTomorrowKey(){let d=syncedNow();d.setDate(d.getDate()+1);return localDateKey(d)}let appointmentFilter='today',rangeStart=localDateKey(syncedNow()),rangeEnd=localDateKey(syncedNow());function appointmentCards(search=false){let today=localDateKey(syncedNow()),tomorrowDate=localTomorrowKey(),arr=filtered(db.appointments).filter(x=>{let d=(x.date||'').slice(0,10);if(search)return true;if(appointmentFilter==='today')return d===today;if(appointmentFilter==='tomorrow')return d===tomorrowDate;if(appointmentFilter==='range')return (!rangeStart||d>=rangeStart)&&(!rangeEnd||d<=rangeEnd);return true}).sort((x,y)=>{let a=x.date||'9999-12-31',b=y.date||'9999-12-31';return a.localeCompare(b)});if(!arr.length)return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';return arr.map(x=>{let i=db.appointments.indexOf(x),dt=x.date?x.date.replace('T',' '):'Tarih belirtilmedi',phone=x.phone||db.customers.find(c=>c.name===x.customer)?.phone||'',wa=phone?`https://wa.me/${phone.replace(/\D/g,'')}`:'';return `<article class="item appointment"><div class="date">${esc(dt)}</div><span class="service-tag">${esc(x.title||'Servis')}</span><div class="customer"><span>${esc(x.customer||'Müşteri')}</span><span class="time-badge">${esc((x.date||'').includes('T')?(x.date||'').slice(11,16):'--:--')}</span></div><div class="detail">${esc(phone?'Tel: '+phone+'\n':'')}${esc(x.detail||'')}${x.amount?'\n'+money(x.amount):''}${x.status?'\n'+esc(x.status):''}${x.technician?'\nUsta: '+esc(x.technician):''}</div><div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" style="width:auto;padding:10px 14px;border-radius:10px;font-size:14px" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button><button class="btn done" onclick="completeAppointment(${i})">Tamamlandı</button><button class="btn danger" onclick="del('appointments',${i})">Sil</button>${wa?`<button class="btn whatsapp" onclick="window.open('${wa}','_blank')">◉</button>`:''}</div></article>`}).join('')}let appointmentPageFilter='all',appointmentPageStart=syncedNow().toISOString().slice(0,10),appointmentPageEnd=syncedNow().toISOString().slice(0,10),appointmentRangeOpen=false;function applyAppointmentRange(){appointmentPageStart=document.getElementById('appointmentStart').value;appointmentPageEnd=document.getElementById('appointmentEnd').value;appointmentPageFilter='range';render()}function showAllAppointments(){appointmentPageFilter='all';render()}function appointmentPageCards(){let arr=filtered(db.appointments).filter(x=>{let d=(x.date||'').slice(0,10);return appointmentPageFilter!=='range'||((!appointmentPageStart||d>=appointmentPageStart)&&(!appointmentPageEnd||d<=appointmentPageEnd))}).sort((x,y)=>{let now=syncedNow().getTime(),ta=x.date?new Date(x.date).getTime():Infinity,tb=y.date?new Date(y.date).getTime():Infinity,fa=ta>=now,fb=tb>=now;if(!Number.isFinite(ta))ta=Infinity;if(!Number.isFinite(tb))tb=Infinity;if(fa!==fb)return fa?-1:1;return fa?ta-tb:tb-ta});if(!arr.length)return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';return arr.map(x=>{let i=db.appointments.indexOf(x),dt=(x.date||'').replace('T',' '),phone=x.phone||db.customers.find(c=>c.name===x.customer)?.phone||'',address=x.address||x.detail||'',wa=phone?'https://wa.me/'+phone.replace(/\D/g,''):'';return `<article class="item appointment"><div class="date"><strong>${esc(dt||'Tarih belirtilmedi')}</strong></div><span class="service-tag">${esc(x.serviceType||x.title||'Servis')}</span><div class="customer"><span>${esc(x.customer||'Müşteri belirtilmedi')}</span><span class="time-badge">${esc((x.date||'').includes('T')?(x.date||'').slice(11,16):'--:--')}</span></div><div class="detail">${phone?'Telefon: '+esc(phone)+'\n':''}${address?'Adres: '+esc(address)+'\n':''}${x.title?'Hizmet: '+esc(x.title)+'\n':''}${x.amount?'Ücret: '+money(x.amount)+'\n':''}${x.vatAmount?'KDV dahil: '+money(x.vatAmount)+'\n':''}${x.note?'Not: '+esc(x.note)+'\n':''}${x.technician&&x.technician!=='Atanmadı'?'Usta: '+esc(x.technician):''}</div>${appointmentTechnicianControl(i,x)}<div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" style="width:auto;padding:10px 14px;border-radius:10px;font-size:14px" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button><button class="btn done" onclick="completeAppointment(${i})">Tamamlandı</button><button class="btn danger" onclick="del('appointments',${i})">Sil</button>${wa?`<button class="btn whatsapp" onclick="window.open('${wa}','_blank')">◉</button>`:''}</div></article>`}).join('')}function completeAppointment(i){let x=db.appointments[i];if(!x)return;let alreadyDone=(x.status||'').toLocaleLowerCase('tr').includes('tamam');if(alreadyDone){alert('Bu randevu zaten tamamlandı. Google yorum mesajı daha önce açıldıysa tekrar gönderilmez.');return}let customer=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===(x.customer||'').trim().toLocaleLowerCase('tr')),phone=(x.phone||customer?.phone||'').replace(/\D/g,'');if(phone.startsWith('0'))phone='90'+phone.slice(1);else if(phone.startsWith('5'))phone='90'+phone;let reviewUrl=(db.settings.googleReviewLink||'https://g.page/r/CXBjyt_qBrf9EBM/review').trim(),msg=`Merhaba ${x.customer||''}, Termovex-Pro'yu tercih ettiğiniz için teşekkür ederiz. Hizmetimizden memnun kaldıysanız Google'da değerlendirmenizi rica ederiz: ${reviewUrl}`;let waUrl=phone.length>=10&&!x.reviewMessageOpenedAt?'https://wa.me/'+phone+'?text='+encodeURIComponent(msg):'';let waWindow=null;if(waUrl){waWindow=window.open(waUrl,'_blank')}x.status='Tamamlandı';postStaffJob('appointment',x,Number(x.vatAmount)||Number(x.amount)||0);if(waUrl&&waWindow){x.reviewMessageOpenedAt=syncedNow().toISOString()}save();if(!phone||phone.length<10)alert('Hizmet tamamlandı. Müşterinin telefon numarası bulunamadığı için WhatsApp mesajı açılamadı. Müşteri kartındaki telefon numarasını kontrol edin.');else if(!waWindow)alert('Hizmet tamamlandı ancak WhatsApp penceresi açılamadı. Tarayıcı açılır pencere iznini kontrol edin.');else alert('WhatsApp mesajı hazırlandı. Göndermek için WhatsApp ekranında Gönder düğmesine basın.')}function editAppointment(i){let x=db.appointments[i];if(!x)return;let customer=prompt('Müşteri adı soyadı',x.customer||'');if(customer===null)return;let phone=prompt('Telefon',x.phone||'');if(phone===null)return;let address=prompt('Adres',x.address||x.detail||'');if(address===null)return;let serviceType=prompt('Hizmet türü (Kombi / Klima / Petek)',x.serviceType||'');if(serviceType===null)return;let title=prompt('Hizmet / İşlem',x.title||'');if(title===null)return;let date=prompt('Tarih ve saat (YYYY-AA-GGTHH:DD)',x.date||'');if(date===null)return;let amount=prompt('Ücret (KDV hariç)',String(x.amount??0));if(amount===null)return;let note=prompt('Not',x.note||'');if(note===null)return;let n=Number(amount);if(!Number.isFinite(n)||n<0){alert('Geçerli ücret girin.');return}Object.assign(x,{customer,phone,address,detail:address,serviceType,title,date,amount:n,note,vatAmount:x.vatApplied?Math.round(n*1.2*100)/100:n});let c=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===customer.trim().toLocaleLowerCase('tr'));if(c){c.phone=phone;c.address=address}save()}
let appointmentBulkEdit=false;
function saveAllAppointments(e){e.preventDefault();let f=e.target,changed=0;for(let i=0;i<db.appointments.length;i++){let amount=Number(String(f.elements['amount_'+i]?.value??'0').replace(',','.'));if(!Number.isFinite(amount)||amount<0){alert((db.appointments[i].customer||'Randevu')+' için geçerli ücret girin.');return}}db.appointments.forEach((x,i)=>{let val=n=>f.elements[n+'_'+i]?.value;if(val('customer')!==undefined){let amount=Number(String(val('amount')??'0').replace(',','.'));let date=val('date')||'';let time=val('time')||'09:00';Object.assign(x,{customer:val('customer').trim(),phone:val('phone').trim(),address:val('address').trim(),detail:val('address').trim(),serviceType:val('serviceType'),title:val('title'),date:date?(date+'T'+time):'',amount,note:val('note'),technician:val('technician')||'Atanmadı',vatAmount:x.vatApplied?Math.round(amount*1.2*100)/100:amount});let c=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===(x.customer||'').trim().toLocaleLowerCase('tr'));if(c){c.phone=x.phone;c.address=x.address}changed++}});localStorage.setItem('tvpro_db',JSON.stringify(db));appointmentBulkEdit=false;render();alert(changed+' randevu kaydı birlikte güncellendi.');}
function cancelBulkAppointmentEdit(){appointmentBulkEdit=false;render()}
function bulkSelect(label,name,opts,value){return `<div class=\"field\"><label>${esc(label)}</label><select name=\"${name}\">${opts.map(v=>`<option value=\"${esc(v)}\" ${String(value||'')===String(v)?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`}function appointmentBulkEditor(){return `<form id="appointmentBulkForm" onsubmit="saveAllAppointments(event)"><div class="panel"><p class="muted">Aşağıdaki tüm kayıtları aynı ekranda düzenleyin. İşiniz bitince en alttaki Kaydet butonuna basın.</p>${db.appointments.map((x,i)=>{let date=(x.date||'').slice(0,10),time=(x.date||'').includes('T')?(x.date||'').slice(11,16):'09:00';return `<div class="item" style="margin:12px 0"><strong>${esc(x.customer||'Randevu '+(i+1))} · ${esc(date)}</strong><div class="grid">${field('Müşteri adı','customer_'+i,'text','',x.customer||'')}${field('Telefon','phone_'+i,'tel','',x.phone||'')}${field('Tarih','date_'+i,'date','',date)}${field('Saat','time_'+i,'time','',time)}${field('Adres','address_'+i,'text','',x.address||x.detail||'')}${bulkSelect('Hizmet türü','serviceType_'+i,[...new Set([...settingOptions('appointmentServiceTypes',['Kombi','Klima','Petek']),x.serviceType||'Kombi'])],x.serviceType||'Kombi')}${field('Hizmet / İşlem','title_'+i,'text','',x.title||'')}${field('Ücret (KDV hariç)','amount_'+i,'number','',String(x.amount??0))}${bulkSelect('Usta / Teknisyen','technician_'+i,['Atanmadı',...db.staff.map(s=>s.name),...(x.technician?[x.technician]:[])],x.technician||'Atanmadı')}</div>${field('Not','note_'+i,'text','',x.note||'')}</div>`}).join('')}<div class="actions" style="justify-content:flex-start"><button class="btn gold" type="submit">Tüm Randevuları Kaydet</button><button class="btn light" type="button" onclick="cancelBulkAppointmentEdit()">Vazgeç</button></div></div></form>`}
let calendarMonth=new Date(syncedNow().getFullYear(),syncedNow().getMonth(),1),calendarSelected=localDateKey(syncedNow());
function calendarShift(n){calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+n,1);render()}
function calendarPick(d){calendarSelected=d;render()}
function nextReminderDate(x){if(!x||!x.date)return null;let d=new Date(x.date+'T'+(x.time||'09:00')+':00'),r=x.repeat||'none';if(!Number.isFinite(d.getTime()))return null;while(d.getTime()<=Date.now()&&r!=='none'){if(r==='daily')d.setDate(d.getDate()+1);else if(r==='weekly')d.setDate(d.getDate()+7);else if(r==='monthly')d.setMonth(d.getMonth()+1);else break}return d}
function reminderSchedule(x){if(!x||x.done)return;let d=nextReminderDate(x),when=d?d.getTime():0;if(when>Date.now()&&window.TermovexNative?.scheduleReminder)TermovexNative.scheduleReminder(String(x.id),when,String(x.title||'TERMOVEX Hatırlatma'),String(x.note||''),String(x.repeat||'none'));}
function reminderCancel(x){if(x&&window.TermovexNative?.cancelReminder)TermovexNative.cancelReminder(String(x.id));}
function addReminder(e){e.preventDefault();let f=e.target,date=f.elements.date.value,time=f.elements.time.value||'09:00',title=f.elements.title.value.trim(),note=f.elements.note.value.trim();if(!title){alert('Hatırlatma başlığı yazın.');return}let when=new Date(date+'T'+time+':00').getTime();if(!date||!Number.isFinite(when)||when<=Date.now()){alert('Gelecekte bir tarih ve saat seçin.');return}let x={id:'RMD-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),date,time,title,note,category:f.elements.category.value,repeat:f.elements.repeat.value,done:false,createdAt:syncedNow().toISOString()};db.reminders.push(x);localStorage.setItem('tvpro_db',JSON.stringify(db));reminderSchedule(x);calendarSelected=date;render();alert('Hatırlatma kaydedildi. Bildirim izni kapalıysa telefon ayarlarından TERMOVEX bildirimlerine izin verin.');}
function completeReminder(i){let x=db.reminders[i];if(!x)return;x.done=true;reminderCancel(x);save()}
function deleteReminder(i){let x=db.reminders[i];if(!x)return;if(!confirm('Bu hatırlatma silinsin mi?'))return;reminderCancel(x);db.reminders.splice(i,1);save()}
function snoozeReminder(i){let x=db.reminders[i];if(!x)return;let d=new Date(Date.now()+15*60000);x.date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');x.time=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');x.done=false;reminderSchedule(x);save()}
function calendarRender(){let y=calendarMonth.getFullYear(),m=calendarMonth.getMonth(),first=new Date(y,m,1),start=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),cells='';for(let i=0;i<start;i++)cells+='<span class="calendar-blank"></span>';for(let d=1;d<=days;d++){let key=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),has=db.reminders.some(x=>x.date===key&&!x.done)||db.appointments.some(x=>(x.date||'').slice(0,10)===key),selected=key===calendarSelected,today=key===syncedNow().toISOString().slice(0,10);cells+=`<button class="calendar-day ${selected?'selected':''} ${today?'today':''}" onclick="calendarPick('${key}')">${d}${has?'<i></i>':''}</button>`}let appts=db.appointments.filter(x=>(x.date||'').slice(0,10)===calendarSelected).sort((a,b)=>(a.date||'').localeCompare(b.date||'')),items=db.reminders.map((x,i)=>({...x,_i:i})).filter(x=>x.date===calendarSelected).sort((a,b)=>(a.time||'').localeCompare(b.time||''));return `<div class="panel calendar-panel"><div class="calendar-head"><button class="btn light" onclick="calendarShift(-1)">‹</button><h2>${calendarMonth.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}</h2><button class="btn light" onclick="calendarShift(1)">›</button></div><div class="calendar-grid calendar-weekdays">${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(x=>`<span>${x}</span>`).join('')}</div><div class="calendar-grid">${cells}</div></div><div class="panel"><h2>Yeni hatırlatma</h2><form onsubmit="addReminder(event)"><div class="grid"><div class="field"><label>Tarih</label><input name="date" type="date" required value="${calendarSelected}"></div><div class="field"><label>Saat</label><input name="time" type="time" required value="09:00"></div></div><div class="field"><label>Hatırlatma başlığı</label><input name="title" required placeholder="Örn. Müşteriyi ara"></div><div class="grid"><div class="field"><label>Kategori</label><select name="category"><option>Genel</option><option>Müşteri araması</option><option>Ödeme takibi</option><option>Servis kontrolü</option><option>Parça siparişi</option><option>Kişisel</option></select></div><div class="field"><label>Tekrarlama</label><select name="repeat"><option value="none">Tek seferlik</option><option value="daily">Her gün</option><option value="weekly">Her hafta</option><option value="monthly">Her ay</option></select></div><div class="field"><label>Not</label><input name="note" placeholder="İsteğe bağlı açıklama"></div></div><button class="btn gold" type="submit">＋ Hatırlatma ve alarm kur</button></form><p class="muted">Alarm, uygulama kapalıyken de Android bildirimi olarak gelir. Android pil ve bildirim ayarları zamanlamayı etkileyebilir.</p></div><h2>${new Date(calendarSelected+'T12:00:00').toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})}</h2><div class="list">${appts.map(x=>`<div class="item"><strong>📅 ${esc((x.date||'').slice(11,16))} · ${esc(x.customer||'Randevu')}</strong><div class="sub">${esc(x.title||x.serviceType||'Servis')} · ${esc(x.technician||'Usta atanmadı')}</div></div>`).join('')}${items.map(x=>`<div class="item"><strong>⏰ ${esc(x._nextTime||x.time||'')} · ${esc(x.title)}</strong><div class="sub">${esc(x.category||'Genel')} · ${x.repeat==='daily'?'Her gün':x.repeat==='weekly'?'Her hafta':x.repeat==='monthly'?'Her ay':'Tek seferlik'} ${x.note?'· '+esc(x.note):''} ${x.done?'· Tamamlandı':''}</div><div class="actions">${!x.done?`<button class="btn done" onclick="completeReminder(${x._i})">Tamamlandı</button><button class="btn light" onclick="snoozeReminder(${x._i})">15 dk ertele</button>`:''}<button class="btn danger" onclick="deleteReminder(${x._i})">Sil</button></div></div>`).join('')}${!appts.length&&!items.length?'<div class="empty">Bu gün için randevu veya hatırlatma yok.</div>':''}</div><div class="panel"><h2>Yaklaşan hatırlatmalar</h2>${db.reminders.filter(x=>!x.done&&nextReminderDate(x)).sort((a,b)=>nextReminderDate(a)-nextReminderDate(b)).slice(0,8).map(x=>`<div class="sub">${esc(x._nextDate||x.date)} ${esc(x._nextTime||x.time)} · <b>${esc(x.title)}</b> ${x.repeat&&x.repeat!=='none'?'· Tekrarlı':''}</div>`).join('')||'<div class="empty">Yaklaşan hatırlatma yok.</div>'}</div>`}
function chooseQuickAccountingCategory(category,button){let input=document.getElementById('quickAccountingCategory');if(input)input.value=category;document.querySelectorAll('.accounting-quick .inline-actions .btn').forEach(b=>b.classList.remove('gold'));if(button)button.classList.add('gold')}
function saveQuickAccountingEntry(){let type=document.getElementById('quickAccountingType')?.value||'Gider',category=document.getElementById('quickAccountingCategory')?.value||'Diğer',date=document.getElementById('quickAccountingDate')?.value||syncedNow().toISOString().slice(0,10),amount=Number(document.getElementById('quickAccountingAmount')?.value||0),title=(document.getElementById('quickAccountingTitle')?.value||'').trim();if(!(amount>0)){alert('Lütfen sıfırdan büyük geçerli bir tutar girin.');return}if(!title)title=category;if(!Array.isArray(db.transactions))db.transactions=[];db.transactions.unshift({type,category,title,amount,date,paymentMethod:'Nakit',detail:'Hızlı muhasebe kaydı'});save();alert(type+' kaydı eklendi.')}
function applyDashboardAppointmentRange(){let start=document.getElementById('rangeStart')?.value||'',end=document.getElementById('rangeEnd')?.value||'';if(start&&end&&start>end){alert('Başlangıç tarihi bitiş tarihinden sonra olamaz.');return}rangeStart=start;rangeEnd=end;appointmentFilter='range';render()}
function render(){nav();let a=document.getElementById('app');if(page==='Özet'){let today=syncedNow().toISOString().slice(0,10),income=db.transactions.filter(x=>x.type==='Gelir'&&(x.date||'').slice(0,10)===today).reduce((s,x)=>s+ +x.amount,0),expense=db.transactions.filter(x=>x.type==='Gider'&&(x.date||'').slice(0,10)===today).reduce((s,x)=>s+ +x.amount,0);a.innerHTML=`<div class="summary-heading"><h1>İşletme Özeti</h1><div class="rate-strip"><span class="turkish-flag" aria-label="Türk bayrağı">🇹🇷</span><div class="rate-box"><span>USD <b id="usdRate">Yükleniyor…</b></span><span>EUR <b id="eurRate">Yükleniyor…</b></span><span class="rate-stamp" id="rateStamp">Güncel kur</span></div></div></div><h2>Hızlı İşlemler</h2><div class="quick">${[['📅','Randevular'],['👥','Müşteriler'],['🔧','Teknik Servis'],['💰','Muhasebe'],['📦','Yedek Parça'],['📊','Raporlar'],['🧑‍🔧','Ustalar'],['🌐','Sosyal Medya'],['♻️','İkinci El Cihazlar'],['🧮','Hesaplamalar'],['🏦','Bankalar'],['🗓️','Takvim'],['💳','Yaklaşan Ödemeler']].map(([ic,p])=>`<button onclick="go('${p==='Teknik Servis'?'Servisler':(p==='Stok'||p==='Stok & Depo')?'Yedek Parça':p==='Ustalar'?'Personel':p}')"><span class="emoji">${ic}</span><span class="qtitle">${p}</span></button>`).join('')}</div><h2>Randevu Listesi</h2><div class="filters" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button style="background:${appointmentFilter==='today'?'var(--navy)':'var(--orange)'}" onclick="appointmentFilter='today';render()">Bugün</button><button style="background:${appointmentFilter==='tomorrow'?'var(--navy)':'#d92f2f'};color:#fff" onclick="appointmentFilter='tomorrow';render()">Yarın</button></div><div class="list">${appointmentCards()}</div>`}

if(page==='Müşteriler'){let districtPairs=[...new Map(db.customers.filter(c=>c.district).map(c=>{let district=String(c.district).trim().replace(/\s+/g,' '),key=district.toLocaleLowerCase('tr-TR'),label=key.charAt(0).toLocaleUpperCase('tr-TR')+key.slice(1);return [key,label]}))].map(([key,district])=>({key,district})).sort((x,y)=>x.district.localeCompare(y.district,'tr-TR'));let customerRows=filtered(db.customers).filter(c=>(!customerDateFilter||(c.registrationDate||c.createdAt||'').slice(0,10)===customerDateFilter)&&(!customerDistrictFilter||String(c.district||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR')===customerDistrictFilter)).map(c=>({c,i:db.customers.indexOf(c)}));a.innerHTML=`<h1>Müşteriler</h1><div class="panel"><h2>Yeni müşteri kaydet</h2><form id="customerForm" onsubmit="addCustomer(event)"><div class="customer-form-grid">${field('Ad','firstName') .replace('name="firstName"','name="firstName"')} ${field('Soyad','lastName')} ${field('Telefon','phone','tel')} ${field('E-posta','email','email')} <div class="field"><label>İl</label><select name="province" onchange="loadCustomerDistricts()" required><option value="">İl seçin</option>${TR_PROVINCES.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div><div class="field"><label>İlçe</label><select name="district" disabled><option value="">Önce il seçin</option></select><input name="districtManual" type="text" placeholder="İlçeyi yazın" style="display:none;margin-top:6px" autocomplete="address-level2"></div><div class="field span4"><label>Adres</label><textarea name="address" placeholder="Mahalle, sokak, bina ve daire no"></textarea></div><div class="field span4"><label>Not</label><textarea name="note"></textarea></div></div><button class="btn gold" type="submit">Müşteriyi Kaydet</button></form></div><div class="panel"><h2>Müşteriler Listesi</h2><div class="customer-list-tools">${searchbox()}<div class="customer-district-filter"><label for="customerDateFilter">Tarihe göre filtrele</label><input id="customerDateFilter" type="date" value="${esc(customerDateFilter)}" onchange="customerDateFilter=this.value;render()"></div><div class="customer-district-filter"><label for="customerDistrictFilter">İlçeye göre filtrele</label><select id="customerDistrictFilter" onchange="customerDistrictFilter=this.value;render()"><option value="">Tüm ilçeler</option>${districtPairs.map(x=>{let v=x.key;return `<option value="${esc(v)}" ${customerDistrictFilter===v?'selected':''}>${esc(x.district)}</option>`}).join('')}</select></div></div><div class="customer-list-count">${customerRows.length} müşteri listeleniyor</div>${customerRows.length?`<div class="list customer-compact-list">${customerRows.map(({c,i})=>`<div class="item"><div class="customer-compact-info"><strong>${esc(c.name||'İsimsiz müşteri')}</strong><div class="sub">${esc(c.phone||'Telefon yok')} · ${esc([c.province,c.district].filter(Boolean).join(' / ')||'Konum yok')}</div><div class="customer-meta">ID: ${esc(c.id||'-')} · Kayıt: ${esc((c.registrationDate||'').slice(0,10)||'-')}</div></div><div class="actions"><button class="btn gold" onclick="openCustomerCard(${i})">Müşteri Kartı</button><button class="btn danger" onclick="deleteCustomer(${i})">Müşteriyi Sil</button></div></div>`).join('')}</div>`:`<div class="empty">${db.customers.length?'Bu arama / ilçe filtresinde müşteri bulunamadı.':'Henüz kayıtlı müşteri yok.'}</div>`}</div>${selectedCustomerIndex!==null&&db.customers[selectedCustomerIndex]?customerCardHtml(selectedCustomerIndex):''}`}
if(page==='Servisler'){a.innerHTML=`<h1>Teknik Servis Formu</h1><div class="panel"><h2>Yeni servis kaydı</h2><form id="serviceForm" onsubmit="addService(event)"><div class="service-customer-row"><div class="field"><label>Müşteri</label><input name="customer" type="text" placeholder="Müşteri adı soyadı"></div><div class="field"><label>&nbsp;</label><button class="btn light" type="button" onclick="toggleServiceAppointmentPicker()">Müşteri Getir</button></div></div>${serviceAppointmentPickerHtml()}<div class="field service-phone-field"><label>Müşteri telefonu (WhatsApp)</label><input name="servicePhone" type="tel" placeholder="05xx xxx xx xx"></div><input type="hidden" name="serviceAddress"><input type="hidden" name="appointmentNote"><input type="hidden" name="appointmentId"><div class="service-device-grid"><div class="field"><label>Cihaz türü</label><select name="device" onchange="updateServiceDeviceOptions()">${settingOptions('deviceTypes',['Kombi','Klima','Petek','Diğer']).map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Marka</label><select name="brand" onchange="updateServiceBrandModels()"><option value="">Önce cihaz seçin</option></select></div><div class="field"><label>Model</label><select name="model" onchange="document.getElementById('otherModelWrap').style.display=this.value==='Diğer'?'block':'none'"><option value="">Önce marka seçin</option></select></div></div><div id="otherModelWrap" style="display:none">${field('Model bilgisi','customModel','text','Modeli yazınız')}</div><div class="service-meta-row"><div class="field"><label>Servis ücreti (₺)</label><input name="fee" type="number" min="0" step="0.01" value="${esc(String(db.settings.defaultServiceFee||0))}"><label class="service-vat"><input type="checkbox" name="vat" checked onchange="updateServiceTotal()"> KDV dahil</label></div>${select('Atanan personel','technician',['Atanmadı',...db.staff.map(x=>x.name)])}</div><div id="serviceTotal" class="service-total">KDV dahil toplam: 0 ₺</div><div class="field"><label>Yapılan işlemler</label><textarea name="workDone" rows="3" placeholder="Yapılan bakım, onarım ve değişen parçaları yazın..."></textarea></div><div class="signature-box"><div class="signature-head"><label>Müşteri imzası</label><button class="btn light" type="button" onclick="clearServiceSignature()">İmzayı temizle</button></div><canvas id="serviceSignature" aria-label="Müşteri imza alanı"></canvas><div class="signature-hint">Müşteri bu alana parmağıyla veya kalemle imza atabilir.</div></div><div class="field service-date-last"><label>Servis tarihi</label><input name="date" type="date" value="${syncedNow().toISOString().slice(0,10)}"></div><button class="btn gold" type="submit">Servisi Kaydet</button></form></div>${searchbox()}${serviceListHtml()}${selectedServiceView!==null?serviceDetailHtml(selectedServiceView):''}`;initServiceSignature();updateServiceDeviceOptions();updateServiceTotal();document.querySelector('input[name="fee"]')?.addEventListener('input',updateServiceTotal)}
if(page==='Takvim'){a.innerHTML='<h1>Takvim ve Hatırlatmalar</h1>'+calendarRender()}
if(page==='Randevular'){let opts=db.settings.appointmentServices||['Bakım','Arıza tespiti','Onarım','Montaj'];a.innerHTML=`<h1>Servis Randevuları</h1><div class="panel appointment-form-panel"><h2>Yeni Randevu</h2><form id="appointmentForm" class="appointment-form" onsubmit="addAppointment(event)"><div class="grid appointment-date-row">${field('Tarih','date','date')}${field('Saat','time','time')}</div><div class="grid appointment-customer-row">${field('Müşteri adı soyadı','customer','text','Adı Soyadı')}${field('Telefon','phone','tel','05xx xxx xx xx')}</div><div class="grid appointment-address-row"><div class="field"><label>İl</label><select name="province" id="appointmentProvince" onchange="updateAppointmentDistrictOptions()"><option value="">İl seçin</option>${appointmentProvinceOptions().map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div><div class="field"><label>İlçe</label><select name="district" id="appointmentDistrict" disabled><option value="">Önce il seçin</option></select></div></div><div class="appointment-address-detail">${field('Adres','address','text','Mahalle / sokak / bina no')}</div><small class="muted" style="display:block;margin:0 0 8px">İlçe listesi seçtiğiniz ile göre otomatik yüklenir. İstanbul seçildiğinde tüm İstanbul ilçeleri listelenir.</small><div class="grid appointment-service-row">${select('Hizmet türü','serviceType',settingOptions('appointmentServiceTypes',['Kombi','Klima','Petek'])).replace('<select name="serviceType"','<select name="serviceType" onchange="updateAppointmentDeviceOptions()"')}${select('Hizmet','title',opts)}</div><div class="grid appointment-device-row"><div class="field"><label>Cihaz markası</label><select name="brand" onchange="updateAppointmentBrandModels()"><option value="">Önce cihaz türü seçin</option></select></div><div class="field"><label>Cihaz modeli</label><select name="model"><option value="">Önce marka seçin</option></select></div></div><div class="grid appointment-fee-row">${field('Ücret (KDV hariç)','amount','number','0')}<div class="field"><label>KDV dahil ücret</label><input name="vatAmount" type="number" placeholder="Hesaplamak için butona basın" readonly></div></div><div class="appointment-vat-tools"><label class="check"><input type="checkbox" name="vatApplied"> KDV %20 uygula</label><button class="btn gold" type="button" onclick="calculateAppointmentVat()">KDV Dahil Ücreti Hesapla</button><span id="appointmentVatResult" class="sub">KDV dahil tutar burada gösterilir.</span></div><div class="field"><label>Not</label><textarea name="note" rows="2" placeholder="Randevu notu"></textarea></div>${staffAssignmentSelect()}<div class="actions" style="justify-content:flex-start;margin-top:8px"><button class="btn gold" type="submit">Randevuyu Kaydet</button><button class="btn" style="background:#2781c5;color:#fff" type="button" onclick="document.getElementById('appointmentForm').reset()">Temizle</button></div></form></div>${searchbox()}<div class="actions" style="justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0"><h2 style="margin:0">Kaydedilen Randevular</h2><div class="actions" style="justify-content:flex-end;gap:8px"><button class="btn gold" type="button" onclick="appointmentRangeOpen=!appointmentRangeOpen;render()">Tarih Aralığı</button><button class="btn" style="background:#2781c5;color:#fff" type="button" onclick="showAllAppointments()">Tümü</button><button class="btn gold" type="button" onclick="appointmentBulkEdit=!appointmentBulkEdit;render()">${appointmentBulkEdit?'Düzenlemeyi Kapat':'Tümünü Birlikte Düzenle'}</button></div></div>${appointmentRangeOpen?`<div class="panel"><div class="grid"><div class="field"><label>Başlangıç tarihi</label><input id="appointmentStart" type="date" value="${appointmentPageStart}"></div><div class="field"><label>Bitiş tarihi</label><input id="appointmentEnd" type="date" value="${appointmentPageEnd}"></div></div><div class="actions" style="justify-content:flex-start"><button class="btn gold" type="button" onclick="applyAppointmentRange()">Tarih Aralığını Uygula</button></div></div>`:''}${appointmentBulkEdit?appointmentBulkEditor():`<div class="list">${appointmentPageCards()}</div>`}`;updateAppointmentDeviceOptions()}
if(page==='Personel'){let assigned=db.appointments.filter(x=>x.technician&&x.technician!=='Atanmadı');a.innerHTML=`<h1>Ustalar ve Uzmanlık Alanları</h1><button class="btn" style="width:100%;background:#172f55;color:#fff;margin:0 0 16px;padding:15px;font-size:16px" onclick="showAssignedAppointments=!showAssignedAppointments;render()">Atadığım Randevular</button>${showAssignedAppointments?`<div class="panel"><h2>Atadığım Randevular</h2>${assigned.length?`<div class="list">${assigned.map(x=>`<div class="item"><strong>${esc(x.customer||'Müşteri belirtilmedi')}</strong><div class="sub">${esc(x.title||'')} · ${esc(x.date||'')}<br>Usta: ${esc(x.technician)}</div></div>`).join('')}</div>`:'<div class="empty">Henüz ustaya atanmış randevu yok.</div>'}</div>`:''}<div class="panel"><h2>Usta / Teknisyen Ekle</h2><form id="staffForm" onsubmit="addStaff(event)">${field('Usta / teknisyen adı - Adı Soyadı','name')}${field('Telefon','phone','tel')}<div class="field"><label>Çalışma şekli</label><select name="workType"><option value="Taşeron">Taşeron usta (kazancın %50’si TERMOVEX, %50’si usta)</option><option value="Personel">TERMOVEX kendi personeli</option></select></div><div class="field"><label>Uzmanlık alanı</label><details class="expertise-picker"><summary>Uzmanlık alanlarını seç</summary><div class="expertise-options">${settingOptions('staffExpertiseOptions',['Kombi','Klima','Kombi ve Klima','Elektrik','Sıva','Boya','Kırımcı','Havalandırmacı']).map(v=>`<label><input type="checkbox" name="expertiseOption" value="${esc(v)}"> ${esc(v)}</label>`).join('')}</div><input name="expertiseOther" placeholder="Diğer uzmanlık alanı (isteğe bağlı)"></details></div><div class="actions" style="justify-content:flex-start;margin-top:12px"><button class="btn" type="submit">Usta Ekle</button><button class="btn light" type="button" onclick="document.getElementById('staffForm').reset()">Temizle</button></div></form></div><h2>Kayıtlı Ustalar</h2>${db.staff.length?`<div class="list">${db.staff.map((x,i)=>`<div class="item"><div><strong>${esc(x.name||'İsimsiz usta')}</strong><div class="sub">Telefon: ${esc(x.phone||'-')}<br>Uzmanlık alanı: ${esc(x.expertise||'-')}<br>Çalışma şekli: ${esc(x.workType||'Taşeron')} ${(!x.workType||x.workType==='Taşeron')?'· %50 / %50':''}</div></div><div class="actions"><button class="btn light" onclick="editStaff(${i})">Düzenle</button><button class="btn gold" style="background:#f2c230;color:#352800" onclick="openStaffAccount(${i})">Hesap</button><button class="btn" style="background:#2781c5;color:#fff" onclick="assignAppointmentToStaff(${i})">Randevu Ata</button><button class="btn light" onclick="del('staff',${i})">Sil</button></div></div>`).join('')}</div>`:'<div class="empty">Henüz kayıtlı usta yok.</div>'}${selectedStaffAccount!==null&&db.staff[selectedStaffAccount]?staffAccountHtml(selectedStaffAccount):''}` }
if(page==='Stok'){let stockDevice=window.stockDevice||'Kombi',stockBrand=window.stockBrand||'';a.innerHTML=`<h1>Stok ve yedek parça</h1><div class="panel stock-form-panel"><h2>Ürün ekle</h2><form class="stock-form tvx-stock-form" onsubmit="addStock(event)">${field('Ürün / Parça adı','name')}<div class="field"><label>Cihaz türü</label><select name="device" onchange="stockDeviceChanged(this.value)"><option ${stockDevice==='Kombi'?'selected':''}>Kombi</option><option ${stockDevice==='Klima'?'selected':''}>Klima</option></select></div><div class="field"><label>Ürün kategorisi</label><select name="category" id="stockCategory">${stockCategoryOptions(stockDevice)}</select></div><div class="grid stock-wide stock-brand-model"><div class="field"><label>Marka</label><select name="brand" onchange="stockBrandChanged(this.value)"><option value="">Marka seçin</option>${stockOptions(stockDevice,'Brands').map(b=>`<option value="${esc(b)}" ${b===stockBrand?'selected':''}>${esc(b)}</option>`).join('')}</select></div><div class="field"><label>Model</label><select name="model" ${!stockBrand?'disabled':''}><option value="">${stockBrand?'Model seçin':'Önce marka seçin'}</option>${stockModelsFor(stockDevice,stockBrand).map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('')}<option value="Diğer">Diğer</option></select></div></div>${field('Miktar','qty','number')}<div class="stock-price-row stock-wide"><div class="field"><label>Birim fiyat (₺)</label><input name="price" type="number" step="0.01" min="0" placeholder="0.00" oninput="updateStockTotal()"></div><label class="stock-vat-check"><input type="checkbox" name="vat" onchange="updateStockTotal()"> %20 KDV</label><div><label style="display:block;font-size:12px;font-weight:700;color:#626f78;margin-bottom:4px">KDV dahil fiyat</label><div id="stockVatTotal" class="stock-total">—</div></div></div><button class="btn gold stock-wide" type="submit">Kaydet</button></form></div>${searchbox()}${list(db.stock,'stock')}`}
if(page==='Muhasebe'){let autoStaff=db.staffAccounts.reduce((n,x)=>n+(Number(x.staffShare)||0),0),manualStaff=db.transactions.filter(x=>x.type==='Gider'&&!x.sourceKey&&/usta\s*(hakediş|hakedis)/i.test((x.category||'')+' '+(x.title||''))).reduce((n,x)=>n+(Number(x.amount)||0),0),staffEntitlement=autoStaff+manualStaff,autoStaffExpenses=db.transactions.filter(x=>x.type==='Gider'&&x.sourceKey&&/usta hakedişi/i.test((x.title||'')+' '+(x.detail||''))).reduce((n,x)=>n+(Number(x.amount)||0),0),incomeTransactions=db.transactions.filter(x=>x.type==='Gelir').reduce((n,x)=>n+(Number(x.amount)||0),0),totalIncome=incomeTransactions+autoStaff,totalExpense=db.transactions.filter(x=>x.type==='Gider').reduce((n,x)=>n+(Number(x.amount)||0),0)-autoStaffExpenses-manualStaff,netIncome=totalIncome-staffEntitlement-totalExpense,staffReceivable=(db.staffAccounts||[]).reduce((n,x)=>n+staffReceivableAmount(x),0),movementRows=db.transactions.map((x,index)=>({x,index})).sort((a,b)=>(b.x.date||'').localeCompare(a.x.date||''));let renderMoves=(type)=>{let rows=movementRows.filter(({x})=>!type||x.type===type);return rows.length?`<div class=\"list accounting-movement-list\">${rows.map(({x,index})=>`<div class=\"item\"><div><strong>${esc(x.title||'Muhasebe kaydı')}</strong><div class=\"sub\">${esc(x.date||'')} · ${esc(x.category||x.detail||'')}</div></div><div class=\"actions\" style=\"align-items:center\"><b style=\"color:${x.type==='Gelir'?'#16834a':'#b33b3b'}\">${x.type==='Gelir'?'+':'−'} ${money(x.amount)}</b><button class=\"btn light\" onclick=\"editTransaction(${index})\">Düzenle</button><button class=\"btn danger\" onclick=\"deleteTransaction(${index})\">Sil</button></div></div>`).join('')}</div>`:'<div class=\"empty\">Henüz kayıt yok.</div>'};let entryForm=(type,categories)=>`<form class=\"accounting-entry-form\" onsubmit=\"addTransaction(event)\"><input type=\"hidden\" name=\"type\" value=\"${type}\"><div class=\"grid accounting-row\">${field('Tarih','date','date','',syncedNow().toISOString().slice(0,10))}${select('Kategori','category',categories)}</div><div class=\"grid accounting-row\">${select('Ödeme Yöntemi','paymentMethod',settingOptions('paymentMethods',['Nakit','Banka / Havale','Kredi kartı','Diğer']))}${field('Açıklama','title')}</div><div class=\"grid accounting-row accounting-description-row\">${field('Tutar (₺)','amount','number','0.00')}</div><button class=\"btn gold accounting-save-btn\" type=\"submit\">${type} Kaydet</button></form>`;a.innerHTML=`<h1>Muhasebe</h1><div class=\"stats accounting-stats\"><div class=\"stat\"><span>Toplam gider</span><b style=\"color:#b33b3b\">${money(totalExpense)}</b></div><div class=\"stat\"><span>Toplam gelir</span><b style=\"color:#16834a\">${money(totalIncome)}</b></div><div class=\"stat\"><span>Ustadan gelecek ödeme</span><b style=\"color:#b36b12\">${money(staffReceivable)}</b></div><div class=\"stat\"><span>Net kazanç</span><b>${money(netIncome)}</b></div></div>${staffReceivablesHtml()}<div class="panel accounting-quick"><h2>Muhasebe Hızlı İşlem</h2><p class="muted">Araç, yakıt, yemek gibi hazır kategorilerden gelir veya gider kaydı oluşturun.</p><div class="grid"><div class="field"><label>İşlem türü</label><select id="quickAccountingType"><option>Gider</option><option>Gelir</option></select></div><div class="field"><label>Hızlı kategori seçin</label><input type="hidden" id="quickAccountingCategory" value="Araç"><div class="inline-actions"><button type="button" class="btn light" onclick="chooseQuickAccountingCategory('Araç',this)">🚗 Araç</button><button type="button" class="btn light" onclick="chooseQuickAccountingCategory('Yakıt',this)">⛽ Yakıt</button><button type="button" class="btn light" onclick="chooseQuickAccountingCategory('Yemek',this)">🍽️ Yemek</button><button type="button" class="btn light" onclick="chooseQuickAccountingCategory('Otopark',this)">🅿️ Otopark</button><button type="button" class="btn light" onclick="chooseQuickAccountingCategory('HGS / OGS',this)">🛣️ HGS / OGS</button><button type="button" class="btn light" onclick="chooseQuickAccountingCategory('Malzeme',this)">🧰 Malzeme</button><button type="button" class="btn light" onclick="chooseQuickAccountingCategory('Diğer',this)">Diğer</button></div></div></div><div class="grid"><div class="field"><label>Tarih</label><input id="quickAccountingDate" type="date" value="${syncedNow().toISOString().slice(0,10)}"></div><div class="field"><label>Tutar (₺)</label><input id="quickAccountingAmount" type="number" min="0" step="0.01" placeholder="0"></div></div><div class="field"><label>Açıklama</label><input id="quickAccountingTitle" placeholder="Örn. Servis aracı yakıt alımı"></div><button class="btn gold" onclick="saveQuickAccountingEntry()">Gelir / Gider Kaydet</button></div><details class="panel accounting-accordion"><summary><span>＋ Gelir işlemleri</span><strong>${money(incomeTransactions)}</strong></summary><div class=\"accounting-accordion-body\">${entryForm('Gelir',settingOptions('incomeCategories',['Servis geliri','Parça satışı','Diğer gelir']))}<h3>Gelir kayıtları</h3>${renderMoves('Gelir')}</div></details><details class=\"panel accounting-accordion\"><summary><span>－ Gider işlemleri</span><strong>${money(totalExpense)}</strong></summary><div class=\"accounting-accordion-body\">${entryForm('Gider',settingOptions('expenseCategories',['Usta hakedişi','Parça alımı','İşletme gideri','Diğer gider']))}<h3>Gider kayıtları</h3>${renderMoves('Gider')}</div></details><details class=\"panel accounting-accordion accounting-history\"><summary><span>☷ Tüm muhasebe hareketleri</span><strong>${movementRows.length} kayıt</strong></summary><div class=\"accounting-accordion-body\">${renderMoves(null)}</div></details>`}
if(page==='Yedek Parça'){
let stockDevice=window.stockDevice||'Kombi';window.stockDevice=stockDevice;
let devices=[...new Set([...settingOptions('deviceTypes',['Kombi','Klima','Petek','Diğer']),...db.stock.map(x=>x.device).filter(Boolean),...db.spareParts.map(x=>x.device).filter(Boolean),...(db.supplierPriceCatalog||[]).map(x=>x.device).filter(Boolean)])];
let stockBrands=stockOptions(stockDevice,'Brands'),currentBrand=window.stockBrand||'',stockModels=stockModelsFor(stockDevice,currentBrand),categories=settingOptions('stock'+stockDevice+'Categories',stockCategoryFallback(stockDevice));
const tvxPartKey=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const tvxSame=(a,b)=>tvxPartKey(a)===tvxPartKey(b);
// Yedek Parça ekranındaki marka/model seçeneklerinin kaynağı: stok, parça kartları ve tedarikçi kataloğu.
// Bu birleşik liste tanımlı olmazsa sayfa açılırken ReferenceError oluşur.
let catalogAndStock=[...(db.stock||[]),...(db.spareParts||[]),...(db.supplierPriceCatalog||[])];
const tvxPartMatches=(x)=>!spPartName||[x.category,x.name,x.partName,x.title].some(v=>v&& (tvxSame(v,spPartName)||tvxPartKey(v).includes(tvxPartKey(spPartName))));
let brands=[...new Set(catalogAndStock.filter(x=>!spDevice||tvxSame(x.device,spDevice)).map(x=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
let models=[...new Set(catalogAndStock.filter(x=>(!spDevice||tvxSame(x.device,spDevice))&&(!spBrand||tvxSame(x.brand,spBrand))).map(x=>x.model).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
// Fiyat ve parça sonuçları yalnızca dört seçim tamamlandığında gösterilir.
// Genel model kayıtları, seçilen cihaz/marka/model ile eşleşen ortak parçalar olarak kabul edilir.
const baseCatalogFilter=x=>(tvxSame(x.device,spDevice))&&tvxSame(x.brand,spBrand)&&(!spModel||tvxSame(x.model,spModel)||x.modelGeneric||tvxSame(x.model,'Genel'));
// Parça seçeneklerini yalnızca seçili modelin kayıtlarına bağlama: aynı markanın
// diğer modellerinde bulunan ürün kategorileri de listede görünür. Fiyat sonuçları
// aşağıda yine seçilen modelle kesin olarak eşleştirilir.
let availableBrandCatalog=(spDevice&&spBrand)?catalogAndStock.filter(x=>tvxSame(x.device,spDevice)&&tvxSame(x.brand,spBrand)): [];
// Son seçim kategori değil, seçilen modelin gerçek ürün/parça adıdır.
// Yalnızca cihaz + marka + model eşleşen katalog satırlarının ürün adları gösterilir.
const selectedModelCatalog=availableBrandCatalog.filter(x=>!spModel||tvxSame(x.model,spModel)||x.modelGeneric||tvxSame(x.model,'Genel'));
let partOptions=[...new Set(selectedModelCatalog.map(x=>String(x.name||x.partName||x.title||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
// Tedarikçi fiyatı, son açılır listede seçilen ürünün adına göre tam eşleştirilir.
// Böylece aynı markanın başka modelindeki veya başka parçadaki fiyatlar karışmaz.
const catalogProductMatch=x=>!!spPartName&&tvxSame(x.name||x.partName||x.title,spPartName);
const catalogCategoryMatch=x=>!!spPartName&&([x.name,x.partName,x.title].some(v=>v&&tvxSame(v,spPartName))||[x.category].some(v=>v&&tvxSame(v,spPartName)));
const selectedBrandCategory=(db.supplierPriceCatalog||[]).filter(x=>tvxSame(x.device,spDevice)&&tvxSame(x.brand,spBrand)&&catalogProductMatch(x)&&Number(x.price)>0);
const exactBrandModelMatches=selectedBrandCategory.filter(x=>tvxSame(x.model,spModel)||x.modelGeneric||tvxSame(x.model,'Genel'));
const supplierMatches=(!spDevice||!spBrand||!spModel||!spPartName)?[]:exactBrandModelMatches
 .sort((a,b)=>String(a.model||'').localeCompare(String(b.model||''),'tr-TR'));
const selectionComplete=!!(spDevice&&spBrand&&spModel&&spPartName);
let stockMatches=selectionComplete?db.stock.filter(x=>tvxSame(x.device,spDevice)&&tvxSame(x.brand,spBrand)&&catalogCategoryMatch(x)&&(!spModel||tvxSame(x.model,spModel)||x.modelGeneric||tvxSame(x.model,'Genel'))):[];
let partMatches=selectionComplete?db.spareParts.filter(x=>tvxSame(x.device,spDevice)&&tvxSame(x.brand,spBrand)&&catalogCategoryMatch(x)&&(!spModel||tvxSame(x.model,spModel)||x.modelGeneric||tvxSame(x.model,'Genel'))):[];
let stockRows=stockMatches.length?`<div class="list">${stockMatches.map(x=>{let i=db.stock.indexOf(x);return `<div class="item tvx-stock-record"><div class="tvx-stock-record-main"><strong>${esc(x.name||x.category||'Stok ürünü')}</strong><div class="sub">${esc(x.device||'-')} · ${esc(x.brand||'-')} · ${esc(x.model||'-')} · ${esc(x.category||'-')}</div><div class="sub">Miktar: ${esc(x.qty??'-')} · Birim fiyat: ${money(x.price)}${x.vatApplied?' · KDV dahil: '+money(x.totalPrice):' · KDV uygulanmadı'}</div>${x.detail?`<div class="sub">${esc(x.detail)}</div>`:''}</div><div class="actions"><button class="btn danger" type="button" onclick="del('stock',${i})">Sil</button></div></div>`}).join('')}</div>`:'<div class="empty">Henüz stok kaydı yok. Yeni stok girişi butonunu kullanabilirsiniz.</div>';
let partRows=partMatches.length?`<div class="part-grid">${partMatches.map(x=>{let i=db.spareParts.indexOf(x);return `<div class="item part-card">${x.photo?`<img src="${x.photo}" alt="${esc(x.name)}">`:`<div class="empty">📦</div>`}<strong>${esc(x.category||x.name||'Yedek parça')}</strong><div class="sub">${esc(x.device||'-')} · ${esc(x.brand||'-')} · ${esc(x.model||'-')}${x.category?' · '+esc(x.category):''}${x.code?' · Kod: '+esc(x.code):''}</div><div class="part-actions"><button class="btn whatsapp" style="width:auto;border-radius:10px;flex:1" onclick="sharePart(${i})">WhatsApp sipariş</button><button class="btn danger" onclick="del('spareParts',${i})">Sil</button></div></div>`}).join('')}</div>`:'<div class="empty">Yedek parça kataloğunda kayıt bulunmuyor.</div>';
let supplierRows=supplierMatches.length?`<div class="tvx-supplier-table-wrap"><table class="tvx-supplier-table"><thead><tr><th>Marka</th><th>Model / Malzeme türü</th><th>Geliş fiyatı</th><th>Bizim satış fiyatımız</th><th>İşlem</th></tr></thead><tbody>${supplierMatches.map(x=>{let i=db.supplierPriceCatalog.indexOf(x);return `<tr><td><b>${esc(x.brand)}</b></td><td><b>${esc(x.model||'-')}</b><small class="tvx-vat-tag">${esc(x.category||'-')}</small>${x.name&&x.name!==x.model?`<small class="tvx-vat-tag">${esc(x.name)}</small>`:''}</td><td><strong class="tvx-supplier-price">${money(x.price)}</strong><small class="tvx-vat-tag">${x.vatIncluded===true?'KDV DAHİL':'KDV bilgisi belirtilmedi'}</small></td><td><strong class="tvx-sale-price">${x.salePrice>0?money(x.salePrice):'Belirlenmedi'}</strong><button class="btn light tvx-sale-edit" onclick="updateSupplierSalePrice(${i})">Satış fiyatı gir</button></td><td><button class="btn danger tvx-price-edit" onclick="updateSupplierPrice(${i})">Fiyatı güncelle</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Seçtiğiniz marka, model ve parça için kayıtlı tedarikçi ürünü bulunamadı.</div>';
a.innerHTML=`<div class="tvx-stock-page tvx-stock-pro">
<div class="tvx-stock-page-heading"><div><span class="tvx-section-kicker">DEPO & TEDARİK YÖNETİMİ</span><h1>Stok Yönetimi</h1><p class="muted">İşletme stoğunuzu ve tedarikçi fiyatlarını birbirinden ayrı yönetin.</p></div><div class="tvx-stock-count"><span>Mevcut stok kaydı</span><strong>${db.stock.length}</strong></div></div>
<div class="panel tvx-catalog-import-panel"><div class="tvx-stock-panel-head"><div><span class="tvx-section-kicker">YEDEK PARÇA FİYAT VERİSİ</span><h2>Fiyat kataloğu</h2><p class="muted">Kombi parça fiyat listesi hazır gelir. Aynı model ve malzeme için farklı fiyatlı kayıtlar ayrı ayrı korunur. Yeni JSON fiyat listesini buradan yükleyebilirsiniz; katalog yedek verisine kaydedilir.</p></div><strong>${(db.supplierPriceCatalog||[]).length} kayıt</strong></div><label class="btn gold" for="tvxCatalogJsonFile">JSON fiyat kataloğu yükle</label><input id="tvxCatalogJsonFile" type="file" accept=".json,application/json" style="display:none" onchange="tvxImportCatalogFile(event)"></div><div class="panel tvx-stock-filter-panel"><div class="tvx-stock-panel-head"><div><span class="tvx-section-kicker">ÜRÜN VE FİYAT ARAMA</span><h2>Parça fiyatı bul</h2><p class="muted">Önce cihaz türü, marka ve modeli seçin. Parça listesi yalnızca seçtiğiniz marka ve modele göre açılır.</p></div><button class="btn light" type="button" onclick="spDevice='';spBrand='';spModel='';spPartName='';render()">Temizle</button></div><div class="tvx-stock-filter-grid"><div class="field"><label>Cihaz türü</label><select id="spDevice" onchange="spDevice=this.value;spBrand='';spModel='';spPartName='';render()"><option value="">Cihaz türü seçin</option>${devices.map(x=>`<option value="${esc(x)}" ${spDevice===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Marka</label><select id="spBrand" ${!spDevice?'disabled':''} onchange="spBrand=this.value;spModel='';spPartName='';render()"><option value="">${spDevice?'Marka seçin':'Önce cihaz türü seçin'}</option>${brands.map(x=>`<option value="${esc(x)}" ${spBrand===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Model</label><select id="spModel" ${!spBrand?'disabled':''} onchange="spModel=this.value;spPartName='';render()"><option value="">${spBrand?'Model seçin':'Önce marka seçin'}</option>${models.map(x=>`<option value="${esc(x)}" ${spModel===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Parça / ürün adı</label><select id="spPartName" ${!spModel?'disabled':''} onchange="spPartName=this.value;render()"><option value="">${spModel?'Parça / ürün seçin':'Önce model seçin'}</option>${partOptions.map(n=>`<option value="${esc(n)}" ${spPartName===n?'selected':''}>${esc(n)}</option>`).join('')}</select></div></div></div><div class="panel tvx-stock-catalog tvx-unified-results"><div class="tvx-stock-panel-head"><div><span class="tvx-section-kicker">SEÇİLEN ÜRÜN</span><h2>Parça fiyatları</h2><p class="muted">Seçtiğiniz ürünün tedarikçi fiyatı ve varsa işletme satış fiyatı listelenir.</p></div><span class="tvx-stock-count-small">${selectionComplete?supplierMatches.length+' fiyat':'Seçim bekleniyor'}</span></div>${selectionComplete?`<div class="tvx-selected-product"><span>${esc(spDevice)} / ${esc(spBrand)} / ${esc(spModel)}</span><strong>${esc(spPartName)} · Seçilen ürün</strong></div><div class="tvx-result-group"><h3>Tedarikçi fiyatları</h3>${supplierRows}</div><div class="tvx-result-group"><h3>İşletme stok ve parça kayıtları</h3>${partRows}${stockRows}</div>`:`<div class="tvx-selection-empty"><div class="tvx-selection-icon">⌕</div><strong>Henüz ürün seçilmedi</strong><span>Fiyat listesi gizlidir. Cihaz, marka, model ve ürün seçimlerini tamamladığınızda eşleşen fiyatlar burada açılır.</span></div>`}</div><div class="tvx-stock-actions"><details class="tvx-stock-add"><summary>＋ Yeni Stok Girişi</summary><div class="panel stock-form-panel tvx-stock-entry"><div class="tvx-stock-panel-head"><div><span class="tvx-section-kicker">İŞLETME ENVANTERİ</span><h2>Yeni stok kaydı</h2></div></div><form class="stock-form" onsubmit="addStock(event)"><div class="tvx-stock-top-fields"><div class="field"><label>Cihaz türü</label><select name="device" required onchange="stockDeviceChanged(this.value)">${devices.map(d=>`<option value="${esc(d)}" ${d===stockDevice?'selected':''}>${esc(d)}</option>`).join('')}</select></div><div class="field"><label>Marka</label><select name="brand" required onchange="stockBrandChanged(this.value)"><option value="">Marka seçin</option>${stockBrands.map(b=>`<option value="${esc(b)}" ${b===currentBrand?'selected':''}>${esc(b)}</option>`).join('')}</select></div><div class="field"><label>Model</label><select name="model" required onchange="window.stockModel=this.value;stockModelChanged()"><option value="">Model seçin</option>${stockModels.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('')}<option value="Diğer">Diğer</option></select></div></div><div class="field"><label>Ürün / parça adı</label><select name="name" required onchange="const c=document.getElementById('stockCategory');if(c)c.value=this.value">${stockProductSelectHtml(stockDevice,currentBrand,window.stockModel||'')}</select><input type="hidden" name="category" id="stockCategory" value=""></div><div class="tvx-stock-price-fields"><div class="field"><label>Miktar</label><input name="qty" type="number" min="1" step="1" required placeholder="Adet"></div><div class="field"><label>Birim fiyat (₺)</label><input name="price" type="number" min="0" step="0.01" required placeholder="0,00" oninput="updateStockTotal()"></div><label class="stock-vat-check tvx-stock-vat-check"><input type="checkbox" name="vat" onchange="updateStockTotal()"><span><b>%20 KDV</b><small>KDV ekle</small></span></label><div class="tvx-stock-vat-result"><label>KDV dahil birim fiyat</label><div id="stockVatTotal" class="stock-total">—</div></div></div><details class="tvx-stock-extra"><summary>Ek ürün bilgileri (isteğe bağlı)</summary><div class="grid"><div class="field"><label>Parça kodu</label><input name="code" type="text" placeholder="Ürün kodu"></div></div></details><button class="btn gold tvx-stock-save" type="submit">Stok kaydet</button></form></div></details>
<div class="tvx-stock-summary"><div><span>Stokta bulunan</span><b>${db.stock.length}</b><small>İşletmenizin kendi kayıtları</small></div><div><span>Yedek parça kartı</span><b>${db.spareParts.length}</b><small>Parça kataloğu</small></div><div><span>Tedarikçi fiyatı</span><b>${db.supplierPriceCatalog.length}</b><small>Tedarikçi katalog kaydı</small></div></div></div>
<div class="panel tvx-stock-records"><div class="tvx-stock-panel-head"><div><span class="tvx-section-kicker">İŞLETME ENVANTERİ</span><h2>Mevcut stoklarım</h2><p class="muted">Buradaki miktarlar yalnızca sizin yaptığınız stok girişlerinden oluşur.</p></div><span class="tvx-stock-count-small">${stockMatches.length} kayıt</span></div>${stockRows}</div>
</div>
</div>`;
}
if(page==='İkinci El Cihazlar'){let rows=filtered(db.secondhand);a.innerHTML=`<h1>İkinci El Cihazlar</h1><div class="panel secondhand-form"><h2>Yeni cihaz ekle</h2><form onsubmit="addSecondhand(event)"><div class="grid">${select('Cihaz türü','device',settingOptions('deviceTypes',['Kombi','Klima']))}${select('Marka','brand',settingOptions('secondhandBrands',['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Arçelik','Beko','Daikin','Mitsubishi','Diğer']))}${select('Model','model',settingOptions('secondhandModels',['Premix','Yoğuşmalı','Hermetik','Inverter','Duvar tipi','Salon tipi','Diğer']))}${select('Durumu','status',settingOptions('secondhandStatuses',['Çalışır durumda','Bakım gerekli','Arızalı','Parça niyetine']))}${field('Kim sattı?','seller')}${field('Alış fiyatı (₺)','price','number')}${field('Tarih','date','date')}</div><div class="field"><label>Notlar</label><textarea name="note" rows=2></textarea></div><button class="btn gold" type="submit">Cihazı kaydet</button></form></div>${searchbox()}${rows.length?`<div class="list">${rows.map(x=>{let i=db.secondhand.indexOf(x);return `<div class="item"><strong>${esc(x.device||'Cihaz')} · ${esc(x.brand)} ${esc(x.model)}</strong><div class="sub">Durum: ${esc(x.status)} · Satan: ${esc(x.seller)}<br>Alış fiyatı: ${money(x.price)} · Tarih: ${esc(x.date||'-')}${x.note?'<br>'+esc(x.note):''}</div><div class="actions"><button class="btn danger" onclick="del('secondhand',${i})">Sil</button></div></div>`}).join('')}</div>`:'<div class="empty">Henüz ikinci el cihaz eklenmedi.</div>'}`}
if(page==='Hesaplamalar'){a.innerHTML=`<h1>Hesaplamalar</h1><div class="grid"><div class="panel"><h2>Hesap Makinesi</h2><input id="calcDisplay" class="search" style="width:100%;padding:14px;font-size:22px" value="" placeholder="İşlemi yaz: 1250+%20" inputmode="decimal"><div class="grid">${['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+'].map(k=>`<button class="btn light" onclick="calcKey('${k}')">${k}</button>`).join('')}</div><button class="btn gold" style="margin-top:8px" onclick="calcClear()">Temizle</button></div><div class="panel"><h2>KDV dahil fiyat</h2><div class="field"><label>KDV dahil fiyatı girin</label><input id="vatIncluded" type="number" step="0.01" placeholder="Örn. 1200" oninput="vatCalc()"></div><div class="calc-result">KDV hariç: <span id="vatExcluded">₺0</span></div><h3 style="margin:18px 0 8px">KDV hariç fiyat</h3><div class="field"><label>KDV hariç fiyatı girin</label><input id="vatExcludedInput" type="number" step="0.01" placeholder="Örn. 1000" oninput="vatCalc()"></div><div class="calc-result">KDV dahil: <span id="vatIncludedResult">₺0</span></div><p class="muted">Geçerli KDV oranı: %${vatRate()} (Ayarlar bölümünden değiştirilebilir).</p></div></div><div class="panel" style="margin-top:14px"><h2>Klima BTU Hesaplama</h2><p class="muted">Oda alanına ve güneş alma durumuna göre yaklaşık kapasite önerisi.</p><div class="grid"><div class="field"><label>Oda alanı (m²)</label><input id="btuArea" type="number" min="1" step="0.1" placeholder="Örn. 25" oninput="calculateClimateBtu()"></div><div class="field"><label>Güneş alma durumu</label><select id="btuSun" onchange="calculateClimateBtu()"><option value="0">Normal / Az güneş</option><option value="10">Çok güneş alan</option></select></div><div class="field"><label>Kişi sayısı</label><input id="btuPeople" type="number" min="1" value="2" oninput="calculateClimateBtu()"></div><div class="field"><label>Isı yayan cihaz sayısı</label><input id="btuDevices" type="number" min="0" value="0" oninput="calculateClimateBtu()"></div></div><div class="calc-result">Önerilen klima kapasitesi: <strong id="btuResult">—</strong></div><p id="btuHint" class="muted">Alanı girince yaklaşık BTU/h önerisi hesaplanır. Kesin seçim için keşif ve yalıtım koşulları değerlendirilmelidir.</p></div>`}
if(page==='Bankalar'){a.innerHTML=`<h1>Bankalar</h1><div class="panel"><h2>Banka hesabı ekle</h2><form onsubmit="addBank(event)"><div class="tvx-bank-entry-grid"><div><div class="field"><label>Banka hesabı</label><select name="name" id="bankNameSelect" required onchange="updateBankLogoPreview()"><option value="">Banka seçin</option>${bankCatalogOptions()}</select></div><div class="field"><label>Hesap sahibi ad soyad</label><input name="owner" required placeholder="Hesap sahibi"></div><div class="bank-logo-preview" id="bankLogoPreview"><span>Banka logosu otomatik gösterilecek</span></div></div><div class="field"><label>IBAN</label><input name="iban" required placeholder="TR00 0000 0000 0000 0000 0000 00"></div></div><button class="btn gold" type="submit">Kaydet</button></form></div>${db.banks.length?`<h2 class="tvx-bank-list-title">Banka IBAN Bilgilerimiz</h2><div class="list tvx-bank-list">${db.banks.map((x,i)=>`<div class="item"><div class="bank-row">${x.logo?`<img class="bank-logo" src="${esc(x.logo)}" alt="Banka logosu" onerror="this.style.display='none'">`:'<div class="bank-logo" style="display:grid;place-items:center">🏦</div>'}<div><strong>${esc(x.name)}</strong><div class="sub">IBAN: ${esc(x.iban)}<br>Hesap sahibi: ${esc(x.owner)}</div><div class="inline-actions"><button class="btn light" onclick="copyBank(${i})">Kopyala</button><button class="btn whatsapp" style="width:auto;border-radius:10px" onclick="sendBank(${i})">WhatsApp ile gönder</button><button class="btn danger" onclick="del('banks',${i})">Sil</button></div></div></div></div>`).join('')}</div>`:'<div class="empty">Henüz banka hesabı eklenmedi.</div>'}` }
if(page==='Raporlar'){a.innerHTML=renderReports()}
if(page==='Sosyal Medya'){a.innerHTML=renderSocialPage()}
if(page==='Yedekleme'){ a.innerHTML=`<h1>Ayarlar ve yedekleme</h1><div class="panel"><h2>Giriş şifresini değiştir</h2><p class="muted">Mevcut şifrenizi doğrulayın, ardından yeni şifrenizi iki kez girin. Şifre yalnızca bu cihazda güvenli alanda saklanır.</p><form onsubmit="changeAppPassword(event)"><div class="grid"><div class="field"><label>Mevcut şifre</label><input name="currentPassword" type="password" minlength="4" maxlength="64" autocomplete="current-password" required></div><div class="field"><label>Yeni şifre</label><input name="newPassword" type="password" minlength="4" maxlength="64" autocomplete="new-password" required></div><div class="field"><label>Yeni şifre (tekrar)</label><input name="confirmPassword" type="password" minlength="4" maxlength="64" autocomplete="new-password" required></div></div><button class="btn gold" type="submit">Şifreyi değiştir</button></form></div><div class="panel"><h2>İşletme bilgileri</h2><form onsubmit="saveSettings(event)">${field('İşletme adı','company','text','Termox İklimlendirme',db.settings.company||'Termox İklimlendirme')}<div class="business-contact-row"><div class="business-phones">${field('İşletme telefonu 1','businessPhone1','tel','0216 801 20 21',db.settings.businessPhone1||'0216 801 20 21')}${field('İşletme telefonu 2','businessPhone2','tel','0542 119 85 10',db.settings.businessPhone2||'0542 119 85 10')}</div><div class="field"><label>WhatsApp telefon (ülke koduyla)</label><input name="whatsapp" type="tel" placeholder="905xxxxxxxxx" value="${esc(db.settings.whatsapp||'')}" style="padding:9px;font-size:14px"></div></div>${field('E-posta','businessEmail','email','info@termovex.com.tr',db.settings.businessEmail||'info@termovex.com.tr')}${field('İşletme adresi','businessAddress','text','Akpınar mahallesi beka sokak no 57/B Sancaktepe İstanbul',db.settings.businessAddress||'Akpınar mahallesi beka sokak no 57/B Sancaktepe İstanbul')}${field('Web sitesi','website','text','www.termovex.com',db.settings.website||'www.termovex.com')}<button class="btn gold">İşletme bilgilerini kaydet</button></form></div><div class="panel" id="socialSettingsPanel"><h2>Sosyal medya bağlantıları</h2><p class="muted">Instagram, Threads, TikTok, Facebook ve YouTube hesap bağlantılarını buradan düzenleyebilirsin.</p><form onsubmit="saveSocialSettings(event)">${field('Instagram profil bağlantısı','instagram','url','https://www.instagram.com/...',db.settings.instagram||'')}${field('Threads profil bağlantısı','threads','url','https://www.threads.net/@...',db.settings.threads||'')}${field('TikTok profil bağlantısı','tiktok','url','https://www.tiktok.com/@...',db.settings.tiktok||'')}${field('Facebook sayfa bağlantısı','facebook','url','https://www.facebook.com/...',db.settings.facebook||'')}${field('YouTube kanal bağlantısı','youtube','url','https://www.youtube.com/@kanaliniz',db.settings.youtube||'')}<button class="btn gold" type="submit">Sosyal medya bağlantılarını kaydet</button></form></div><div class="panel"><h2>Randevu hizmet seçenekleri</h2><p class="muted">Randevu formundaki “Hizmet” listesini buradan düzenleyebilirsin. Her hizmeti ayrı satıra yaz.</p><form onsubmit="saveAppointmentServices(event)"><div class="field"><label>Hizmet seçenekleri</label><textarea name="appointmentServices" rows="6" placeholder="Bakım&#10;Arıza tespiti&#10;Onarım&#10;Montaj">${esc((db.settings.appointmentServices||['Bakım','Arıza tespiti','Onarım','Montaj']).join('\n'))}</textarea></div><button class="btn gold" type="submit">Hizmetleri Kaydet</button></form></div><div class="panel"><h2>Stok ve yedek parçalar</h2><p class="muted">Kombi ve klima için marka, model ve ürün kategorilerini ayrı ayrı düzenle. Her satıra bir seçenek yaz.</p><form onsubmit="saveInventorySettings(event)"><h3>Kombi</h3>${settingsTextarea('Kombi markaları','stockKombiBrands',['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Viessmann','Diğer'])}${settingsTextarea('Kombi modelleri','stockKombiModels',['Premix','Yoğuşmalı','Hermetik','Diğer'])}${settingsTextarea('Kombi ürün kategorileri','stockKombiCategories',['Ana eşanjör','Pompa','Fan motoru','Üç yollu vana','Elektronik kart','Sensör','Genleşme tankı','Diğer'])}<h3>Klima</h3>${settingsTextarea('Klima markaları','stockKlimaBrands',['Arçelik','Beko','Daikin','Mitsubishi','Bosch','Vestel','Diğer'])}${settingsTextarea('Klima modelleri','stockKlimaModels',['Inverter','Duvar tipi','Salon tipi','Kaset tipi','Multi split','Diğer'])}${settingsTextarea('Klima ürün kategorileri','stockKlimaCategories',['Kompresör','Fan motoru','Elektronik kart','Sensör','Drenaj pompası','Filtre','Kumanda','Diğer'])}<button class="btn gold" type="submit">Stok listelerini kaydet</button></form></div><div class="panel"><h2>Usta uzmanlık alanları</h2><p class="muted">Usta kaydında seçilebilecek uzmanlık alanlarını buradan ekleyip düzenleyebilirsin. Her satıra bir seçenek yaz.</p><form onsubmit="saveInventorySettings(event)">${settingsTextarea('Uzmanlık alanları','staffExpertiseOptions',['Kombi','Klima','Kombi ve Klima','Elektrik','Sıva','Boya','Kırımcı','Havalandırmacı'])}<button class="btn gold" type="submit">Uzmanlık alanlarını kaydet</button></form></div><div class="panel"><h2>İkinci el cihazlar</h2><p class="muted">İkinci el cihaz ekleme ekranında kullanılacak marka, model ve cihaz durumlarını düzenle.</p><form onsubmit="saveInventorySettings(event)">${settingsTextarea('İkinci el cihaz markaları','secondhandBrands',['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Arçelik','Beko','Daikin','Mitsubishi','Diğer'])}${settingsTextarea('İkinci el cihaz modelleri','secondhandModels',['Premix','Yoğuşmalı','Hermetik','Inverter','Duvar tipi','Salon tipi','Diğer'])}${settingsTextarea('Cihaz durumları','secondhandStatuses',['Çalışır durumda','Bakım gerekli','Arızalı','Parça niyetine'])}<button class="btn gold" type="submit">İkinci el listelerini kaydet</button></form></div><div class="panel"><h2>Manuel sayfa ayarları</h2><p class="muted">Seçenekleri kendin düzenleyebilirsin. Her satıra bir seçenek yaz. Kaydedince ilgili sayfalardaki açılır listeler güncellenir; mevcut kayıtların silinmez.</p><form onsubmit="saveManualSettings(event)">${settingsTextarea('Cihaz türleri','deviceTypes',['Kombi','Klima','Petek','Diğer'])}${settingsTextarea('Genel markalar','brands',['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Arçelik','Beko','Daikin','Mitsubishi','Diğer'])}${settingsTextarea('Genel modeller','models',['Premix','Yoğuşmalı','Hermetik','Inverter','Duvar tipi','Salon tipi','Diğer'])}<p class="muted">Teknik serviste cihaz türüne göre marka seçilir. Marka-model eşleştirmelerinde her satırı Marka: Model 1, Model 2 şeklinde yaz.</p>${settingsTextarea('Kombi marka-model eşleştirmeleri','serviceKombiBrandModels',['Baymak: Lambert, Duo Tec','Demirdöküm: Nitromix, Atron','E.C.A.: Proteus, Confeo','Vaillant: ecoTEC, turboTEC','Bosch: Condens, Classic'])}${settingsTextarea('Klima marka-model eşleştirmeleri','serviceKlimaBrandModels',['Arçelik: Ekolojik, A++ Inverter','Beko: Inverter, Ekolojik','Daikin: Sensira, Shira','Mitsubishi: Heavy, Electric','Bosch: Climate 2000, Climate 3000'])}${settingsTextarea('Randevu hizmet türleri','appointmentServiceTypes',['Kombi','Klima','Petek'])}${settingsTextarea('Randevu hizmet / işlem adları','appointmentServices',['Bakım','Arıza tespiti','Onarım','Montaj'])}${settingsTextarea('Ödeme yöntemleri','paymentMethods',['Nakit','Banka / Havale','Kredi kartı','Diğer'])}${settingsTextarea('Stok / ürün kategorileri','stockCategories',['Yedek parça','Sarf malzeme','Cihaz','Diğer'])}${settingsTextarea('Gelir kategorileri','incomeCategories',['Servis geliri','Parça satışı','Diğer gelir'])}${settingsTextarea('Gider kategorileri','expenseCategories',['Usta hakedişi','Parça alımı','İşletme gideri','Diğer gider'])}<div class="grid">${field('KDV oranı (%)','vatRate','number','20',String(vatRate()))}${field('Varsayılan servis ücreti (₺)','defaultServiceFee','number','0',String(db.settings.defaultServiceFee||0))}</div><button class="btn gold" type="submit">Manuel ayarları kaydet</button></form></div><div class="panel"><h2>Veri yedeği</h2><p class="muted">Müşteri, servis, randevu, personel, stok ve muhasebe kayıtları uygulama arka plana alındığında otomatik yedeklenir. Son iki yedek Belgeler/TERMOVEX/Yedek klasöründe tutulur. PDF çıktıları Belgeler/TERMOVEX/PDF klasörüne kaydedilir. İstersen elle de yedek oluşturabilir veya geri yükleyebilirsin.</p><div class="actions"><button class="btn gold" onclick="backup()">Yedek oluştur</button><button class="btn light" onclick="openBackupPicker()">Yedekten geri yükle</button><input id="restoreFile" type="file" accept=".json,application/json" hidden onchange="restore(event)"></div></div>`};if(page==='Yedekleme'){[...a.querySelectorAll('.panel')].forEach(panel=>{let h=panel.querySelector('h2');if(!h)return;let d=document.createElement('details');d.className='settings-accordion';let summary=document.createElement('summary');summary.textContent=h.textContent;d.appendChild(summary);panel.parentNode.insertBefore(d,panel);d.appendChild(panel)});}if(page==='Özet')loadCurrencyRates();}
let spDevice='',spBrand='',spModel='',spPartName='';function updateSparePartAddOptions(keepBrand=false){let f=document.querySelector('form[onsubmit="addSparePart(event)"]');if(!f)return;let d=f.elements.device.value,b=f.elements.brand,m=f.elements.model,old=b.value,brands=[...new Set(db.spareParts.filter(x=>x.device===d).map(x=>x.brand).filter(Boolean))];let configured=settingOptions(d==='Kombi'?'stockKombiBrands':'stockKlimaBrands',settingOptions('stockBrands',settingOptions('brands',[])));brands=[...new Set([...configured,...brands])];b.innerHTML=brands.map(x=>`<option>${esc(x)}</option>`).join('');if(keepBrand&&brands.includes(old))b.value=old;let models=[...new Set(db.spareParts.filter(x=>x.device===d&&(!b.value||x.brand===b.value)).map(x=>x.model).filter(Boolean))];let configuredModels=serviceModelsFor(d,b.value);models=[...new Set([...configuredModels,...models])];m.innerHTML=models.map(x=>`<option>${esc(x)}</option>`).join('')}function readImage(file,cb){if(!file){cb('');return}let r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(file)}function addSparePart(e){e.preventDefault();let f=e.target;readImage(f.elements.photo.files[0],photo=>add('spareParts',{device:get(f,'device'),brand:get(f,'brand'),model:get(f,'model'),name:get(f,'name'),code:get(f,'code'),photo}))}function sharePart(i){let x=db.spareParts[i],phone=(db.settings.supplier||'').replace(/\D/g,'');if(!phone){alert('Önce Yedekleme ve ayarlar bölümünden yedek parçacı telefonunu kaydet.');return}let msg=`Yedek parça siparişi\nCihaz: ${x.device}\nMarka: ${x.brand}\nModel: ${x.model}\nParça: ${x.name}${x.code?'\nKod: '+x.code:''}`;if(x.photo&&navigator.share&&navigator.canShare){try{let blob=dataURLtoBlob(x.photo),file=new File([blob],(x.name||'parca')+'.jpg',{type:blob.type||'image/jpeg'});if(navigator.canShare({files:[file]})){navigator.share({files:[file],text:msg,title:'Yedek parça siparişi'}).catch(()=>{});return}}catch(e){}}window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg),'_blank')}function dataURLtoBlob(url){let a=url.split(','),m=a[0].match(/:(.*?);/)[1],b=atob(a[1]),n=b.length,u=new Uint8Array(n);while(n--)u[n]=b.charCodeAt(n);return new Blob([u],{type:m})}const BANK_CATALOG=[
{group:'Mevduat Bankaları',items:[
['Akbank T.A.Ş.','akbank.com'],['Alternatifbank A.Ş.','alternatifbank.com.tr'],['Anadolubank A.Ş.','anadolubank.com.tr'],['Arap Türk Bankası A.Ş.','atbank.com.tr'],['Bank of China Turkey A.Ş.','bankofchina.com.tr'],['Burgan Bank A.Ş.','burgan.com.tr'],['Citibank A.Ş.','citibank.com.tr'],['Colendi Bank A.Ş.','colendibank.com'],['DenizBank A.Ş.','denizbank.com'],['Deutsche Bank A.Ş.','db.com.tr'],['Enpara Bank A.Ş.','enpara.com'],['Fibabanka A.Ş.','fibabanka.com.tr'],['Freedom Bank A.Ş.','freedom-bank.com.tr'],['FUPS Bank A.Ş.','fupsbank.com'],['Hepsibank A.Ş.','hepsibank.com.tr'],['HSBC Bank A.Ş.','hsbc.com.tr'],['ICBC Turkey Bank A.Ş.','icbc.com.tr'],['ING Bank A.Ş.','ing.com.tr'],['Intesa Sanpaolo S.p.A. İstanbul Şubesi','intesasanpaolo.com'],['JPMorgan Chase Bank N.A. İstanbul Şubesi','jpmorgan.com'],['MUFG Bank Turkey A.Ş.','mufg.jp'],['Odea Bank A.Ş.','odeabank.com.tr'],['QNB Bank A.Ş.','qnb.com.tr'],['Société Générale İstanbul Şubesi','societegenerale.com'],['Şekerbank T.A.Ş.','sekerbank.com.tr'],['T.C. Ziraat Bankası A.Ş.','ziraatbank.com.tr'],['Turkland Bank A.Ş.','tbank.com.tr'],['Türk Ekonomi Bankası A.Ş.','teb.com.tr'],['Türk Ticaret Bankası A.Ş.','turkticaretbankasi.com.tr'],['Türkiye Garanti Bankası A.Ş.','garantibbva.com.tr'],['Türkiye Halk Bankası A.Ş.','halkbank.com.tr'],['Türkiye İş Bankası A.Ş.','isbank.com.tr'],['Türkiye Vakıflar Bankası T.A.O.','vakifbank.com.tr'],['Yapı ve Kredi Bankası A.Ş.','yapikredi.com.tr'],['Ziraat Dinamik Banka A.Ş.','ziraatdinamik.com.tr']]},
{group:'Katılım Bankaları',items:[['Albaraka Türk Katılım Bankası A.Ş.','albaraka.com.tr'],['Dünya Katılım Bankası A.Ş.','dunyakatilim.com.tr'],['HADİ Katılım Bankası A.Ş.','tombank.com.tr'],['Hayat Finans Katılım Bankası A.Ş.','hayatfinans.com.tr'],['Kuveyt Türk Katılım Bankası A.Ş.','kuveytturk.com.tr'],['Türkiye Emlak Katılım Bankası A.Ş.','emlakkatilim.com.tr'],['Türkiye Finans Katılım Bankası A.Ş.','turkiyefinans.com.tr'],['Vakıf Katılım Bankası A.Ş.','vakifkatilim.com.tr'],['Ziraat Katılım Bankası A.Ş.','ziraatkatilim.com.tr']]},
{group:'Kalkınma ve Yatırım Bankaları',items:[['Aktif Yatırım Bankası A.Ş.','aktifbank.com.tr'],['Aytemiz Yatırım Bankası A.Ş.','aytemizbank.com.tr'],['Bank of America Yatırım Bank A.Ş.','ml.com'],['BankPozitif Kredi ve Kalkınma Bankası A.Ş.','bankpozitif.com.tr'],['D Yatırım Bankası A.Ş.','dybank.com.tr'],['Destek Yatırım Bankası A.Ş.','destekbank.com'],['Diler Yatırım Bankası A.Ş.','dilerbank.com.tr'],['GSD Yatırım Bankası A.Ş.','gsdbank.com.tr'],['Hedef Yatırım Bankası A.Ş.','hedefyatirimbankasi.com.tr'],['İller Bankası A.Ş.','ilbank.gov.tr'],['İstanbul Takas ve Saklama Bankası A.Ş.','takasbank.com.tr'],['Misyon Yatırım Bankası A.Ş.','misyon.com'],['Nurol Yatırım Bankası A.Ş.','nurolbank.com.tr'],['Pasha Yatırım Bankası A.Ş.','pashabank.com.tr'],['Q Yatırım Bankası A.Ş.','qyatirimbankasi.com.tr'],['Standard Chartered Yatırım Bankası Türk A.Ş.','sc.com'],['Tera Yatırım Bankası A.Ş.','terabank.com.tr'],['Türkiye İhracat Kredi Bankası A.Ş. (Türk Eximbank)','eximbank.gov.tr'],['Türkiye Kalkınma ve Yatırım Bankası A.Ş.','kalkinma.com.tr'],['Türkiye Sınai Kalkınma Bankası A.Ş.','tskb.com.tr']]},
{group:'TMSF Bünyesindeki Bankalar',items:[['Adil Katılım Bankası A.Ş.','adilkatilim.com.tr'],['Birleşik Fon Bankası A.Ş.','fonbank.com.tr']]}
];
function bankCatalogOptions(){return BANK_CATALOG.map(g=>`<optgroup label="${esc(g.group)}">${g.items.slice().sort((a,b)=>a[0].localeCompare(b[0],'tr')).map(x=>`<option value="${esc(x[0])}">${esc(x[0])}</option>`).join('')}</optgroup>`).join('')}
function bankDomain(name){for(const g of BANK_CATALOG){const x=g.items.find(v=>v[0]===name);if(x)return x[1]}return ''}
function bankLogoUrl(name){let d=bankDomain(name);return d?'https://www.google.com/s2/favicons?domain='+encodeURIComponent(d)+'&sz=128':''}
function updateBankLogoPreview(){let s=document.getElementById('bankNameSelect'),p=document.getElementById('bankLogoPreview');if(!s||!p)return;let n=s.value,u=bankLogoUrl(n);p.innerHTML=n?`<img src="${u}" alt="${esc(n)} logosu" onerror="this.outerHTML='<span>Logo bulunamadı · banka adı kaydedilecek</span>'"><strong>${esc(n)}</strong><span>Logo otomatik eklenecek</span>`:'<span>Banka seçildiğinde logosu otomatik gösterilecek</span>'}
function addBank(e){e.preventDefault();let f=e.target,name=get(f,'name'),logo=bankLogoUrl(name);add('banks',{name,logo,iban:get(f,'iban'),owner:get(f,'owner')})}function bankText(x){return `${x.name}\nIBAN: ${x.iban}\nHesap sahibi: ${x.owner}`}function copyBank(i){let x=db.banks[i];navigator.clipboard?.writeText(bankText(x)).then(()=>alert('Banka bilgileri kopyalandı.')).catch(()=>prompt('Kopyalamak için:',bankText(x)))}function sendBank(i){let x=db.banks[i],phone=(db.settings.whatsapp||'').replace(/\D/g,'');let url='https://wa.me/'+phone+'?text='+encodeURIComponent(bankText(x));window.open(url,'_blank')}function calcKey(k){let d=document.getElementById('calcDisplay');if(k==='='){try{if(!/^[0-9+*/.() -]+$/.test(d.value))throw 0;d.value=String(Function('return ('+d.value+')')())}catch(e){d.value='Hatalı işlem'}return}d.value+=k}function calcClear(){document.getElementById('calcDisplay').value=''}function vatCalc(){let a=Number(document.getElementById('vatIncluded').value||0),b=Number(document.getElementById('vatExcludedInput').value||0);document.getElementById('vatExcluded').textContent=money(a/(1+vatRate()/100));document.getElementById('vatIncludedResult').textContent=money(b*(1+vatRate()/100))}function calculateClimateBtu(){let area=Number(document.getElementById('btuArea')?.value)||0;if(area<=0){document.getElementById('btuResult').textContent='—';return}let sun=Number(document.getElementById('btuSun')?.value)||0,people=Math.max(1,Number(document.getElementById('btuPeople')?.value)||1),devices=Math.max(0,Number(document.getElementById('btuDevices')?.value)||0);let raw=area*600+sun*area+(Math.max(0,people-2)*600)+devices*500,steps=[9000,12000,18000,24000,30000,36000,42000,48000],chosen=steps.find(v=>v>=raw)||Math.ceil(raw/6000)*6000;document.getElementById('btuResult').textContent=chosen.toLocaleString('tr-TR')+' BTU/h';document.getElementById('btuHint').textContent='Hesaplanan yaklaşık ihtiyaç: '+Math.round(raw).toLocaleString('tr-TR')+' BTU/h. Bu sonuç ön değerlendirmedir; tavan yüksekliği, cephe, yalıtım ve cam alanı kapasiteyi değiştirebilir.'}
function get(f,n){return f.elements[n]?.value?.trim()||''}function add(k,obj){db[k].unshift(obj);save()}function deleteCustomer(i){let c=db.customers[i];if(!c)return;if(!confirm('“'+(c.name||'İsimsiz müşteri')+'” müşteri kartı silinsin mi? İlişkili servis ve randevu kayıtları korunacaktır.'))return;db.customers.splice(i,1);selectedCustomerIndex=null;save()}function openCustomerCard(i){if(!Number.isInteger(i)||!db.customers[i])return;selectedCustomerIndex=i;page='Müşteriler';render();requestAnimationFrame(()=>{let card=document.querySelector('.customer-card');if(card)card.scrollIntoView({behavior:'smooth',block:'start'});else alert('Müşteri kartı açılamadı. Lütfen müşteri kaydını yeniden seçin.')})}function customerCardHtml(i){let c=db.customers[i],key=(c.name||'').trim().toLocaleLowerCase('tr'),services=db.services.map((x,j)=>({x,j})).filter(({x})=>(x.customer||'').trim().toLocaleLowerCase('tr')===key),appointments=db.appointments.map((x,j)=>({x,j})).filter(({x})=>(x.customer||'').trim().toLocaleLowerCase('tr')===key),history=[...services.map(({x,j})=>({date:x.date||x.createdAt||'',service:[x.device,x.brand,x.model].filter(Boolean).join(' '),title:'Teknik servis',amount:x.total||x.fee||0,technician:x.technician||'',kind:'service',index:j})),...appointments.map(({x,j})=>({date:x.date||'',service:x.serviceType||'',title:x.title||'Servis randevusu',amount:x.vatAmount||x.amount||0,technician:x.technician||'',kind:'appointment',index:j}))].sort((a,b)=>(b.date||'').localeCompare(a.date||''));let dateText=v=>{if(!v)return 'Tarih belirtilmedi';let d=new Date(v);return isNaN(d)?String(v).replace('T',' '):d.toLocaleString('tr-TR')};return `<div class="panel customer-card"><div class="actions" style="justify-content:space-between;align-items:center"><h2>Müşteri Kartı</h2><div class="actions"><button class="btn gold" type="submit" form="customerCardForm${i}">Müşteri Bilgilerini Güncelle</button><button class="btn light" onclick="selectedCustomerIndex=null;render()">Kapat</button></div></div><h2>${esc(c.name||'İsimsiz müşteri')}</h2><form id="customerCardForm${i}" onsubmit="saveCustomerCard(event,${i})"><div class="grid">${field('Ad Soyad','name','text','',c.name||'')}${field('Telefon','phone','tel','',c.phone||'')}${field('E-posta','email','email','',c.email||'')}${field('İl','province','text','',c.province||'')}${field('İlçe','district','text','',c.district||'')}</div><div class="field"><label>Adres</label><textarea name="address">${esc(c.address||'')}</textarea></div><div class="field"><label>Not</label><textarea name="detail">${esc(c.detail||'')}</textarea></div></form><div class="customer-meta">Müşteri ID: <b>${esc(c.id||'-')}</b> · Kayıt tarihi: ${esc(dateText(c.registrationDate))}</div><div class="divider"></div><h3>Geçmiş Hizmetler ve Randevular</h3>${history.length?`<div class="list">${history.map(h=>`<div class="item"><div><strong>${esc(h.title)} · ${esc(h.service||'Hizmet bilgisi yok')}</strong><div class="sub">Tarih: ${esc(dateText(h.date))}${h.technician?' · Usta: '+esc(h.technician):''}${h.amount?' · '+money(h.amount):''}</div></div><div class="actions"><button class="btn gold" onclick="${h.kind==='service'?'editCustomerService':'editCustomerAppointment'}(${h.index})">Düzenle</button></div></div>`).join('')}</div>`:'<div class="empty">Bu müşteri için henüz hizmet veya randevu kaydı bulunmuyor.</div>'}</div>`}
function saveCustomerCard(e,i){e.preventDefault();let f=e.target,c=db.customers[i];if(!c)return;let oldName=c.name,newName=get(f,'name');Object.assign(c,{name:newName,phone:get(f,'phone'),email:get(f,'email'),province:get(f,'province'),district:get(f,'district'),address:get(f,'address'),detail:get(f,'detail')});if(oldName!==newName){[...db.services,...db.appointments].forEach(x=>{if((x.customer||'').trim().toLocaleLowerCase('tr')===oldName.trim().toLocaleLowerCase('tr'))x.customer=newName})}save()}
function editCustomerAppointment(i){let x=db.appointments[i];if(!x)return;editAppointment(i);}
function editCustomerService(i){let x=db.services[i];if(!x)return;let customer=prompt('Müşteri adı',x.customer||'');if(customer===null)return;let device=prompt('Cihaz türü',x.device||'');if(device===null)return;let brand=prompt('Marka',x.brand||'');if(brand===null)return;let model=prompt('Model',x.model||'');if(model===null)return;let date=prompt('Servis tarihi',x.date||'');if(date===null)return;let fee=prompt('Servis ücreti',String(x.fee??0));if(fee===null)return;let technician=prompt('Usta / teknisyen',x.technician||'Atanmadı');if(technician===null)return;let n=Number(fee);if(!Number.isFinite(n)||n<0){alert('Geçerli ücret girin.');return}Object.assign(x,{customer,device,brand,model,date,fee:n,total:Math.round(n*(x.vatApplied?1+vatRate()/100:1)*100)/100,technician});save()}
function addCustomer(e){e.preventDefault();let f=e.target,province=get(f,'province'),district=get(f,'district')||get(f,'districtManual');if(!province){alert('Lütfen il seçin.');return}if(!district){alert('Lütfen ilçe seçin veya ilçe alanına yazın.');return}let record={id:newCustomerId(),registrationDate:syncedNow().toISOString(),name:[get(f,'firstName'),get(f,'lastName')].filter(Boolean).join(' '),phone:get(f,'phone'),email:get(f,'email'),province,district,address:get(f,'address'),detail:get(f,'note')};db.customers.unshift(record);save()}const customerDistrictCache={};let customerProvinceIndexPromise=null;function normalizeProvinceName(v){return String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i')}async function getCustomerProvinceId(province){if(!customerProvinceIndexPromise){customerProvinceIndexPromise=fetch('https://api.turkiyeapi.dev/v2/provinces?limit=100&fields=id,name',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('İl listesi alınamadı');return r.json()}).then(j=>{let rows=Array.isArray(j.data)?j.data:[];if(!rows.length)throw Error('İl verisi boş');return rows}).catch(err=>{customerProvinceIndexPromise=null;throw err})}let rows=await customerProvinceIndexPromise,row=rows.find(x=>normalizeProvinceName(x.name)===normalizeProvinceName(province));if(!row)throw Error('İl kodu bulunamadı');return row.id}async function loadCustomerDistricts(){let f=document.getElementById('customerForm');if(!f)return;let province=f.elements.province.value,sel=f.elements.district,manual=f.elements.districtManual,requestProvince=province;sel.innerHTML='<option value="">İlçeler yükleniyor...</option>';sel.disabled=true;sel.required=false;if(manual){manual.style.display='none';manual.required=false;manual.value=''}if(!province){sel.innerHTML='<option value="">Önce il seçin</option>';return}try{let districts=customerDistrictCache[province];if(!districts){let provinceId=await getCustomerProvinceId(province);let r=await fetch('https://api.turkiyeapi.dev/v2/provinces/'+provinceId+'/districts?limit=1000&fields=id,name,provinceId',{cache:'force-cache'});if(!r.ok)throw Error('İlçe servisi yanıt vermedi');let j=await r.json(),rows=Array.isArray(j.data)?j.data:[];districts=rows.map(x=>x.name).filter(Boolean).sort((a,b)=>a.localeCompare(b,'tr-TR'));if(!districts.length)throw Error('Seçilen il için ilçe bulunamadı');customerDistrictCache[province]=districts}if(f.elements.province.value!==requestProvince)return;sel.innerHTML='<option value="">İlçe seçin</option>'+districts.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');sel.disabled=false;sel.required=true}catch(err){if(f.elements.province.value!==requestProvince)return;console.warn('İlçe listesi yüklenemedi:',err);sel.innerHTML='<option value="">Liste alınamadı</option>';sel.disabled=true;sel.required=false;if(manual){manual.style.display='block';manual.required=true;manual.placeholder='İlçe listesini alamadık; ilçeyi buraya yazın'}alert('İlçe listesi internetten alınamadı. Müşteri kaydının engellenmemesi için ilçe adını yazabileceğiniz alan açıldı.')}}let selectedServiceView=null;let serviceSignatureDirty=false;function initServiceSignature(){let c=document.getElementById('serviceSignature');if(!c)return;let r=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;c.width=Math.max(1,Math.round(r.width*dpr));c.height=Math.max(1,Math.round(r.height*dpr));let ctx=c.getContext('2d');ctx.scale(dpr,dpr);ctx.lineWidth=2.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#172f55';let drawing=false,last=null;function point(e){let b=c.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}c.onpointerdown=e=>{e.preventDefault();drawing=true;last=point(e);c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(last.x,last.y);serviceSignatureDirty=true};c.onpointermove=e=>{if(!drawing)return;e.preventDefault();let q=point(e);ctx.lineTo(q.x,q.y);ctx.stroke();last=q};function stop(){drawing=false;last=null}c.onpointerup=stop;c.onpointercancel=stop;c.onpointerleave=e=>{if(drawing&&e.buttons===0)stop()};serviceSignatureDirty=false}function clearServiceSignature(){let c=document.getElementById('serviceSignature');if(c){c.getContext('2d').clearRect(0,0,c.width,c.height);serviceSignatureDirty=false}}function serviceDeviceList(device){if(device==='Kombi')return {brands:settingOptions('stockKombiBrands',['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Viessmann','Diğer']),models:settingOptions('stockKombiModels',['Premix','Yoğuşmalı','Hermetik','Diğer']),mapping:'serviceKombiBrandModels'};if(device==='Klima')return {brands:settingOptions('stockKlimaBrands',['Arçelik','Beko','Daikin','Mitsubishi','Bosch','Vestel','Diğer']),models:settingOptions('stockKlimaModels',['Inverter','Duvar tipi','Salon tipi','Kaset tipi','Multi split','Diğer']),mapping:'serviceKlimaBrandModels'};return {brands:settingOptions('brands',['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Arçelik','Beko','Daikin','Mitsubishi','Diğer']),models:settingOptions('models',['Diğer']),mapping:''}}function serviceModelsFor(device,brand){let cfg=serviceDeviceList(device),rows=cfg.mapping?(db.settings[cfg.mapping]||[]):[],prefix=(brand||'')+':',line=rows.find(x=>x.trim().toLocaleLowerCase('tr').startsWith(prefix.toLocaleLowerCase('tr')));if(line){let vals=line.slice(line.indexOf(':')+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean);if(vals.length)return vals}return cfg.models}function updateServiceDeviceOptions(){let f=document.getElementById('serviceForm');if(!f)return;let device=f.elements.device.value,cfg=serviceDeviceList(device),brand=f.elements.brand,model=f.elements.model,oldBrand=brand.value,oldModel=model.value;brand.innerHTML='<option value="">Marka seçin</option>'+cfg.brands.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');if(cfg.brands.includes(oldBrand))brand.value=oldBrand;let models=serviceModelsFor(device,brand.value);model.innerHTML='<option value="">Model seçin</option>'+models.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'<option value="Diğer">Diğer</option>';if(models.includes(oldModel)||oldModel==='Diğer')model.value=oldModel;let wrap=document.getElementById('otherModelWrap');if(wrap)wrap.style.display=model.value==='Diğer'?'block':'none'}function updateServiceBrandModels(){let f=document.getElementById('serviceForm');if(!f)return;let model=f.elements.model,old=model.value,models=serviceModelsFor(f.elements.device.value,f.elements.brand.value);model.innerHTML='<option value="">Model seçin</option>'+models.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'<option value="Diğer">Diğer</option>';if(models.includes(old)||old==='Diğer')model.value=old;let wrap=document.getElementById('otherModelWrap');if(wrap)wrap.style.display=model.value==='Diğer'?'block':'none'}function updateServiceTotal(){let f=document.getElementById('serviceForm');if(!f)return;let fee=Number(f.elements.fee.value)||0,vat=f.elements.vat.checked,total=vat?fee*(1+vatRate()/100):fee;let out=document.getElementById('serviceTotal');if(out)out.textContent=(vat?'KDV dahil toplam: ':'Toplam: ')+money(total)}function toggleServiceAppointmentPicker(){serviceAppointmentPickerOpen=!serviceAppointmentPickerOpen;let box=document.getElementById('serviceAppointmentPicker');if(box){box.style.display=serviceAppointmentPickerOpen?'block':'none';if(serviceAppointmentPickerOpen)box.scrollIntoView({behavior:'smooth',block:'nearest'})}}function loadAppointmentIntoService(i){let x=db.appointments[i];if(!x)return;let f=document.getElementById('serviceForm');if(!f)return;f.elements.customer.value=x.customer||'';if(f.elements.servicePhone)f.elements.servicePhone.value=x.phone||db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===(x.customer||'').trim().toLocaleLowerCase('tr'))?.phone||'';if(f.elements.serviceAddress)f.elements.serviceAddress.value=x.address||x.detail||'';if(f.elements.appointmentNote)f.elements.appointmentNote.value=x.note||x.title||'';if(f.elements.appointmentId)f.elements.appointmentId.value=String(i);if(f.elements.date&&x.date)f.elements.date.value=x.date.slice(0,10);if(f.elements.device&&x.serviceType){let opts=[...f.elements.device.options],match=opts.find(o=>o.value.toLocaleLowerCase('tr')===x.serviceType.toLocaleLowerCase('tr')||o.text.toLocaleLowerCase('tr')===x.serviceType.toLocaleLowerCase('tr'));if(match){f.elements.device.value=match.value;updateServiceDeviceOptions()}}if(f.elements.fee&&x.amount)f.elements.fee.value=x.amount;if(f.elements.technician&&x.technician){let op=[...f.elements.technician.options].find(o=>o.value===x.technician);if(op)f.elements.technician.value=x.technician}if(f.elements.vat&&x.vatApplied)f.elements.vat.checked=true;updateServiceTotal();serviceAppointmentPickerOpen=false;let box=document.getElementById('serviceAppointmentPicker');if(box)box.style.display='none';alert('Randevu bilgileri servis formuna aktarıldı. Marka ve model bilgisi randevuda kayıtlı değilse yalnızca eksik alanları tamamlayın.')}function serviceAppointmentPickerHtml(){let rows=db.appointments.map((x,i)=>({x,i})).sort((a,b)=>(b.x.date||'').localeCompare(a.x.date||''));return `<div id="serviceAppointmentPicker" class="service-appointment-picker" style="display:${serviceAppointmentPickerOpen?'block':'none'}"><strong>Randevudan müşteri seç</strong>${rows.length?rows.map(({x,i})=>`<div class="item"><strong>${esc(x.customer||'Müşteri belirtilmedi')}</strong><div class="sub">${esc((x.date||'').replace('T',' '))} · ${esc(x.serviceType||x.title||'Hizmet')}${x.phone?' · '+esc(x.phone):''}</div><button class="btn gold" type="button" onclick="loadAppointmentIntoService(${i})">Bu müşteriyi getir</button></div>`).join(''):'<div class="empty">Aktarılabilecek randevu bulunamadı.</div>'}</div>`}function updateAppointmentTechnician(i,name){let x=db.appointments[i];if(!x)return;x.technician=name||'Atanmadı';save()}function sendAppointmentToTechnician(i){let x=db.appointments[i];if(!x)return;let staff=db.staff.find(s=>(s.name||'').trim().toLocaleLowerCase('tr')===(x.technician||'').trim().toLocaleLowerCase('tr'));if(!staff||!staff.phone){alert('Önce randevuya bir usta atayın ve Personel kaydındaki telefon numarasını kontrol edin.');return}let phone=String(staff.phone).replace(/\D/g,'');if(phone.startsWith('0'))phone='90'+phone.slice(1);else if(phone.startsWith('5'))phone='90'+phone;if(phone.length<10){alert('Atanan ustanın telefon numarası geçerli değil.');return}let date=(x.date||'').replace('T',' '),msg=`TERMOVEX PRO - YENİ RANDEVU\nMüşteri: ${x.customer||'-'}\nTelefon: ${x.phone||'-'}\nTarih / Saat: ${date||'-'}\nHizmet: ${x.serviceType||x.title||'-'}\nİşlem: ${x.title||'-'}\nAdres: ${x.address||'-'}\nİlçe: ${x.district||'-'}\nİl: ${x.province||'-'}\nNot: ${x.note||'-'}\nAtanan usta: ${x.technician||'-'}`;window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg),'_blank')}function appointmentTechnicianControl(i,x){let staff=db.staff.filter(s=>(s.name||'').trim());return `<div class="appointment-assign"><div class="field"><label>Usta / Teknisyen Ata</label><select class="appointment-technician-select" aria-label="Usta veya teknisyen seçin" style="background-color:#fff!important;color:#172f55!important;-webkit-text-fill-color:#172f55!important;border:1px solid #9aaec2;opacity:1;font-weight:700;min-height:46px;color-scheme:light" onchange="updateAppointmentTechnician(${i},this.value)"><option value="Atanmadı" style="background-color:#fff;color:#172f55" ${!x.technician||x.technician==='Atanmadı'?'selected':''}>Usta seçin</option>${staff.map(s=>{let label=[s.name,s.expertise].filter(Boolean).join(' · ');return `<option value="${esc(s.name)}" style="background-color:#fff;color:#172f55" ${x.technician===s.name?'selected':''}>${esc(label)}</option>`}).join('')}</select></div></div>`}
function addService(e){e.preventDefault();let f=e.target,fee=Number(get(f,'fee'))||0,vat=f.elements.vat.checked,total=vat?fee*(1+vatRate()/100):fee,c=document.getElementById('serviceSignature'),model=get(f,'model')==='Diğer'?get(f,'customModel'):get(f,'model'),signature=serviceSignatureDirty&&c?c.toDataURL('image/png'):'',record={id:'TSF-'+Date.now(),customer:get(f,'customer'),phone:get(f,'servicePhone'),address:get(f,'serviceAddress'),appointmentNote:get(f,'appointmentNote'),appointmentId:get(f,'appointmentId'),device:get(f,'device'),brand:get(f,'brand'),model,date:get(f,'date')||syncedNow().toISOString().slice(0,10),fee,total,vatApplied:vat,technician:get(f,'technician'),signature,workDone:get(f,'workDone'),detail:[get(f,'appointmentNote'),get(f,'serviceAddress'),money(total)].filter(Boolean).join(' · ')},linked=record.appointmentId?db.appointments.find((x,j)=>String(x.id||j)===record.appointmentId):null;if(linked?.accountingProcessed){record.accountingProcessed=true;record.accountingKey=linked.accountingKey}else{postStaffJob('service',record,total);if(linked&&record.accountingProcessed){linked.accountingProcessed=true;linked.accountingKey=record.accountingKey}}if(linked){linked.serviceRecordId=record.id;linked.serviceCreatedAt=syncedNow().toISOString()}add('services',record)}
function serviceListHtml(){
 let rows=filtered(db.services);
 let heading='<h2 class="service-list-heading">Teknik Servis Formu Listeleri</h2>';
 if(!rows.length)return heading+'<div class="empty">Henüz kayıt yok.</div>';
 return heading+'<div class="list">'+rows.map(x=>{
  let i=db.services.indexOf(x),done=!!(x.serviceCompletedAt||x.serviceStatus==='Hizmet Tamamlandı');
  return `<div class="item tvx-service-list-item">
    <div class="tvx-service-list-info"><strong>${esc(x.customer||'Servis kaydı')}</strong><div class="sub">${esc([x.device,x.brand,x.model].filter(Boolean).join(' · '))}<br>${esc(x.date||'')} · ${money(x.total||x.fee||0)} · ${esc(x.technician||'Atanmadı')}${x.workDone?'<br>Yapılan işlemler: '+esc(x.workDone):''}</div></div>
    <div class="actions tvx-service-list-actions"><button class="btn" style="background:#2781c5;color:#fff" onclick="viewService(${i})">Görüntüle</button><button class="btn gold" onclick="editService(${i})">Düzenle</button><button class="btn danger" onclick="del('services',${i})">Sil</button><button class="btn tvx-service-complete-btn ${done?'is-complete':''}" type="button" ${done?'disabled':''} onclick="markServiceCompletedAndRequestReview(${i})">Hizmet Tamamlandı</button></div>
   </div>`;
 }).join('')+'</div>';
}

function markServiceCompletedAndRequestReview(i){
 const x=db.services[i];
 if(!x)return;
 if(x.serviceCompletedAt||x.serviceStatus==='Hizmet Tamamlandı'){
  alert('Bu hizmet daha önce tamamlandı.');
  return;
 }
 const normalizeName=v=>(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 const customer=db.customers.find(c=>normalizeName(c.name)===normalizeName(x.customer));
 let phone=String(x.phone||customer?.phone||'').replace(/\D/g,'');
 if(phone.startsWith('00'))phone=phone.slice(2);
 if(phone.startsWith('0'))phone='90'+phone.slice(1);
 else if(phone.startsWith('5'))phone='90'+phone;
 if(phone.length<11){
  alert('Müşterinin kayıtlı telefon numarası bulunamadı veya eksik. Müşteri kartındaki telefon numarasını kontrol edip tekrar deneyin.');
  return;
 }
 const reviewUrl=String(db.settings.googleReviewLink||'https://g.page/r/CXBjyt_qBrf9EBM/review').trim();
 const customerName=String(x.customer||'').trim();
 const stage=Number(x.serviceWhatsAppStage||0);
 let msg='',stageTitle='';
 if(stage<1){
  msg=`Merhaba ${customerName}, TERMOVEX Kombi ve Klima Servisi olarak bizi tercih ettiğiniz için teşekkür ederiz. Sağlıklı ve konforlu günler dileriz.`;
  stageTitle='teşekkür mesajı';
  x.serviceWhatsAppStage=1;
  x.serviceThankYouMessageOpenedAt=syncedNow().toISOString();
  save();
  alert('İlk mesaj hazırlandı. WhatsApp ekranında teşekkür mesajını gönderin. Ardından TERMOVEX uygulamasına geri dönüp aynı “Hizmet Tamamlandı” düğmesine tekrar basın; ikinci mesaj açılacaktır.');
 }else{
  const continueToSecond=confirm('Teşekkür mesajını WhatsApp üzerinden gönderdiniz mi? Tamam’a basınca Google yorum talebi ayrı bir ikinci mesaj olarak açılacak.');
  if(!continueToSecond)return;
  msg=`Merhaba ${customerName}, hizmetimizden memnun kaldıysanız Google'da bize kısa bir değerlendirme bırakmanız bizi çok mutlu eder. Google yorum bağlantımız: ${reviewUrl}`;
  stageTitle='Google yorum mesajı';
  const completedAt=syncedNow().toISOString();
  x.serviceWhatsAppStage=2;
  x.serviceReviewMessageOpenedAt=completedAt;
  x.serviceStatus='Hizmet Tamamlandı';
  x.serviceCompletedAt=completedAt;
  const linked=db.appointments.find((a,j)=>(x.appointmentId&&String(a.id||j)===String(x.appointmentId))||a.serviceRecordId===x.id);
  if(linked){linked.status='Tamamlandı';linked.completedAt=completedAt;}
  save();
 }
 const waUrl='https://wa.me/'+phone+'?text='+encodeURIComponent(msg);
 // Android MainActivity dış bağlantıyı WhatsApp'a yönlendirir. Her aşama ayrı bir WhatsApp mesajıdır.
 if(stage>=1)alert('İkinci mesaj hazırlandı. WhatsApp ekranında Google yorum mesajını ayrıca göndermek için Gönder düğmesine basın.');
 window.location.href=waUrl;
}

function servicePdfDocument(x){
let company=db.settings.company||'TERMOVEX.PRO',phone=x.phone||'',device=[x.device,x.brand,x.model].filter(Boolean).join(' · '),date=x.date||'-',address=x.address||'-',work=x.workDone||x.appointmentNote||'-',amount=money(x.total||x.fee||0);
return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TERMOVEX Teknik Servis Formu</title><style>
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#edf3f8;color:#1d2c38;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:11px}.page{width:100%;background:#edf3f8}.top{background:#1c2d3b;color:#fff;padding:10px 14px;display:flex;align-items:center;gap:11px;min-height:76px;border-radius:12px 12px 0 0}.logo{width:76px;height:76px;object-fit:contain;border-radius:12px;background:#fff;padding:2px;flex:0 0 auto}.brand{font-size:25px;font-weight:850;letter-spacing:.5px;line-height:1.15}.brand small{display:block;color:#d2dce3;font-size:12px;font-weight:500;letter-spacing:.1px;margin-top:5px}.body{padding:11px 14px 10px;background:#edf3f8}h1{font-size:20px;margin:1px 0 9px;font-weight:800;color:#1d2c38}.panel{background:#fff;border:1px solid #dce5eb;border-radius:11px;padding:10px 12px;margin:0 0 8px;box-shadow:0 2px 7px #24394a0a;break-inside:avoid}h2{font-size:14px;margin:0 0 7px;font-weight:800;color:#1d2c38}.grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}.field{background:#f9fbfd;border:1px solid #e2eaf0;border-radius:8px;padding:7px 9px;min-height:42px;overflow-wrap:anywhere}.field.full{grid-column:1/-1}.label{display:block;font-size:9px;font-weight:750;color:#6f7c84;margin-bottom:3px}.value{font-size:11px;font-weight:650;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.45}.work{white-space:pre-wrap;min-height:48px;line-height:1.4;font-size:11px}.amount{font-size:19px;font-weight:850;color:#1c2d3b}.signature{width:min(45%,280px);height:58px;background:#fff;border:1px dashed #b8c7d1;border-radius:9px;display:flex;align-items:center;justify-content:center;padding:7px}.signature img{max-width:100%;max-height:48px;object-fit:contain}.signrow{display:flex;gap:14px;margin-top:13px}.signline{flex:1;border-top:1px solid #aab7c1;text-align:center;padding-top:7px;color:#6f7c84;font-size:10px}.foot{border-top:1px solid #dce5eb;margin-top:8px;padding-top:6px;text-align:center;color:#6f7c84;font-size:9px}@media print{html,body,.page,.body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}

.accounting-accordion{padding:0!important;overflow:hidden;margin-bottom:12px}.accounting-accordion>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px;cursor:pointer;font-weight:800;color:#172f55}.accounting-accordion>summary::-webkit-details-marker{display:none}.accounting-accordion>summary:after{content:'＋';font-size:18px;color:#b38a22}.accounting-accordion[open]>summary:after{content:'－'}.accounting-accordion>summary strong{margin-left:auto;color:#172f55;white-space:nowrap}.accounting-accordion-body{padding:0 16px 16px}.accounting-accordion-body h3{margin:18px 0 10px;color:#172f55}.accounting-entry-form{padding-top:4px}.accounting-movement-list .item{gap:10px}.accounting-stats{margin-bottom:14px}.accounting-shortcut-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.accounting-shortcut-grid .btn{white-space:normal}@media(max-width:620px){.accounting-shortcut-grid{grid-template-columns:1fr}.accounting-accordion>summary{padding:14px;font-size:14px}.accounting-accordion-body{padding:0 12px 12px}}

#appLock{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 28%,#294c70 0,#122b48 48%,#091a2d 100%);color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif}#appLock .lock-card{width:min(520px,100%);text-align:center;padding:30px 26px 28px;border:1px solid #ffffff35;border-radius:26px;background:#ffffff12;box-shadow:0 22px 65px #0006;backdrop-filter:blur(8px)}#appLock .lock-logo{display:block;width:min(330px,78vw);height:auto;max-height:290px;object-fit:contain;margin:0 auto 18px;border-radius:18px;background:#fff;padding:8px;box-shadow:0 8px 25px #0004}#appLock h1{font-size:25px;margin:8px 0 7px;color:#fff}#appLock p{margin:0 0 20px;color:#dbe8f4;font-size:14px}#appLock input{display:block;width:100%;height:54px;border:2px solid #d5e3ef;border-radius:13px;padding:0 16px;margin:10px 0;background:#fff;color:#172b40;font-size:19px;text-align:center;letter-spacing:3px;outline:none}#appLock input:focus{border-color:#f0b43b;box-shadow:0 0 0 3px #f0b43b44}#appLock button{width:100%;height:52px;border:0;border-radius:13px;background:#e77c24;color:#fff;font-size:17px;font-weight:800;margin-top:8px}#appLock .lock-error{min-height:22px;margin:12px 0 0;color:#ffd2c8;font-size:13px}@media(max-width:480px){#appLock .lock-card{padding:22px 18px}#appLock .lock-logo{max-height:230px}}
.tvx-stock-filter-grid select:disabled{background:#f1f4f6;color:#97a3ab;cursor:not-allowed;opacity:1}.tvx-selected-product{display:flex;flex-direction:column;gap:5px;padding:14px 16px;margin:8px 0 14px;border:1px solid #dce6ed;border-left:4px solid #2c6a88;border-radius:12px;background:#f7fafc}.tvx-selected-product span{font-size:11px;color:#6b7d89;font-weight:700}.tvx-selected-product strong{font-size:17px;color:#183b55}.tvx-selection-empty{min-height:155px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:22px;border:1px dashed #cbd8e1;border-radius:13px;background:#f8fafc;color:#647683}.tvx-selection-icon{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#e8f0f5;color:#285c79;font-size:27px}.tvx-selection-empty strong{font-size:15px;color:#294d65}.tvx-selection-empty span{max-width:430px;font-size:12px;line-height:1.5}.tvx-supplier-table td:last-child{white-space:nowrap}.tvx-supplier-table td:last-child .btn{margin:2px 0}</style></head><body><main class="page"><header class="top"><img class="logo" src="termovex-site-logo.png" alt="TERMOVEX"><div class="brand">${esc(company)}<small>Kombi · Klima · Teknik Servis</small></div></header><div class="body"><h1>Teknik Servis Formu</h1>
<section class="panel"><h2>Müşteri Bilgileri</h2><div class="grid"><div class="field"><span class="label">Müşteri adı soyadı</span><div class="value">${esc(x.customer||'-')}</div></div><div class="field"><span class="label">Telefon</span><div class="value">${esc(phone||'-')}</div></div><div class="field full"><span class="label">Servis adresi</span><div class="value">${esc(address)}</div></div></div></section>
<section class="panel"><h2>Cihaz ve Servis Bilgileri</h2><div class="grid"><div class="field"><span class="label">Cihaz / Marka / Model</span><div class="value">${esc(device||'-')}</div></div><div class="field"><span class="label">Servis tarihi</span><div class="value">${esc(date)}</div></div><div class="field"><span class="label">Atanan teknisyen</span><div class="value">${esc(x.technician||'Atanmadı')}</div></div><div class="field"><span class="label">Servis numarası</span><div class="value">${esc(x.id||'-')}</div></div></div></section>
<section class="panel"><h2>Yapılan İşlemler</h2><div class="work">${esc(work)}</div></section><section class="panel"><h2>Servis Ücreti</h2><div class="amount">${esc(amount)}</div></section><section class="panel"><h2>Müşteri Onayı ve İmza</h2><div class="signature">${x.signature?`<img src="${x.signature}" alt="Müşteri imzası">`:'<span style="color:#9aa6b2">Müşteri imzası</span>'}</div><div class="signrow"><div class="signline">Müşteri imzası</div><div class="signline">Teknisyen imzası</div></div></section><footer class="foot">Bu form TERMOVEX.PRO teknik servis yönetim sistemi tarafından oluşturulmuştur.</footer></div></main></body></html>`;
}function serviceDetailHtml(i){let x=db.services[i];if(!x)return '';let printable=servicePdfDocument(x);return `<div class="panel" id="serviceDetailPanel"><div class="summary-heading"><h2>Teknik Servis Formu · ${esc(x.customer||'')}</h2><button class="btn light" onclick="selectedServiceView=null;render()">Kapat</button></div><iframe title="Teknik Servis Formu Önizleme" srcdoc="${esc(printable)}" style="display:block;width:100%;height:1120px;border:1px solid #dce5eb;border-radius:12px;background:#fff"></iframe><div class="actions" style="margin-top:14px"><button class="btn" style="background:#2781c5;color:#fff" onclick="printServiceForm(${i})">Formu Yazdır</button><button class="btn gold" onclick="shareServiceInstagram(${i})">PDF olarak gönder</button></div></div>`}function viewService(i){selectedServiceView=i;render();document.getElementById('serviceDetailPanel')?.scrollIntoView({behavior:'smooth',block:'start'})}function printServiceForm(i=selectedServiceView){let x=db.services[i];if(!x)return;let html=servicePdfDocument(x),w=window.open('','_blank');if(!w){alert('Yazdırma penceresi açılamadı.');return}w.document.open();w.document.write(html);w.document.close();w.onload=()=>{w.focus();w.print()}}function shareServiceWhatsApp(i){let x=db.services[i];if(!x)return;let phone=(x.phone||db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===(x.customer||'').trim().toLocaleLowerCase('tr'))?.phone||'').replace(/\D/g,'');if(phone.startsWith('0'))phone='90'+phone.slice(1);else if(phone.startsWith('5'))phone='90'+phone;if(phone.length<10){alert('Bu servis kaydında geçerli müşteri telefonu bulunamadı.');return}let html=servicePdfDocument(x);if(window.TermovexNative?.createServicePdf){TermovexNative.createServicePdf(html,phone);return}let w=window.open('','_blank');if(w){w.document.write(html);w.document.close();w.focus();w.print()}let msg='Termovex-Pro teknik servis formunuz PDF olarak hazırlandı. Lütfen oluşturulan PDF dosyasını bu WhatsApp sohbetine ekleyin.';window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg),'_blank')}
function shareServiceInstagram(i){let x=db.services[i];if(!x)return;let customer=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr')===(x.customer||'').trim().toLocaleLowerCase('tr'));let phone=(x.phone||customer?.phone||'').replace(/\D/g,'');if(phone.startsWith('0'))phone='90'+phone.slice(1);else if(phone.startsWith('5'))phone='90'+phone;if(phone.length<10){alert('Bu servis kaydında geçerli müşteri telefonu bulunamadı. Önce müşteri telefonunu kontrol edin.');return}let html=servicePdfDocument(x);if(window.TermovexNative?.createServicePdf){TermovexNative.createServicePdf(html,phone);return}alert('PDF dosyasını doğrudan WhatsApp üzerinden göndermek için Termovex-Pro Android uygulamasını kullanın.')}
function editService(i){let x=db.services[i];if(!x)return;let customer=prompt('Müşteri',x.customer||'');if(customer===null)return;let device=prompt('Cihaz türü',x.device||'Kombi');if(device===null)return;let brand=prompt('Marka',x.brand||'');if(brand===null)return;let model=prompt('Model',x.model||'');if(model===null)return;let date=prompt('Servis tarihi (YYYY-AA-GG)',x.date||'');if(date===null)return;let fee=prompt('Servis ücreti (KDV hariç)',String(x.fee??0));if(fee===null)return;let technician=prompt('Atanan personel',x.technician||'Atanmadı');if(technician===null)return;let workDone=prompt('Yapılan işlemler',x.workDone||'');if(workDone===null)return;let vat=confirm('Bu servis ücretine KDV uygulansın mı?');let n=Number(fee);if(!Number.isFinite(n)||n<0){alert('Geçerli bir ücret girin.');return}Object.assign(x,{customer,device,brand,model,date,fee:n,vatApplied:vat,total:Math.round(n*(vat?1+vatRate()/100:1)*100)/100,technician,workDone,detail:money(n*(vat?1+vatRate()/100:1))});save()}
function ensureAppointmentCustomer(name,phone,address,province='',district=''){let clean=(name||'').trim();if(!clean)return null;let norm=v=>(v||'').trim().toLocaleLowerCase('tr'),existing=db.customers.find(c=>norm(c.name)===norm(clean)||(phone&&norm((c.phone||'').replace(/\D/g,''))===norm(phone.replace(/\D/g,''))));if(existing){if(phone&&!existing.phone)existing.phone=phone;if(address&&!existing.address)existing.address=address;if(province&&!existing.province)existing.province=province;if(district&&!existing.district)existing.district=district;if(!existing.id)existing.id=newCustomerId();if(!existing.registrationDate)existing.registrationDate=syncedNow().toISOString();return existing}let customer={id:newCustomerId(),registrationDate:syncedNow().toISOString(),name:clean,phone:phone||'',email:'',province:province||'',district:district||'',address:address||'',detail:'Randevu oluşturulurken otomatik müşteri kaydı'};db.customers.unshift(customer);return customer}function calculateAppointmentVat(){let f=document.getElementById('appointmentForm');if(!f)return;let amount=Number(f.elements.amount.value)||0,applied=f.elements.vatApplied.checked,rate=applied?20:0,total=Math.round(amount*(1+rate/100)*100)/100;f.elements.vatAmount.value=total.toFixed(2);let out=document.getElementById('appointmentVatResult');if(out)out.textContent=(applied?'%20 KDV dahil: ':'KDV uygulanmadı: ')+money(total)}function updateAppointmentDeviceOptions(){let f=document.getElementById('appointmentForm');if(!f)return;let d=f.elements.serviceType.value,b=f.elements.brand,m=f.elements.model,oldB=b.value,oldM=m.value,cfg=serviceDeviceList(d),brands=cfg.brands||[];b.innerHTML='<option value="">Marka seçin</option>'+brands.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');if(brands.includes(oldB))b.value=oldB;updateAppointmentBrandModels();if(oldM&&[...m.options].some(o=>o.value===oldM))m.value=oldM}function updateAppointmentBrandModels(){let f=document.getElementById('appointmentForm');if(!f)return;let d=f.elements.serviceType.value,b=f.elements.brand.value,m=f.elements.model,old=m.value,models=serviceModelsFor(d,b);m.innerHTML='<option value="">Model seçin</option>'+models.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'<option value="Diğer">Diğer</option>';if(models.includes(old)||old==='Diğer')m.value=old}const TVX_ISTANBUL_DISTRICTS=['Adalar','Arnavutköy','Ataşehir','Avcılar','Bağcılar','Bahçelievler','Bakırköy','Başakşehir','Bayrampaşa','Beşiktaş','Beykoz','Beylikdüzü','Beyoğlu','Büyükçekmece','Çatalca','Çekmeköy','Esenler','Esenyurt','Eyüpsultan','Fatih','Gaziosmanpaşa','Güngören','Kadıköy','Kağıthane','Kartal','Küçükçekmece','Maltepe','Pendik','Sancaktepe','Sarıyer','Şile','Silivri','Şişli','Sultanbeyli','Sultangazi','Tuzla','Ümraniye','Üsküdar','Zeytinburnu'];
function tvxLocationKey(v){return String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i')}
function tvxUniqueLocationNames(values){const map=new Map();(values||[]).forEach(value=>{const label=String(value||'').trim();if(!label)return;const key=tvxLocationKey(label);if(!map.has(key))map.set(key,label)});return [...map.values()].sort((a,b)=>a.localeCompare(b,'tr-TR'))}
function tvxCanonicalProvince(value){const raw=String(value||'').trim();if(!raw)return '';return TR_PROVINCES.find(p=>tvxLocationKey(p)===tvxLocationKey(raw))||raw}
function appointmentProvinceOptions(){const saved=(db.customers||[]).map(c=>c.province).filter(Boolean);if(!saved.length)return [...TR_PROVINCES];const map=new Map();saved.forEach(value=>{const name=tvxCanonicalProvince(value),key=tvxLocationKey(name);if(!map.has(key))map.set(key,name)});return [...map.values()].sort((a,b)=>a.localeCompare(b,'tr-TR'))}
function tvxSavedDistrictsForProvince(province){return (db.customers||[]).filter(c=>tvxLocationKey(c.province)===tvxLocationKey(province)).map(c=>c.district).filter(Boolean)}
async function updateAppointmentDistrictOptions(selected=''){
 let f=document.getElementById('appointmentForm');if(!f)return;let province=f.elements.province?.value||'',sel=f.elements.district;if(!sel)return;
 sel.disabled=true;sel.required=false;sel.innerHTML='<option value="">'+(province?'İlçeler yükleniyor…':'Önce il seçin')+'</option>';
 if(!province)return;
 const requestedProvince=province,provinceKey=tvxLocationKey(province);let districts=[];
 try{
   let cached=Object.entries(customerDistrictCache||{}).find(([key])=>tvxLocationKey(key)===provinceKey)?.[1];
   if(Array.isArray(cached)&&cached.length)districts=cached.slice();
   if(!districts.length){
     const provinceId=await getCustomerProvinceId(province);
     const response=await fetch('https://api.turkiyeapi.dev/v2/provinces/'+provinceId+'/districts?limit=1000&fields=id,name,provinceId',{cache:'force-cache'});
     if(!response.ok)throw Error('İlçe servisi yanıt vermedi');
     const json=await response.json();districts=(Array.isArray(json.data)?json.data:[]).map(row=>row.name).filter(Boolean);
   }
 }catch(error){console.warn('Randevu ilçe listesi API üzerinden alınamadı:',error)}
 if(!f.elements.province||f.elements.province.value!==requestedProvince)return;
 districts=[...districts,...tvxSavedDistrictsForProvince(province)];
 if(provinceKey===tvxLocationKey('İstanbul'))districts=[...districts,...TVX_ISTANBUL_DISTRICTS];
 districts=tvxUniqueLocationNames(districts);
 if(!districts.length){sel.innerHTML='<option value="">İlçe listesi bulunamadı</option>';sel.disabled=true;return}
 customerDistrictCache[province]=districts.slice();
 sel.innerHTML='<option value="">İlçe seçin</option>'+districts.map(name=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join('');
 sel.disabled=false;sel.required=true;
 if(selected){const match=districts.find(name=>tvxLocationKey(name)===tvxLocationKey(selected));if(match)sel.value=match}
}function appointmentAddressText(x){return [x.address,x.district,x.province].filter(Boolean).join(' · ')}function addAppointment(e){e.preventDefault();let f=e.target,customerName=get(f,'customer'),phone=get(f,'phone'),address=get(f,'address'),province=get(f,'province'),district=get(f,'district'),amount=Number(get(f,'amount'))||0,vatApplied=f.elements.vatApplied.checked,vatAmount=Number(get(f,'vatAmount'))||Math.round(amount*(vatApplied?1.2:1)*100)/100;if(province&&!district){alert('Seçtiğiniz il için kayıtlı ilçelerden birini seçin.');return}ensureAppointmentCustomer(customerName,phone,address,province,district);add('appointments',{customer:customerName,phone,address,province,district,serviceType:get(f,'serviceType'),brand:get(f,'brand'),model:get(f,'model'),title:get(f,'title'),date:get(f,'date')+'T'+(get(f,'time')||'00:00'),amount,vatAmount,vatApplied,note:get(f,'note'),detail:[address,district,province].filter(Boolean).join(' · '),technician:(db.staff.find(x=>x.name===get(f,'technician'))?.name)||'Atanmadı'});staffAssignmentTarget=''}function postStaffJob(source,job,amount){let technician=(job.technician||'').trim(),value=Math.round((Number(amount)||0)*100)/100;if(!technician||technician==='Atanmadı'||value<=0||job.accountingProcessed)return;let staff=db.staff.find(x=>(x.name||'').trim().toLocaleLowerCase('tr')===technician.toLocaleLowerCase('tr')),workType=staff?.workType||'Taşeron';if(workType!=='Taşeron')return;let businessShare=Math.round(value*50)/100,staffShare=Math.round((value-businessShare)*100)/100,date=(job.date||syncedNow().toISOString().slice(0,10)).slice(0,10),key=source+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),description=(job.customer||'Müşteri')+' · '+(job.title||job.serviceType||job.device||'Servis işi');job.accountingProcessed=true;job.accountingKey=key;db.transactions.push({type:'Gelir',title:'Taşeron iş TERMOVEX payı (%50) - '+description,amount:businessShare,date,name:technician,detail:'Taşeron işinden TERMOVEX payı',sourceKey:key,workType:'Taşeron'});db.transactions.push({type:'Gider',title:'Taşeron usta hakedişi (%50) - '+description,amount:staffShare,date,name:technician,detail:'Taşeron usta payı',sourceKey:key,workType:'Taşeron'});db.staffAccounts.push({key,source,technician,description,date,total:value,businessShare,staffShare,receivedAmount:0,receivedAt:'',type:'Taşeron Hakedişi',workType:'Taşeron'});}
function staffReceivableAmount(account){return Math.max(0,(Number(account.businessShare)||0)-(Number(account.receivedAmount)||0))}function markStaffPaymentReceived(i){let account=db.staffAccounts[i];if(!account)return;let due=staffReceivableAmount(account);if(due<=0){alert('Bu işin TERMOVEX payı zaten tahsil edilmiş.');return}if(!confirm((account.technician||'Usta')+' tarafından gönderilen '+money(due)+' tutarındaki ödeme alındı olarak işaretlensin mi?'))return;account.receivedAmount=(Number(account.receivedAmount)||0)+due;account.receivedAt=localDateKey(syncedNow());save();alert('Ödeme alındı olarak kaydedildi. Bu tutar ikinci kez gelir yazılmadı; yalnızca tahsilat durumu güncellendi.')}function staffReceivablesHtml(){let accounts=db.staffAccounts||[],rows=accounts.map((x,i)=>({x,i,due:staffReceivableAmount(x)})).filter(r=>r.due>0).sort((a,b)=>(a.x.technician||'').localeCompare(b.x.technician||'','tr-TR')||(b.x.date||'').localeCompare(a.x.date||'')),collected=accounts.map((x,i)=>({x,i,received:Math.min(Number(x.receivedAmount)||0,Number(x.businessShare)||0)})).filter(r=>r.received>0).sort((a,b)=>(b.x.receivedAt||'').localeCompare(a.x.receivedAt||'')),total=rows.reduce((n,r)=>n+r.due,0),paid=collected.reduce((n,r)=>n+r.received,0),grouped=[...new Set(rows.map(r=>r.x.technician||'İsimsiz usta'))];return `<div class="panel"><h2>Ustadan Alacaklar</h2><p class="muted">Taşeron işlerinde iş tutarının %50'si TERMOVEX payıdır. Usta bu tutarı gönderdiğinde ilgili işte “Ödeme Alındı” düğmesini kullan. Bu işaretleme mevcut geliri tekrar kaydetmez.</p><div class="stats"><div class="stat"><span>Bekleyen tahsilat</span><b style="color:#b36b12">${money(total)}</b></div><div class="stat"><span>Daha önce tahsil edilen</span><b style="color:#16834a">${money(paid)}</b></div><div class="stat"><span>Ödeme beklenen usta</span><b>${grouped.length}</b></div></div><h3>Bekleyen ödemeler</h3>${rows.length?`<div class="list">${grouped.map(name=>{let person=rows.filter(r=>(r.x.technician||'İsimsiz usta')===name),balance=person.reduce((n,r)=>n+r.due,0);return `<div class="item"><div style="width:100%"><div class="actions" style="justify-content:space-between"><strong>${esc(name)}</strong><b style="color:#b36b12">${money(balance)} alacak</b></div>${person.map(r=>`<div class="item" style="margin-top:8px;background:#f8fafc"><div><strong>${esc(r.x.description||'Servis işi')}</strong><div class="sub">${esc(r.x.date||'')} · İş tutarı: ${money(r.x.total)} · TERMOVEX payı: ${money(r.x.businessShare)} · Bekleyen: ${money(r.due)}</div></div><button class="btn done" type="button" onclick="markStaffPaymentReceived(${r.i})">Ödeme Alındı</button></div>`).join('')}</div></div>`}).join('')}</div>`:'<div class="empty">Ustalardan bekleyen bir ödeme bulunmuyor.</div>'}${collected.length?`<h3>Tahsil edilen ödemeler</h3><div class="list">${collected.map(r=>`<div class="item"><div><strong>${esc(r.x.technician||'İsimsiz usta')} · ${esc(r.x.description||'Servis işi')}</strong><div class="sub">Ödeme alındı: ${esc(r.x.receivedAt||'Tarih yok')} · Tahsil edilen: ${money(r.received)}</div></div><span class="badge" style="color:#16834a">Ödeme alındı</span></div>`).join('')}</div>`:''}</div>`}function openStaffAccount(i){selectedStaffAccount=i;render()}function staffAccountHtml(i){let staff=db.staff[i],entries=db.staffAccounts.filter(x=>x.technician===staff.name).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),balance=entries.reduce((sum,x)=>sum+(Number(x.staffShare)||0),0),totalWork=entries.reduce((sum,x)=>sum+(Number(x.total)||0),0);return `<div class="panel"><div class="actions" style="justify-content:space-between"><h2>${esc(staff.name)} · Cari Hesap</h2><button class="btn light" onclick="selectedStaffAccount=null;render()">Kapat</button></div><div class="stats"><div class="stat"><span>Toplam iş tutarı</span><b>${money(totalWork)}</b></div><div class="stat"><span>Usta hakedişi (%50)</span><b>${money(balance)}</b></div><div class="stat"><span>İş sayısı</span><b>${entries.length}</b></div></div><h3>Hesap hareketleri</h3>${entries.length?`<div class="list">${entries.map(x=>`<div class="item"><div><strong>${esc(x.description||'Servis işi')}</strong><div class="sub">${esc(x.date||'')} · Toplam iş: ${money(x.total)} · İşletme payı: ${money(x.businessShare)}</div></div><b style="color:#a66a00">+ ${money(x.staffShare)}</b></div>`).join('')}</div>`:'<div class="empty">Bu ustaya henüz hakediş işlenmedi.</div>'}</div>`}
function addStaff(e){e.preventDefault();let f=e.target,chosen=[...f.querySelectorAll('input[name=expertiseOption]:checked')].map(x=>x.value),other=get(f,'expertiseOther');if(other)chosen.push(other);add('staff',{name:get(f,'name'),phone:get(f,'phone'),workType:get(f,'workType')||'Taşeron',expertise:[...new Set(chosen)].join(', '),branch:''})}function editStaff(i){let x=db.staff[i];if(!x)return;document.getElementById('tvxStaffEditModal')?.remove();let modal=document.createElement('div');modal.id='tvxStaffEditModal';modal.className='tvx-modal-backdrop';modal.innerHTML=`<section class="tvx-staff-edit-dialog"><header><div><span class="tvx-modal-kicker">PERSONEL YÖNETİMİ</span><h2>Usta Bilgilerini Düzenle</h2><p>Personel bilgilerini güncelleyin.</p></div><button type="button" class="tvx-modal-close" onclick="closeStaffEdit()">×</button></header><form onsubmit="saveStaffEdit(event,${i})"><div class="tvx-edit-grid"><div class="field"><label>Adı Soyadı</label><input name="name" value="${esc(x.name||'')}" required></div><div class="field"><label>Telefon</label><input name="phone" type="tel" value="${esc(x.phone||'')}" placeholder="05XX XXX XX XX"></div><div class="field"><label>Uzmanlık Alanları</label><input name="expertise" value="${esc(x.expertise||'')}" placeholder="Kombi, Klima, Elektrik"></div><div class="field"><label>Çalışma Şekli</label><select name="workType"><option value="Taşeron" ${(x.workType||'Taşeron')==='Taşeron'?'selected':''}>Taşeron</option><option value="Personel" ${x.workType==='Personel'?'selected':''}>Personel</option></select></div></div><footer><button type="button" class="btn light" onclick="closeStaffEdit()">Vazgeç</button><button type="submit" class="btn">Değişiklikleri Kaydet</button></footer></form></section>`;document.body.appendChild(modal);modal.addEventListener('click',e=>{if(e.target===modal)closeStaffEdit()})}
function closeStaffEdit(){document.getElementById('tvxStaffEditModal')?.remove()}
function saveStaffEdit(e,i){e.preventDefault();let x=db.staff[i];if(!x)return;let f=e.target,oldName=x.name||'',name=f.elements.name.value.trim(),phone=f.elements.phone.value.trim(),expertise=f.elements.expertise.value.trim(),workType=f.elements.workType.value;if(!name){alert('Usta adı boş olamaz.');return}Object.assign(x,{name,phone,expertise,workType,branch:''});if(name!==oldName){['appointments','services'].forEach(k=>(db[k]||[]).forEach(j=>{if(j.technician===oldName)j.technician=name}));(db.staffAccounts||[]).forEach(j=>{if(j.technician===oldName)j.technician=name});(db.transactions||[]).forEach(j=>{if(j.name===oldName)j.name=name})}closeStaffEdit();save();render()}function assignAppointmentToStaff(i){staffAssignmentTarget=db.staff[i]?.name||'';page='Randevular';query='';render();document.getElementById('appointmentForm')?.scrollIntoView({behavior:'smooth',block:'start'})}function staffAssignmentSelect(){let staff=db.staff.filter(x=>(x.name||'').trim());let selected=staff.some(x=>x.name===staffAssignmentTarget)?staffAssignmentTarget:'Atanmadı';return `<div class="field"><label>Usta / Teknisyen Ata</label><select name="technician"><option value="Atanmadı" ${selected==='Atanmadı'?'selected':''}>Atanmadı</option>${staff.map(x=>`<option value="${esc(x.name)}" ${x.name===selected?'selected':''}>${esc(x.name)}${x.expertise?' · '+esc(x.expertise):''}${x.phone?' · '+esc(x.phone):''}</option>`).join('')}</select>${staff.length?'':'<small class="muted">Henüz kayıtlı usta/teknisyen yok. Önce Personel sayfasından kayıt ekleyin.</small>'}</div>`}function stockOptions(device,kind){let key='stock'+device+kind,defaults=device==='Kombi'?(kind==='Brands'?['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Viessmann','Diğer']:['Premix','Yoğuşmalı','Hermetik','Diğer']):device==='Klima'?(kind==='Brands'?['Arçelik','Beko','Daikin','Mitsubishi','Bosch','Vestel','Diğer']:['Inverter','Duvar tipi','Salon tipi','Kaset tipi','Multi split','Diğer']):['Diğer'];if(kind==='Brands'){const configured=settingOptions(key,defaults),norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i'),saved=[...(db.stock||[]),...(db.spareParts||[]),...(db.supplierPriceCatalog||[])].filter(x=>norm(x.device)===norm(device)).map(x=>String(x.brand||'').trim()).filter(Boolean);return [...new Set([...configured,...saved])].sort((a,b)=>a.localeCompare(b,'tr-TR'));}return settingOptions(key,defaults)}
// Model seçeneklerini yalnızca seçilen cihaz + markanın kendi kayıtlarından veya marka-model eşlemesinden al.
function stockModelsFor(device,brand){if(!device||!brand)return [];const norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i');const cfg=serviceDeviceList(device),rows=cfg.mapping?(db.settings[cfg.mapping]||[]):[],prefix=norm(brand)+':',line=rows.find(x=>norm(String(x).split(':')[0])===norm(brand));if(line){const vals=String(line).slice(String(line).indexOf(':')+1).split(/[,;|]/).map(x=>x.trim()).filter(Boolean);if(vals.length)return [...new Set(vals)].sort((a,b)=>a.localeCompare(b,'tr-TR'));}const records=[...(db.stock||[]),...(db.spareParts||[]),...(db.supplierPriceCatalog||[])].filter(x=>norm(x.device)===norm(device)&&norm(x.brand)===norm(brand)).map(x=>String(x.model||'').trim()).filter(x=>x&&!['genel','diğer'].includes(norm(x)));return [...new Set(records)].sort((a,b)=>a.localeCompare(b,'tr-TR'));}
function stockCategoryOptions(device){let defaults=device==='Kombi'?['Ana eşanjör','Pompa','Fan motoru','Üç yollu vana','Elektronik kart','Sensör','Genleşme tankı','Diğer']:['Kompresör','Fan motoru','Elektronik kart','Sensör','Drenaj pompası','Filtre','Kumanda','Diğer'];return settingOptions('stock'+device+'Categories',settingOptions('stockCategories',defaults)).map(x=>`<option>${esc(x)}</option>`).join('')}
function stockProductNames(device,brand,model){if(!device||!brand||!model)return [];const rows=[...(db.supplierPriceCatalog||[]),...(db.spareParts||[]),...(db.stock||[])].filter(x=>x.device===device&&x.brand===brand&&x.model===model);const names=rows.map(x=>String(x.category||x.name||'').trim()).filter(Boolean).map(x=>x.replace(/^.*?\s+(Kombi|Klima)\s+/i,'').trim());(window.kpmPartCategories||[]).forEach(x=>names.push(x.name));return [...new Set(names)].sort((a,b)=>a.localeCompare(b,'tr-TR'));}
function stockProductSelectHtml(device,brand,model,selected=''){const names=stockProductNames(device,brand,model);return '<option value="">'+(device&&brand&&model?'Ürün seçin':'Önce cihaz, marka ve model seçin')+'</option>'+names.map(n=>`<option value="${esc(n)}" ${n===selected?'selected':''}>${esc(n)}</option>`).join('');}
function stockModelChanged(){const f=document.querySelector('.stock-form');if(!f)return;const model=f.elements.namedItem('model')?.value||'',brand=f.elements.namedItem('brand')?.value||'',device=f.elements.namedItem('device')?.value||'',name=f.elements.namedItem('name');if(name)name.innerHTML=stockProductSelectHtml(device,brand,model); }function stockDeviceChanged(device){window.stockDevice=device;window.stockBrand='';let f=document.querySelector('.stock-form');if(!f)return;let brand=f.elements.namedItem('brand'),model=f.elements.namedItem('model'),category=document.getElementById('stockCategory');if(brand){brand.innerHTML='<option value="">Marka seçin</option>'+stockOptions(device,'Brands').map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');brand.value=''}if(model){model.innerHTML='<option value="">Önce marka seçin</option><option value="Diğer">Diğer</option>';model.disabled=true}if(category)category.innerHTML=stockCategoryOptions(device);stockModelChanged()}function stockBrandChanged(value){window.stockBrand=value||'';let f=document.querySelector('.stock-form');if(!f)return;let device=f.elements.namedItem('device').value,model=f.elements.namedItem('model'),models=stockModelsFor(device,value);if(model){model.innerHTML='<option value="">'+(value?'Model seçin':'Önce marka seçin')+'</option>'+models.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')+'<option value="Diğer">Diğer</option>';model.disabled=!value}stockModelChanged()}function reportChartSvg(type,labels,values){let total=values.reduce((a,b)=>a+b,0)||1;if(type==='pie'){let colors=['#245b8f','#e0a52b','#2b8a62','#b45a4a','#8263a8','#4c9da8'];let angle=-Math.PI/2,cx=110,cy=100,r=76,paths='',legend='';values.forEach((v,i)=>{let a=v/total*Math.PI*2,b=angle+a,x1=cx+r*Math.cos(angle),y1=cy+r*Math.sin(angle),x2=cx+r*Math.cos(b),y2=cy+r*Math.sin(b);paths+=`<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${a>Math.PI?1:0} 1 ${x2} ${y2} Z" fill="${colors[i%colors.length]}"/>`;legend+=`<div class="chart-legend-item"><i style="background:${colors[i%colors.length]}"></i>${esc(labels[i])}: ${v}</div>`;angle=b});return `<div class="chart-layout"><svg viewBox="0 0 220 200" role="img" aria-label="Pasta grafik">${paths}</svg><div>${legend}</div></div>`}let max=Math.max(1,...values.map(Math.abs)),w=560,h=220,step=w/Math.max(1,values.length),mid=110,svg='';values.forEach((v,i)=>{let x=i*step+step*.5,bar=Math.max(2,Math.abs(v)/max*85),up=v>=0;svg+=`<line x1="${x}" y1="${mid-bar}" x2="${x}" y2="${mid+bar}" stroke="#245b8f" stroke-width="2"/><rect x="${x-7}" y="${up?mid-bar:mid}" width="14" height="${Math.max(3,bar)}" fill="${up?'#2b8a62':'#b45a4a'}"/><text x="${x}" y="205" text-anchor="middle" font-size="10">${esc(labels[i])}</text>`});return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Mum grafik"><line x1="0" y1="${mid}" x2="${w}" y2="${mid}" stroke="#aab7c2"/>${svg}</svg>`}function reportCharts(serviceGroups,stockGroups,periodStart,periodEnd,view){let entries=Object.entries(view==='material'?stockGroups:serviceGroups).filter(x=>x[1]>0),labels=entries.map(x=>x[0]),vals=entries.map(x=>x[1]);let tx=db.transactions.filter(x=>{let d=new Date(x.date||'');return !isNaN(d)&&d>=periodStart&&d<=periodEnd}).sort((a,b)=>(a.date||'').localeCompare(b.date||''));let days={};tx.forEach(x=>{let k=(x.date||'').slice(0,10);days[k]=(days[k]||0)+(x.type==='Gelir'?1:-1)*(Number(x.amount)||0)});let monthly={};Object.entries(days).forEach(([d,v])=>{let k=d.slice(5,7);monthly[k]=(monthly[k]||0)+v});let cLabels=Object.keys(monthly).sort(),cVals=cLabels.map(k=>monthly[k]);let pie=vals.length?reportChartSvg('pie',labels,vals):'<div class="empty">Grafik oluşturmak için hizmet kaydı gerekli.</div>',candle=cVals.length?reportChartSvg('candle',cLabels,cVals):'<div class="empty">Grafik oluşturmak için seçilen dönemde muhasebe hareketi gerekli.</div>';return `<div class="panel report-charts"><div class="summary-heading"><h2>Grafik Raporları</h2><button class="btn gold" onclick="window.print()">Grafikleri / Raporu Yazdır</button></div><div class="grid report-chart-grid"><div class="chart-card"><h3>Mum grafik · Aylık net hareket</h3>${candle}<p class="muted">Gelirler pozitif, giderler negatif net hareket olarak gösterilir.</p></div><div class="chart-card"><h3>Pasta grafik · ${view==='material'?'Malzeme':'Hizmet'} dağılımı</h3>${pie}</div></div></div>`} function renderReports(){let mode=window.reportMode||'month',view=window.reportView||'service',year=Number(window.reportYear)||syncedNow().getFullYear(),month=Number(window.reportMonth)||syncedNow().getMonth()+1,day=window.reportDay||syncedNow().toISOString().slice(0,10);let start,end;if(mode==='day'){start=new Date(day+'T00:00:00');end=new Date(day+'T23:59:59.999')}else if(mode==='month'){start=new Date(year,month-1,1);end=new Date(year,month,0,23,59,59,999)}else if(mode==='six'){start=new Date(year,0,1);end=new Date(year,5,30,23,59,59,999)}else{start=new Date(year,0,1);end=new Date(year,11,31,23,59,59,999)}let inRange=x=>{let raw=x.date||x.createdAt||'';if(!raw)return false;let d=new Date(raw);return !isNaN(d)&&d>=start&&d<=end};let serviceRecords=db.services.map(x=>({...x,_kind:'service'})).filter(inRange);let reportCategories=window.tvxServiceCategoryCatalog||[
  {key:'petek',label:'Petek Temizliği'},
  {key:'kombi-service',label:'Kombi Hizmeti'},
  {key:'kombi-maintenance',label:'Kombi Bakımı'},
  {key:'kombi-install',label:'Kombi Montaj'},
  {key:'kombi-remove',label:'Kombi Söküm'},
  {key:'klima-service',label:'Klima Hizmeti'},
  {key:'klima-maintenance',label:'Klima Bakımı'},
  {key:'gas-fill',label:'Gaz Dolumu'},
  {key:'klima-install',label:'Klima Montaj'},
  {key:'klima-remove',label:'Klima Söküm'}
];let serviceGroups={};reportCategories.forEach(c=>serviceGroups[c.label]=0);serviceRecords.forEach(x=>{let category=window.tvxGetServiceCategory?window.tvxGetServiceCategory(x):null;let match=category&&reportCategories.find(c=>c.key===category.key);if(match)serviceGroups[match.label]=(serviceGroups[match.label]||0)+1});let categorizedServiceCount=Object.values(serviceGroups).reduce((a,b)=>a+b,0);let categorizedTypes=Object.values(serviceGroups).filter(n=>n>0).length;let serviceRows=reportCategories.map(c=>`<article class="tvx-service-count-card ${c.key==='petek'?'is-petek':''}"><span class="tvx-service-count-label">${esc(c.label)}</span><strong>${serviceGroups[c.label]||0}</strong><small>kayıtlı hizmet</small></article>`).join('');let stockRecords=db.stock.filter(inRange),stockGroups={};stockRecords.forEach(x=>{let k=x.name||x.category||'Malzeme';stockGroups[k]=(stockGroups[k]||0)+(Number(x.qty)||1)});let stockRows=Object.entries(stockGroups).sort((a,b)=>b[1]-a[1]).map(([n,c])=>`<div class="item"><strong>${esc(n)}</strong><b>${c} adet</b></div>`).join('');let spareCatalog=db.spareParts,oldUndated=db.stock.filter(x=>!x.date&&!x.createdAt).length;let periodLabel=mode==='day'?new Date(day+'T00:00:00').toLocaleDateString('tr-TR'):mode==='month'?new Date(year,month-1,1).toLocaleDateString('tr-TR',{month:'long',year:'numeric'}):mode==='six'?year+' · İlk 6 ay':year+' · Yıllık';let controls=`<div class="summary-heading"><h2>Hizmet Raporları</h2><div class="actions"><button class="btn ${view==='service'?'gold':'light'}" onclick="reportView='service';render()">Hizmet Raporu</button><button class="btn ${view==='material'?'gold':'light'}" onclick="reportView='material';render()">Malzeme Raporları</button></div></div><div class="actions report-filters"><button class="btn ${mode==='day'?'gold':'light'}" onclick="reportMode='day';render()">Günlük</button><button class="btn ${mode==='month'?'gold':'light'}" onclick="reportMode='month';render()">Aylık</button><button class="btn ${mode==='six'?'gold':'light'}" onclick="reportMode='six';render()">6 aylık</button><button class="btn ${mode==='year'?'gold':'light'}" onclick="reportMode='year';render()">Yıllık</button></div>${mode==='day'?`<div class="field" style="max-width:240px"><label>Gün seçin</label><input type="date" value="${esc(day)}" onchange="reportDay=this.value;render()"></div>`:`<div class="actions" style="align-items:end"><div class="field" style="min-width:120px"><label>Rapor yılı</label><select onchange="reportYear=Number(this.value);render()">${Array.from({length:16},(_,i)=>2025+i).map(y=>`<option value="${y}" ${year===y?'selected':''}>${y}</option>`).join('')}</select></div>${mode==='month'?`<div class="field" style="min-width:150px"><label>Ay seçin</label><select onchange="reportMonth=Number(this.value);render()">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${month===i+1?'selected':''}>${new Date(2025,i,1).toLocaleDateString('tr-TR',{month:'long'})}</option>`).join('')}</select></div>`:''}</div>`}<p class="muted">${esc(periodLabel)}</p>`;let body=view==='service'?`<div class="stats"><div class="stat"><span>Toplam hizmet</span><b>${serviceRecords.length}</b></div><div class="stat"><span>Farklı hizmet türü</span><b>${categorizedTypes}</b></div></div><h3>Yapılan Hizmetler</h3><p class="muted">Seçilen dönemde kaydedilen teknik servis formlarına göre otomatik hesaplanır.</p><div class="tvx-service-count-grid tvx-report-service-grid">${serviceRows}</div>${categorizedServiceCount===0?'<div class="empty">Seçilen dönemde hizmet kaydı bulunamadı.</div>':''}`:`<div class="stats"><div class="stat"><span>Malzeme giriş kaydı</span><b>${stockRecords.length}</b></div><div class="stat"><span>Toplam malzeme adedi</span><b>${stockRecords.reduce((n,x)=>n+(Number(x.qty)||1),0)}</b></div><div class="stat"><span>Yedek parça kataloğu</span><b>${spareCatalog.length}</b></div></div><h3>Malzeme türlerine göre sıralama</h3>${stockRows?`<div class="list">${stockRows}</div>`:'<div class="empty">Seçilen dönemde tarihli malzeme giriş kaydı bulunamadı.</div>'}<p class="muted">Yedek parça kataloğunda ${spareCatalog.length} kayıt bulunuyor. ${oldUndated?oldUndated+' eski stok kaydında tarih bilgisi bulunmadığı için bu kayıtlar dönem raporuna dahil edilmedi.':''}</p>`;return `<h1>Raporlar</h1><div class="panel">${controls}${body}</div>${reportCharts(serviceGroups,stockGroups,start,end,view)}<div class="panel"><h2>İşletme özeti</h2><p>Müşteri: ${db.customers.length} · Servis: ${db.services.length} · Randevu: ${db.appointments.length} · Stok: ${db.stock.length}</p></div>`}
function updateSupplierSalePrice(i){let x=db.supplierPriceCatalog[i];if(!x)return;let raw=prompt(x.brand+' · '+(x.model||x.name)+' için bizim satış fiyatımızı girin (₺):',x.salePrice?String(x.salePrice).replace('.',','):'');if(raw===null)return;let next=Number(String(raw).replace(/\./g,'').replace(',','.'));if(!Number.isFinite(next)||next<=0){alert('Geçerli ve sıfırdan büyük bir satış fiyatı girin.');return}x.salePrice=next;x.salePriceUpdatedAt=syncedNow().toISOString().slice(0,10);save();alert('Satış fiyatımız kaydedildi.')}function updateSupplierPrice(i){let x=db.supplierPriceCatalog[i];if(!x)return;let raw=prompt(x.brand+' · '+x.model+' için yeni KDV dahil fiyatı girin (₺):',String(x.price).replace('.',','));if(raw===null)return;let next=Number(String(raw).replace(/\./g,'').replace(',','.'));if(!Number.isFinite(next)||next<=0){alert('Geçerli ve sıfırdan büyük bir fiyat girin.');return}let old=Number(x.price)||0;if(old===next){alert('Fiyat değişmedi.');return}db.supplierPriceHistory=db.supplierPriceHistory||[];db.supplierPriceHistory.unshift({sourceKey:x.sourceKey,name:x.name,brand:x.brand,model:x.model,oldPrice:old,newPrice:next,date:syncedNow().toISOString()});x.price=next;x.priceCheckedAt=syncedNow().toISOString().slice(0,10);x.manualPriceUpdate=true;save();alert('Tedarikçi fiyatı güncellendi. Eski ve yeni fiyat geçmişe kaydedildi.');}function updateStockTotal(){let f=document.querySelector('.stock-form');if(!f)return;let price=Number(f.elements.price.value)||0,vat=f.elements.vat.checked;let out=document.getElementById('stockVatTotal');if(out)out.textContent=vat?money(price*1.2):'KDV uygulanmadı'}function addStock(e){e.preventDefault();let f=e.target,price=Number(get(f,'price'))||0,vat=f.elements.vat.checked,total=vat?price*1.2:price;add('stock',{date:syncedNow().toISOString().slice(0,10),name:get(f,'name'),device:get(f,'device'),category:get(f,'category'),brand:get(f,'brand'),model:get(f,'model'),qty:get(f,'qty'),price,vatApplied:vat,vatRate:vat?20:0,totalPrice:total,detail:`${get(f,'device')} · ${get(f,'category')} · ${get(f,'brand')} ${get(f,'model')} · Adet: ${get(f,'qty')} · Birim: ${money(price)}${vat?' · KDV dahil: '+money(total):''}`})}function addSecondhand(e){e.preventDefault();let f=e.target;add('secondhand',{device:get(f,'device'),brand:get(f,'brand'),model:get(f,'model'),status:get(f,'status'),seller:get(f,'seller'),price:Number(get(f,'price'))||0,date:get(f,'date')||syncedNow().toISOString().slice(0,10),note:get(f,'note')})}function saveInventorySettings(e){e.preventDefault();let f=e.target;['stockBrands','stockModels','stockKombiBrands','stockKombiModels','stockKombiCategories','stockKlimaBrands','stockKlimaModels','stockKlimaCategories','staffExpertiseOptions','secondhandBrands','secondhandModels','secondhandStatuses'].forEach(k=>{if(f.elements[k])db.settings[k]=[...new Set(f.elements[k].value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))]});save();alert('Stok, yedek parça ve ikinci el cihaz listeleri kaydedildi.')}function addTransaction(e){e.preventDefault();let f=e.target;add('transactions',{type:get(f,'type'),title:get(f,'title'),amount:get(f,'amount'),date:get(f,'date'),paymentMethod:get(f,'paymentMethod'),category:get(f,'category'),name:get(f,'title'),detail:`${get(f,'type')} · ${money(get(f,'amount'))}${get(f,'category')?' · '+get(f,'category'):''}${get(f,'paymentMethod')?' · '+get(f,'paymentMethod'):''}`})}function editTransaction(i){let x=db.transactions[i];if(!x)return;let type=prompt('İşlem türü (Gelir / Gider)',x.type||'Gider');if(type===null)return;type=type.trim();if(!['Gelir','Gider'].includes(type)){alert('İşlem türü Gelir veya Gider olmalı.');return}let title=prompt('Açıklama',x.title||x.name||'');if(title===null)return;let amount=prompt('Tutar (₺)',String(x.amount??0));if(amount===null)return;let n=Number(String(amount).replace(',','.'));if(!Number.isFinite(n)||n<0){alert('Geçerli, negatif olmayan bir tutar girin.');return}let category=prompt('Kategori',x.category||'');if(category===null)return;let paymentMethod=prompt('Ödeme yöntemi',x.paymentMethod||'');if(paymentMethod===null)return;let date=prompt('Tarih (YYYY-AA-GG)',x.date||'');if(date===null)return;Object.assign(x,{type,title:title.trim(),name:title.trim(),amount:n,category:category.trim(),paymentMethod:paymentMethod.trim(),date:date.trim(),detail:`${type} · ${money(n)}${category.trim()?' · '+category.trim():''}${paymentMethod.trim()?' · '+paymentMethod.trim():''}`});save();}function deleteTransaction(i){let x=db.transactions[i];if(!x)return;let linked=x.sourceKey?db.transactions.filter(t=>t.sourceKey===x.sourceKey):[x];let msg=linked.length>1?'Bu işlem bir usta hakediş kaydına bağlı. İlgili gelir ve gider hareketleri birlikte silinecek. Emin misiniz?':'Bu gelir/gider kaydı kalıcı olarak silinsin mi?';if(!confirm(msg))return;if(x.sourceKey){db.transactions=db.transactions.filter(t=>t.sourceKey!==x.sourceKey);db.staffAccounts=db.staffAccounts.filter(a=>a.key!==x.sourceKey);['services','appointments'].forEach(k=>db[k].forEach(job=>{if(job.accountingKey===x.sourceKey){job.accountingProcessed=false;delete job.accountingKey}}));}else db.transactions.splice(i,1);save();alert('Muhasebe kaydı silindi. Yeni yedek aldığınızda silinen kayıt yedeğe dahil edilmeyecek.')}function changeAppPassword(e){e.preventDefault();let f=e.target,current=f.elements.currentPassword.value,next=f.elements.newPassword.value,confirmNext=f.elements.confirmPassword.value,native=window.TermovexNative;if(!native||typeof native.changeAppPassword!=='function'){alert('Şifre değiştirme özelliği bu Android sürümünde bulunmuyor.');return}if(next.length<4){alert('Yeni şifre en az 4 karakter olmalı.');return}if(next!==confirmNext){alert('Yeni şifreler eşleşmiyor.');return}if(!native.changeAppPassword(current,next)){alert('Mevcut şifre yanlış veya yeni şifre kaydedilemedi.');return}f.reset();alert('Giriş şifreniz başarıyla değiştirildi. Bir sonraki açılışta yeni şifrenizi kullanın.')}function saveSettings(e){e.preventDefault();let f=e.target;db.settings={...db.settings,company:get(f,'company')||'Termox İklimlendirme',businessPhone1:get(f,'businessPhone1')||'0216 801 20 21',businessPhone2:get(f,'businessPhone2')||'0542 119 85 10',whatsapp:get(f,'whatsapp'),businessEmail:get(f,'businessEmail')||'info@termovex.com.tr',businessAddress:get(f,'businessAddress')||'Akpınar mahallesi beka sokak no 57/B Sancaktepe İstanbul',website:get(f,'website')||'www.termovex.com',cardCompany:get(f,'company')||'Termox İklimlendirme',cardPhone:get(f,'businessPhone1')||'0216 801 20 21',cardEmail:get(f,'businessEmail')||'info@termovex.com.tr',cardAddress:get(f,'businessAddress')||'Akpınar mahallesi beka sokak no 57/B Sancaktepe İstanbul',cardWebsite:get(f,'website')||'www.termovex.com'};save();alert('İşletme bilgileri kaydedildi.')}function saveManualSettings(e){e.preventDefault();let f=e.target,keys=['deviceTypes','brands','models','serviceKombiBrandModels','serviceKlimaBrandModels','appointmentServiceTypes','appointmentServices','paymentMethods','stockCategories','incomeCategories','expenseCategories'];keys.forEach(k=>{let items=(f.elements[k]?.value||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(items.length)db.settings[k]=[...new Set(items)];});let rate=Number(get(f,'vatRate')),fee=Number(get(f,'defaultServiceFee'));if(Number.isFinite(rate)&&rate>=0)db.settings.vatRate=rate;if(Number.isFinite(fee)&&fee>=0)db.settings.defaultServiceFee=fee;save();alert('Manuel sayfa ayarları kaydedildi. Açılır listeler güncellendi.')}function saveAppointmentServices(e){e.preventDefault();let f=e.target,items=get(f,'appointmentServices').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!items.length){alert('En az bir hizmet seçeneği yaz.');return}db.settings.appointmentServices=items;save();alert('Randevu hizmet seçenekleri kaydedildi.')} function saveSocialSettings(e){e.preventDefault();let f=e.target;['instagram','threads','tiktok','facebook','youtube'].forEach(k=>db.settings[k]=get(f,k));save();alert('Sosyal medya bağlantıları kaydedildi.')}function socialUrl(key){let u=(db.settings[key]||'').trim();if(!u)return '';if(!/^https?:\/\//i.test(u))u='https://'+u;return u}function openSocialLink(key){let u=socialUrl(key);if(u)window.open(u,'_blank');else alert('Önce bağlantıyı kaydet.')}function digitalCardText(){let s=db.settings;return `${s.cardCompany||s.company||'Termox İklimlendirme'}\n${s.cardTitle||'Kombi · Klima · Teknik Servis'}\nİşletme telefonları: ${s.businessPhone1||'0216 801 20 21'} - ${s.businessPhone2||'0542 119 85 10'}\nWhatsApp: ${s.whatsapp||''}\nE-posta: ${s.cardEmail||s.businessEmail||'info@termovex.com.tr'}\nAdres: ${s.cardAddress||s.businessAddress||'Akpınar mahallesi beka sokak no 57/B Sancaktepe İstanbul'}`}function copyDigitalCard(){let t=digitalCardText();if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>alert('Kartvizit bilgileri kopyalandı.')).catch(()=>prompt('Kartvizit bilgileri:',t));else prompt('Kartvizit bilgileri:',t)}function shareDigitalCard(){let t=digitalCardText();if(navigator.share)navigator.share({title:'Termovex-Pro Dijital Kartvizit',text:t}).catch(()=>{});else copyDigitalCard()}function addQuickReply(e){e.preventDefault();let f=e.target,title=get(f,'replyTitle').trim(),text=get(f,'replyText').trim(),category=get(f,'replyCategory')||replyCategoryFilter||'Klima';if(!title||!text){alert('Başlık ve mesaj metnini doldur.');return}db.settings.quickReplies=db.settings.quickReplies||[];db.settings.quickReplies.push({title,text,category});replyCategoryFilter=category;save()}function copyQuickReply(i){let t=(db.settings.quickReplies||[])[i]?.text||'';if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>alert('Hazır cevap kopyalandı.')).catch(()=>prompt('Mesajı kopyala:',t));else prompt('Mesajı kopyala:',t)}function deleteQuickReply(i){if(confirm('Bu hazır cevap silinsin mi?')){db.settings.quickReplies.splice(i,1);save()}}function sendQuickReplyWhatsApp(i){let r=(db.settings.quickReplies||[])[i];if(!r)return;let phone=(db.settings.whatsapp||db.settings.businessPhone1||'').replace(/\D/g,'');if(phone.startsWith('0'))phone='90'+phone.slice(1);else if(phone.startsWith('5'))phone='90'+phone;if(phone.length<10){alert('Önce Ayarlar bölümünden firmanızın WhatsApp numarasını kaydedin.');return}let waWindow=window.open('https://wa.me/'+phone,'_blank');let copied=()=>alert('Seçtiğiniz hazır cevap kopyalandı. Firma WhatsApp sohbetine yapıştırıp gönderebilirsiniz.');if(navigator.clipboard?.writeText)navigator.clipboard.writeText(r.text).then(copied).catch(()=>{prompt('Mesajı kopyalayın:',r.text)});else prompt('Mesajı kopyalayın:',r.text);if(!waWindow)alert('WhatsApp açılamadı. Tarayıcı açılır pencere iznini kontrol edin.')}function showSocialReplies(){socialView='replies';render()}function showInstagramInbox(){socialView='instagram';render()}function backSocial(){socialView='home';render()}function openInstagramInbox(){window.open('https://www.instagram.com/direct/inbox/','_blank')}function renderSocialPage(){let st=db.settings;const defaults=[
{title:'Servis randevusu oluşturma',category:'Randevu',text:'Merhaba, servis kaydı oluşturabilmemiz için adınızı, telefon numaranızı, açık adresinizi ve cihazınızın marka-model bilgisini paylaşabilir misiniz?'},
{title:'Randevu tarihi ve saati',category:'Randevu',text:'Merhaba, size yardımcı olmaktan memnuniyet duyarız. Hangi gün ve saat aralığı sizin için uygundur?'},
{title:'Servis bölgesi',category:'Genel',text:'Merhaba, hizmet bölgemizi ve adresinizi kontrol edebilmemiz için ilçe ve mahalle bilginizi paylaşabilir misiniz?'},
{title:'Servis ücreti',category:'Genel',text:'Merhaba, servis ücretimiz yapılacak işlem ve cihazın durumuna göre belirlenmektedir. Cihazınızın marka, model ve arıza bilgisini iletebilir misiniz?'},
{title:'Arıza bilgisi',category:'Kombi',text:'Merhaba, kombinizde yaşanan arızayı ve ekranda görünen hata kodunu paylaşabilir misiniz? Mümkünse cihazın marka-model bilgisini de iletin.'},
{title:'Kombi bakım talebi',category:'Kombi',text:'Merhaba, kombi bakım talebiniz için cihazın marka-modelini ve bulunduğunuz ilçeyi paylaşabilir misiniz? Size uygun randevu oluşturalım.'},
{title:'Kombi su basıncı',category:'Kombi',text:'Merhaba, kombinizin basınç göstergesindeki değeri kontrol edip bizimle paylaşabilir misiniz? Cihazın modelini de belirtirseniz yardımcı olabiliriz.'},
{title:'Klima bakım talebi',category:'Klima',text:'Merhaba, klima bakım talebiniz için cihazın markasını, modelini ve bulunduğunuz ilçeyi paylaşabilir misiniz? Uygun servis zamanı için yardımcı olalım.'},
{title:'Klima soğutmuyor',category:'Klima',text:'Merhaba, klimanızın soğutma problemi için cihazın marka-modelini, yaklaşık ne zamandır bu sorunu yaşadığınızı ve ekranda hata kodu olup olmadığını paylaşabilir misiniz?'},
{title:'Petek temizliği',category:'Petek',text:'Merhaba, petek temizliği için evinizdeki petek sayısını, kombi markasını ve bulunduğunuz ilçeyi paylaşabilir misiniz? Size fiyat ve randevu bilgisi verelim.'},
{title:'Fiyat teklifi',category:'Genel',text:'Merhaba, doğru fiyat bilgisi verebilmemiz için cihazınızın marka-modelini, yapılacak işlemi ve varsa arıza bilgisini paylaşabilir misiniz?'},
{title:'Garanti bilgisi',category:'Garanti',text:'Merhaba, garanti durumunu kontrol edebilmemiz için cihazın marka-modelini, fatura veya garanti belgesi bilgisini ve servis tarihini paylaşabilir misiniz?'},
{title:'Ödeme yöntemleri',category:'Ödeme',text:'Merhaba, ödeme seçeneklerimiz hakkında bilgi almak için servis kaydınızın veya alacağınız hizmetin detayını paylaşabilirsiniz.'},
{title:'Servis yolda',category:'Randevu',text:'Merhaba, servis ekibimiz adresinize doğru yola çıkmıştır. Lütfen telefonunuzu ulaşılabilir durumda tutunuz. Bizi tercih ettiğiniz için teşekkür ederiz.'},
{title:'Servis sonrası teşekkür',category:'Genel',text:'Merhaba, Termovex-Pro’yu tercih ettiğiniz için teşekkür ederiz. Hizmetimizden memnun kaldıysanız Google’da değerlendirmenizi rica ederiz.'},
{title:'Konum ve adres',category:'Genel',text:'Merhaba, servis kaydı oluşturabilmemiz için açık adresinizi, mahalle ve ilçe bilginizi paylaşabilir misiniz?'},
{title:'Fotoğraf veya video isteme',category:'Genel',text:'Merhaba, sorunu daha iyi anlayabilmemiz için cihazın ve varsa ekrandaki hata kodunun fotoğrafını veya kısa videosunu paylaşabilir misiniz?'},
{title:'Teşekkür',category:'Genel',text:'Bizi tercih ettiğiniz için teşekkür ederiz. Termovex-Pro olarak her zaman yardımcı olmaktan memnuniyet duyarız.'}
];if(!Array.isArray(st.quickReplies))st.quickReplies=[];let known=new Set(st.quickReplies.map(r=>(r.title||'').trim().toLocaleLowerCase('tr')));defaults.forEach(r=>{if(!known.has(r.title.toLocaleLowerCase('tr')))st.quickReplies.push(r)});let replies=st.quickReplies;localStorage.setItem('tvpro_db',JSON.stringify(db));if(socialView==='replies'){let cats=[...new Set(['Genel','Randevu','Kombi','Klima','Petek','Garanti','Ödeme','Kampanya',...replies.map(r=>r.category||'Genel')])],items=replies.filter(r=>(r.category||'Genel')===replyCategoryFilter);replyCategoryFilter=replyCategoryFilter||'Genel';return `<h1>Hızlı Cevaplar</h1><div class="panel"><div class="actions" style="justify-content:space-between"><button class="btn light" onclick="backSocial()">← Sosyal Medya</button><span class="muted">Sık sorulan sorulara hazır mesajlar</span></div><div class="filters">${cats.map(c=>`<button style="background:${c==='Kampanya'?'#d92f2f':replyCategoryFilter===c?'var(--navy)':'var(--blue)'}" onclick="replyCategoryFilter='${esc(c)}';render()">${esc(c)}</button>`).join('')}</div>${replyCategoryFilter==='Kampanya'?'<div class="tvx-campaign-note">Kampanya duyurularını burada oluşturabilir, düzenleyebilir ve istediğin zaman Mesajı Kopyala ile kullanabilirsin. İndirim, bakım paketi ve sezonluk tanıtım mesajlarını ayrı ayrı ekleyebilirsin.</div>':''}<form onsubmit="addQuickReply(event)">${field('Cevap başlığı','replyTitle','text','Örn. Servis randevusu')}<div class="field"><label>Kategori</label><select name="replyCategory">${cats.map(c=>`<option ${c===replyCategoryFilter?'selected':''}>${esc(c)}</option>`).join('')}</select></div><div class="field"><label>Mesaj metni</label><textarea name="replyText" rows="3" placeholder="Müşteriye gönderilecek hazır mesaj"></textarea></div><button class="btn gold" type="submit">+ Hızlı cevap ekle</button></form>${items.length?`<div class="list">${items.map(r=>{let i=replies.indexOf(r);return `<div class="item"><strong>${esc(r.title)}</strong><div class="sub">${esc(r.text)}</div><div class="actions"><button class="btn gold" onclick="editQuickReply(${i})">Düzenle</button><button class="btn light" onclick="copyQuickReply(${i})">Mesajı Kopyala</button><button class="btn whatsapp" aria-label="Firma WhatsApp sohbetini aç ve mesajı kopyala" title="Mesajı kopyala ve firma WhatsAppını aç" onclick="sendQuickReplyWhatsApp(${i})"><svg viewBox="0 0 32 32" width="23" height="23" aria-hidden="true"><path fill="currentColor" d="M16 3.2A12.6 12.6 0 0 0 5.1 22.1L3.5 28l6.1-1.6A12.7 12.7 0 1 0 16 3.2zm0 22.9c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.6 1 1-3.5-.2-.4A10.3 10.3 0 1 1 16 26.1zm5.7-7.7c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.6s1.2 3 1.4 3.2c.2.2 2.3 3.5 5.5 4.8.8.3 1.4.5 1.9.6.8.2 1.5.2 2.1.1.7-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4z"/></svg></button><button class="btn danger" onclick="deleteQuickReply(${i})">Sil</button></div></div>`}).join('')}</div>`:'<div class="empty">Bu kategoride henüz cevap yok. Yukarıdan ekleyebilirsin.</div>'}</div>`}if(socialView==='instagram'){return `<h1>Gelenler Kutusu</h1><div class="panel"><button class="btn light" onclick="backSocial()">← Sosyal Medya</button><h2>Gelenler Kutusu</h2><p class="muted">Instagram gelen kutusunu açarak mesajlarını görüntüleyebilirsin. Uygulama içinden mesajları otomatik listelemek ve buradan göndermek için Meta Instagram Messaging API bağlantısı gerekir.</p><div class="item"><strong>Instagram hesabı</strong><div class="sub">${st.instagram?'Profil bağlantısı kayıtlı.':'Instagram profil bağlantısı Ayarlar bölümünden eklenmemiş.'} Canlı mesaj senkronizasyonu etkin değil.</div></div><div class="actions" style="margin-top:12px"><button class="btn gold" onclick="openInstagramInbox()">Gelenler Kutusunu Aç</button><button class="btn light" onclick="showSocialReplies()">Hızlı Cevaplar</button></div><p class="muted">Canlı mesajları uygulama içinde görüntülemek için profesyonel hesap, Meta uygulaması, mesajlaşma izinleri ve güvenli sunucu bağlantısı gerekir. Giriş şifreni bu uygulamaya yazma.</p></div>`}return `<h1>Sosyal Medya</h1><div class="social-dashboard"><div><div class="panel social-card-compact"><h2>Dijital Kartvizit</h2><div class="item"><strong>${esc(st.cardCompany||st.company||'Termox İklimlendirme')}</strong><div class="sub">${esc(st.cardTitle||'Kombi · Klima · Teknik Servis')}</div><div class="sub">İşletme: ${esc(st.businessPhone1||st.cardPhone||'0216 801 20 21')} · ${esc(st.businessPhone2||'0542 119 85 10')}</div><div class="sub">E-posta: ${esc(st.cardEmail||st.businessEmail||'info@termovex.com.tr')}</div><div class="sub">${esc(st.cardAddress||st.businessAddress||'Akpınar mahallesi beka sokak no 57/B Sancaktepe İstanbul')}</div></div><div class="actions"><button class="btn gold" onclick="shareDigitalCard()">Kartviziti paylaş</button><button class="btn light" onclick="copyDigitalCard()">Bilgileri kopyala</button></div></div><div class="panel social-replies-panel"><h2>Hızlı Cevaplar</h2><p class="muted">Sık sorulan müşteri soruları için hazır mesajlar. İstersen kendin de yeni cevap ekleyebilirsin.</p><button class="btn gold" onclick="showSocialReplies()">Hızlı Cevapları Aç</button></div></div><div class="social-platform-list"><div class="panel social-platform"><div class="social-platform-head"><h2>Instagram</h2><span class="instagram-logo social-head-logo"><svg viewBox="0 0 48 48" aria-label="Instagram"><rect x="7" y="7" width="34" height="34" rx="10"/><circle cx="24" cy="24" r="8"/><circle cx="34.5" cy="13.5" r="2"/></svg></span></div><p class="muted">Instagram hesabını aç ve gelen mesajlarını kontrol et.</p><div class="actions"><button class="btn gold" onclick="openSocialLink('instagram')">Instagram Hesabını Aç</button><button class="btn light" onclick="showInstagramInbox()">Gelenler Kutusu</button></div></div><div class="panel social-platform"><div class="social-platform-head"><h2>TikTok</h2><span class="tiktok-logo social-head-logo"><svg viewBox="0 0 48 48"><path d="M28 6v23.2a9.2 9.2 0 1 1-8-9.1v7.1a3 3 0 1 0 1 2.2V6h7c.5 5 3.2 8 8 9v7c-3.2-.2-6-1.3-8-3.1V6z"/></svg></span></div><p class="muted">TikTok profilini aç.</p><button class="btn gold" onclick="openSocialLink('tiktok')">TikTok Hesabını Aç</button></div><div class="panel social-platform"><div class="social-platform-head"><h2>Threads</h2><span class="threads-logo social-head-logo"><svg viewBox="0 0 48 48"><path d="M24 5C13 5 7 12 7 23c0 12 6 20 17 20 9 0 16-5 16-14 0-7-4-11-10-12-1-5-4-7-9-7-5 0-9 3-10 8h6c1-2 2-3 4-3 2 0 3 1 4 3-8 0-13 4-13 10 0 5 4 9 10 9 5 0 9-3 10-8 1 6-2 9-8 9-7 0-11-5-11-15 0-8 4-13 11-13 6 0 10 4 11 9h-6c-1-3-3-4-6-4-4 0-7 2-7 6 0 4 3 6 7 6 3 0 5-1 6-3 0 5-3 8-8 8-7 0-11-5-11-14C16 11 19 9 24 9c7 0 10 1 12 11h-5C30 10 27 5 24 5z"/></svg></span></div><p class="muted">Threads profilini aç.</p><button class="btn gold" onclick="openSocialLink('threads')">Threads Hesabını Aç</button></div><div class="panel social-platform"><div class="social-platform-head"><h2>Facebook</h2><span class="facebook-logo social-head-logo"><svg viewBox="0 0 48 48"><path d="M27.5 42V26h5.4l.8-6.2h-6.2v-4c0-1.8.6-3 3.1-3H34V7.3c-1.2-.2-3-.3-5.1-.3-5.1 0-8.6 3.1-8.6 8.9v3.9h-5.8V26h5.8v16z"/></svg></span></div><p class="muted">Facebook sayfanı aç ve hesabını takip et.</p><button class="btn gold" onclick="openSocialLink('facebook')">Facebook Sayfasını Aç</button></div></div><p class="muted">Hesap bağlantılarını Ayarlar ve Yedekleme bölümünden kaydedebilirsin.</p>`}
function backup(){if(!confirm('Müşteri, servis, randevu, muhasebe, stok, yedek parça kataloğu, fiyat geçmişi ve tüm ayarlar dahil bütün güncel veriler yedeklensin mi?'))return;let stored=null;try{stored=JSON.parse(localStorage.getItem('tvpro_db')||'null')}catch(e){};let snapshot={...(stored||{}),...(db||{})};KEYS.forEach(k=>{if(snapshot[k]===undefined)snapshot[k]=k==='settings'?{}:[]});if(!snapshot.settings||typeof snapshot.settings!=='object'||Array.isArray(snapshot.settings))snapshot.settings={};db=snapshot;let data=JSON.stringify({app:'TERMOVEX.PRO',version:2,dataVersion:2,createdAt:syncedNow().toISOString(),keys:KEYS,data:snapshot},null,2);try{localStorage.setItem('tvpro_db',JSON.stringify(snapshot));if(window.TermovexNative?.cacheBackupData)TermovexNative.cacheBackupData(data)}catch(e){console.warn('Yedek önbelleği güncellenemedi',e)}if(window.TermovexNative?.createBackupDocument)TermovexNative.createBackupDocument(data);else{let b=new Blob([data],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='Termovex-Pro-Yedek-'+syncedNow().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}}function validateBackupData(d){if(!d||typeof d!=='object'||Array.isArray(d))throw Error('Yedek içeriği bulunamadı.');let present=KEYS.filter(k=>Object.prototype.hasOwnProperty.call(d,k));if(!present.includes('customers')||!present.includes('services'))throw Error('Eksik yedek: müşteri ve servis kayıtları birlikte bulunmalı. Bu dosya tam geri yükleme için güvenli değil.');for(let k of present){if(k==='settings'){if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))throw Error('Ayarlar verisi bozuk.')}else if(!Array.isArray(d[k]))throw Error(k+' verisi bozuk.')}return present}function applyBackupContent(content){let j=JSON.parse(content),d=j.data||j;if(j.app&&j.app!=='TERMOVEX.PRO')throw Error('Bu yedek başka bir uygulamaya ait.');let present=validateBackupData(d);let merged={...db};present.forEach(k=>merged[k]=d[k]);KEYS.forEach(k=>{if(merged[k]===undefined)merged[k]=k==='settings'?{}:[]});db=merged;tvxEnsureExcelCatalog();localStorage.setItem('tvpro_db',JSON.stringify(db));(db.reminders||[]).forEach(reminderSchedule);render();return present.length}function openBackupPicker(){if(window.TermovexNative&&typeof TermovexNative.openBackupPicker==='function'){TermovexNative.openBackupPicker();return}document.getElementById('restoreFile')?.click()}function restore(e){let file=e.target.files?.[0];if(!file)return;let r=new FileReader();r.onload=()=>{try{let j=JSON.parse(r.result),d=j.data||j;validateBackupData(d);if(!confirm('Seçilen yedekte '+(d.customers||[]).length+' müşteri, '+(d.services||[]).length+' servis, '+(d.appointments||[]).length+' randevu, '+(d.stock||[]).length+' stok kaydı bulunuyor. Yedekte bulunan bölümler mevcut kayıtların üzerine yüklenecek. Devam edilsin mi?'))return;let n=applyBackupContent(r.result);alert('Yedek başarıyla geri yüklendi. '+n+' veri bölümü yüklendi.');}catch(err){alert('Yedek yüklenemedi: '+(err.message||'Dosya okunamadı.'))}finally{e.target.value=''}};r.onerror=()=>alert('Yedek dosyası okunamadı.');r.readAsText(file)}window.receiveNativeBackup=function(content){try{let parsed=JSON.parse(content),data=parsed.data||parsed;if(!confirm('Seçilen yedekte '+(data.customers||[]).length+' müşteri, '+(data.services||[]).length+' servis, '+(data.appointments||[]).length+' randevu, '+(data.stock||[]).length+' stok kaydı bulunuyor. Devam edilsin mi?'))return;let n=applyBackupContent(content);alert('Yedek başarıyla geri yüklendi. '+n+' veri bölümü yüklendi.')}catch(e){alert('Yedek dosyası okunamadı: '+(e.message||''))}}
let appLockFirstSetup=false;function initAppLock(){let native=window.TermovexNative,confirmInput=document.getElementById('lockPasswordConfirm'),title=document.getElementById('lockTitle'),subtitle=document.getElementById('lockSubtitle'),submit=document.getElementById('lockSubmit'),password=document.getElementById('lockPassword'),recovery=document.getElementById('lockRecovery');if(!native||typeof native.isAppPasswordSet!=='function'||!native.isAppPasswordSet()){document.getElementById('lockError').textContent='Güvenli giriş henüz hazır değil. Biraz sonra tekrar deneyin.';submit.disabled=true;password.disabled=true;return false}appLockFirstSetup=false;if(appLockFirstSetup){title.textContent='Güvenli Şifre Oluştur';subtitle.textContent='Bu cihazdaki TERMOVEX PRO uygulaması için en az 6 karakterli bir şifre belirleyin.';confirmInput.style.display='block';password.autocomplete='new-password';submit.textContent='Şifreyi Kaydet';if(recovery)recovery.style.display='none'}else{title.textContent='Termovex-Pro';subtitle.textContent='Güvenli giriş için şifrenizi girin.';confirmInput.style.display='none';submit.textContent='Giriş Yap';if(recovery)recovery.style.display='none'}password.disabled=false;submit.disabled=false;password.value='';confirmInput.value='';return true}
function termovexOnNativePasswordReady(ready){let err=document.getElementById('lockError'),password=document.getElementById('lockPassword');if(!ready){if(err)err.textContent='Güvenli giriş hazırlanamadı. Uygulamayı kapatmadan tekrar deneyin veya destek alın.';return}if(!initAppLock())return;if(err)err.textContent='';setTimeout(()=>{if(password&&!password.disabled){try{password.focus({preventScroll:true})}catch(e){password.focus()}}},180)}
window.termovexOnNativePasswordReady=termovexOnNativePasswordReady;
function startAppPasswordRecovery(){let native=window.TermovexNative;if(!native||!native.resetAppPassword){document.getElementById('lockError').textContent='Şifre sıfırlama özelliği bu uygulama sürümünde bulunmuyor.';return}if(!confirm('Uygulama giriş şifresi sıfırlanıp yeniden oluşturulacak. Müşteri, servis, randevu, stok ve muhasebe kayıtlarınız SİLİNMEYECEK. Devam edilsin mi?'))return;if(!native.resetAppPassword()){document.getElementById('lockError').textContent='Şifre sıfırlanamadı. Uygulamayı yeniden başlatıp tekrar deneyin.';return}document.getElementById('lockError').textContent='';initAppLock()}function handleAppLock(e){if(e&&typeof e.preventDefault==='function')e.preventDefault();let native=window.TermovexNative,p=document.getElementById('lockPassword').value,confirmValue=document.getElementById('lockPasswordConfirm').value,error=document.getElementById('lockError');if(!native||typeof native.ensureAppPasswordReady!=='function'){error.textContent='Güvenli giriş servisi henüz hazır değil. Birkaç saniye sonra tekrar deneyin.';return false}if(!native.ensureAppPasswordReady()){error.textContent='Güvenli giriş hazırlanamadı. Uygulamayı yeniden açın.';return false}if(appLockFirstSetup){if(p.length<6){error.textContent='Şifre en az 6 karakter olmalı.';return false}if(p!==confirmValue){error.textContent='Girdiğiniz şifreler eşleşmiyor.';return false}if(!native.setAppPassword(p)){error.textContent='Şifre kaydedilemedi. Lütfen tekrar deneyin.';return false}}else if(!native.verifyAppPassword(p)){error.textContent='Şifre yanlış. Tekrar deneyin.';document.getElementById('lockPassword').value='';document.getElementById('lockPassword').focus();return false}document.getElementById('appLock').style.display='none';try{native.requestNotificationPermission?.()}catch(notificationError){}return false}
async function syncNetworkTime(){try{let r=await fetch('https://worldtimeapi.org/api/timezone/Europe/Istanbul',{cache:'no-store'});if(!r.ok)throw Error('time');let j=await r.json(),server=Date.parse(j.datetime);if(Number.isFinite(server))networkClockOffset=server-Date.now()}catch(e){/* çevrimdışıysa cihaz saati kullanılır */}}async function loadCurrencyRates(){let u=document.getElementById('usdRate'),v=document.getElementById('eurRate'),stamp=document.getElementById('rateStamp');if(!u||!v)return;try{let data=null;try{let r=await fetch('https://open.er-api.com/v6/latest/USD',{cache:'no-store'});if(r.ok){let j=await r.json();if(j.result==='success'&&j.rates?.TRY&&j.rates?.EUR)data={usd:j.rates.TRY,eur:j.rates.TRY/j.rates.EUR,date:j.time_last_update_utc||j.time_last_update_unix}}}catch(e){}if(!data){let r=await fetch('https://api.frankfurter.app/latest?from=USD&to=TRY,EUR',{cache:'no-store'});if(!r.ok)throw Error('rate');let j=await r.json();if(!j.rates?.TRY||!j.rates?.EUR)throw Error('rate');data={usd:j.rates.TRY,eur:j.rates.TRY/j.rates.EUR,date:j.date}}u.textContent=Number(data.usd).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₺';v.textContent=Number(data.eur).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₺';if(stamp)stamp.textContent='Güncelleme: '+String(data.date).slice(0,25)}catch(e){u.textContent='Alınamadı';v.textContent='Alınamadı';if(stamp)stamp.textContent='Bağlantıyı kontrol edin'}}syncNetworkTime();loadCurrencyRates();setInterval(syncNetworkTime,30*60*1000);setInterval(loadCurrencyRates,60*60*1000);(db.reminders||[]).forEach(reminderSchedule);render();
/* TERMOVEX PRO 1.3.3 UI, access control and offline LAN sync extensions */
let tvxAppointmentEditingIndex = null;
let tvxCurrentStaffSession = null;
let tvxOriginalSave = save;
let tvxOriginalRender = render;
let tvxOriginalGo = go;
let tvxOriginalNav = nav;
let tvxSnapshotMap = {};

function tvxId(){return 'TVX-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10).toUpperCase()}
function tvxRecordFingerprint(r){let c={...r};delete c._tvxUpdatedAt;return JSON.stringify(c)}
function tvxEnsureRecordIds(){
  KEYS.filter(k=>k!=='settings').forEach(k=>{if(!Array.isArray(db[k]))db[k]=[];db[k].forEach(r=>{if(r&&typeof r==='object'&&!r._tvxId)r._tvxId=r.id?String(r.id):tvxId();if(r&&typeof r==='object'&&r._tvxUpdatedAt===undefined)r._tvxUpdatedAt=1;});});
  if(!Array.isArray(db._tvxTombstones))db._tvxTombstones=[];
}
function tvxBuildSnapshot(){let map={};KEYS.filter(k=>k!=='settings').forEach(k=>(db[k]||[]).forEach(r=>{if(r&&r._tvxId)map[k+'|'+r._tvxId]=tvxRecordFingerprint(r)}));return map}
tvxEnsureRecordIds();tvxSnapshotMap=tvxBuildSnapshot();
function tvxSyncPayload(){return JSON.stringify({app:'TERMOVEX.PRO',syncVersion:1,pairCode:localStorage.getItem('tvpro_local_sync_secret')||'',deviceId:localStorage.getItem('tvpro_device_id')||'',createdAt:new Date().toISOString(),data:db})}
function tvxPublishSyncData(){try{window.TermovexNative?.updateLocalSyncData?.(tvxSyncPayload())}catch(e){}}
localStorage.setItem('tvpro_db',JSON.stringify(db));
tvxPublishSyncData();

// Kayıt değişikliklerini işaretle; silinen kayıtlar diğer telefona da iletilsin.
save=function(){
  tvxEnsureRecordIds();
  const next=tvxBuildSnapshot(), now=Date.now(), tombstones=db._tvxTombstones||[];
  Object.keys(tvxSnapshotMap).forEach(key=>{if(!(key in next)){let p=key.indexOf('|'),type=key.slice(0,p),id=key.slice(p+1);if(!tombstones.some(t=>t.type===type&&t.id===id))tombstones.push({type,id,deletedAt:now});}});
  KEYS.filter(k=>k!=='settings').forEach(k=>(db[k]||[]).forEach(r=>{let key=k+'|'+r._tvxId;if(!(key in tvxSnapshotMap)||tvxSnapshotMap[key]!==tvxRecordFingerprint(r))r._tvxUpdatedAt=now;}));
  db._tvxTombstones=tombstones.slice(-5000);
  tvxSnapshotMap=tvxBuildSnapshot();
  tvxOriginalSave();
  tvxPublishSyncData();
};

// Fiyatlar yalnızca gerektiğinde kuruş gösterir: 1.250 ₺ / 1.250,50 ₺
money=function(n){return (Number(n)||0).toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:2})+' ₺'};

function tvxStaffAccessKey(staff){return String(staff?.id||staff?._tvxId||((staff?.name||'').trim().toLocaleLowerCase('tr-TR')+'|'+String(staff?.phone||'').replace(/\D/g,'')))}
const TVX_PERMISSION_PAGES=['Takvim','Randevular','Müşteriler','Servisler','Muhasebe','Yedek Parça','İkinci El Cihazlar','Hesaplamalar','Bankalar','Raporlar','Personel','Sosyal Medya'];
function tvxStaffAccessStore(){db.settings=db.settings||{};db.settings.staffAccess=db.settings.staffAccess||{};return db.settings.staffAccess}
function tvxAllowed(pageName){if(!tvxCurrentStaffSession)return true;if(pageName==='Yedekleme'||pageName==='Personel Yetki ve Bağlantı')return false;return (tvxCurrentStaffSession.permissions||[]).includes(pageName)}
function tvxMayAct(pageName,action){if(!tvxCurrentStaffSession)return true;if(!tvxAllowed(pageName))return false;let matrix=tvxCurrentStaffSession.pageActions;if(!matrix||!Object.prototype.hasOwnProperty.call(matrix,pageName))return false;return Array.isArray(matrix[pageName])&&matrix[pageName].includes(action)}
function tvxRequireAction(pageName,action){if(tvxMayAct(pageName,action))return true;alert('Bu işlem için personel yetkiniz bulunmuyor. Yöneticiyle görüşün.');return false}
nav=function(){let t=document.getElementById('tabs');if(!t)return;let visible=tvxCurrentStaffSession?pages.filter(p=>tvxAllowed(p)):pages;t.style.display=page==='Özet'?'none':'flex';t.innerHTML=`<button class="${page==='Özet'?'active':''}" style="background:#2781c5;color:#fff;border-color:#2781c5;font-weight:800" onclick="go('Özet')">⌂ Ana Sayfa</button>`+visible.map(p=>`<button class="${page===p?'active':''}" onclick="go('${p}')">${p}</button>`).join('')};
go=function(p){if(tvxCurrentStaffSession&&p!=='Özet'&&!tvxAllowed(p)){alert('Bu bölüm için personel yetkiniz bulunmuyor.');return}tvxOriginalGo(p)};

// Manuel sayfa ayarlarında tanımlı seçenekler randevu düzenleme penceresinde açılır liste olur.
function tvxAppointmentOptions(values,current=''){let list=[...new Set((values||[]).map(v=>String(v||'').trim()).filter(Boolean))];if(current&&!list.includes(String(current)))list.unshift(String(current));return list}
function tvxAppointmentSelect(label,name,values,current,placeholder='Seçin',onchange=''){let opts=tvxAppointmentOptions(values,current);return `<div class="field"><label>${esc(label)}</label><select name="${name}" ${onchange?`onchange="${onchange}"`:''}><option value="">${esc(placeholder)}</option>${opts.map(v=>`<option value="${esc(v)}" ${String(current||'')===v?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`}
function tvxAppointmentBrandValues(device,current=''){let cfg=serviceDeviceList(device||'');let rows=device==='Kombi'?(db.settings.serviceKombiBrandModels||[]):device==='Klima'?(db.settings.serviceKlimaBrandModels||[]):[];let mapped=rows.map(line=>String(line).split(':')[0].trim()).filter(Boolean);return tvxAppointmentOptions([...(cfg.brands||[]),...settingOptions('brands',['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Arçelik','Beko','Daikin','Mitsubishi','Diğer']),...mapped],current)}
function tvxAppointmentModelValues(device,brand,current=''){let cfg=serviceDeviceList(device||'');return tvxAppointmentOptions([...serviceModelsFor(device||'',brand||''),...cfg.models,...settingOptions('models',['Premix','Yoğuşmalı','Hermetik','Inverter','Duvar tipi','Salon tipi','Diğer'])],current)}
function tvxUpdateAppointmentEditorBrands(){let f=document.getElementById('tvxAppointmentEditForm');if(!f)return;let b=f.elements.brand,old=b.value;let values=tvxAppointmentBrandValues(f.elements.serviceType.value);b.innerHTML='<option value="">Marka seçin</option>'+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');if(values.includes(old))b.value=old;tvxUpdateAppointmentEditorModels()}
function tvxUpdateAppointmentEditorModels(){let f=document.getElementById('tvxAppointmentEditForm');if(!f)return;let m=f.elements.model,old=m.value,values=tvxAppointmentModelValues(f.elements.serviceType.value,f.elements.brand.value);m.innerHTML='<option value="">Model seçin</option>'+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');if(values.includes(old))m.value=old}
// Profesyonel randevu düzenleme penceresi.
function tvxAppointmentEditorHtml(i){
 const x=db.appointments[i];if(!x)return '';
 const date=(x.date||'').replace(' ','T').slice(0,16),prov=x.province||'',dist=x.district||'';
 const provinces=tvxUniqueLocationNames([...TR_PROVINCES,...db.customers.map(c=>tvxCanonicalProvince(c.province)).filter(Boolean),tvxCanonicalProvince(prov)]).reduce((out,value)=>{const canonical=tvxCanonicalProvince(value),key=tvxLocationKey(canonical);if(!out.some(item=>tvxLocationKey(item)===key))out.push(canonical);return out},[]);
 const districts=tvxUniqueLocationNames([...tvxSavedDistrictsForProvince(prov),...(tvxLocationKey(prov)===tvxLocationKey('İstanbul')?TVX_ISTANBUL_DISTRICTS:[]),dist]);
 const staffNames=[...new Set(['Atanmadı',...db.staff.map(s=>s.name).filter(Boolean)])];
 const deviceOptions=tvxAppointmentOptions([...settingOptions('deviceTypes',['Kombi','Klima','Petek','Diğer']),...settingOptions('appointmentServiceTypes',['Kombi','Klima','Petek'])],x.serviceType||'');
 const serviceOptions=settingOptions('appointmentServices',['Bakım','Arıza tespiti','Onarım','Montaj']);
 const brandOptions=tvxAppointmentBrandValues(x.serviceType||'',x.brand||'');
 const modelOptions=tvxAppointmentModelValues(x.serviceType||'',x.brand||'',x.model||'');
 return `<div class="tvx-modal-backdrop" id="tvxAppointmentModal" role="dialog" aria-modal="true" aria-labelledby="tvxAppointmentTitle" onclick="if(event.target===this)closeAppointmentEditor()"><section class="tvx-modal-card"><header class="tvx-modal-header"><div><span class="tvx-modal-kicker">RANDEVU YÖNETİMİ</span><h2 id="tvxAppointmentTitle">Randevuyu düzenle</h2><p>Müşteri, adres, hizmet, tarih ve usta bilgilerini tek pencereden güncelleyin.</p></div><button type="button" class="tvx-modal-close" onclick="closeAppointmentEditor()" aria-label="Kapat">×</button></header><form id="tvxAppointmentEditForm" onsubmit="saveAppointmentEditor(event,${i})"><div class="tvx-modal-body">
 <div class="tvx-form-section"><h3>1. Müşteri bilgileri</h3><div class="tvx-form-grid"><div class="field"><label>Müşteri adı soyadı</label><input name="customer" required value="${esc(x.customer||'')}"></div><div class="field"><label>Telefon</label><input name="phone" type="tel" value="${esc(x.phone||'')}"></div><div class="field"><label>İl</label><input name="province" list="tvxProvinceList" value="${esc(prov)}"><datalist id="tvxProvinceList">${provinces.map(v=>`<option value="${esc(v)}">`).join('')}</datalist></div><div class="field"><label>İlçe</label><input name="district" list="tvxDistrictList" value="${esc(dist)}"><datalist id="tvxDistrictList">${districts.map(v=>`<option value="${esc(v)}">`).join('')}</datalist></div><div class="field tvx-span-2"><label>Açık adres</label><textarea name="address" rows="2">${esc(x.address||x.detail||'')}</textarea></div></div></div>
 <div class="tvx-form-section"><h3>2. Servis bilgileri</h3><div class="tvx-form-grid">${tvxAppointmentSelect('Cihaz / hizmet türü','serviceType',deviceOptions,x.serviceType||'','Cihaz / hizmet türü seçin','tvxUpdateAppointmentEditorBrands()')}${tvxAppointmentSelect('Hizmet / işlem','title',serviceOptions,x.title||'','Hizmet / işlem seçin')}${tvxAppointmentSelect('Marka','brand',brandOptions,x.brand||'','Marka seçin','tvxUpdateAppointmentEditorModels()')}${tvxAppointmentSelect('Model','model',modelOptions,x.model||'','Model seçin')}<div class="field"><label>Ücret (KDV hariç)</label><input name="amount" type="number" min="0" step="0.01" value="${esc(String(x.amount??0))}"></div><div class="field"><label>Atanan usta</label><select name="technician">${staffNames.map(n=>`<option value="${esc(n)}" ${(x.technician||'Atanmadı')===n?'selected':''}>${esc(n)}</option>`).join('')}</select></div><div class="field"><label>Tarih ve saat</label><input name="date" type="datetime-local" required value="${esc(date)}"></div><label class="tvx-check-field"><input name="vatApplied" type="checkbox" ${x.vatApplied?'checked':''}> KDV uygula</label><div class="field tvx-span-2"><label>Servis notu</label><textarea name="note" rows="3">${esc(x.note||'')}</textarea></div></div></div>
 </div><footer class="tvx-modal-footer"><button type="button" class="btn light" onclick="closeAppointmentEditor()">Vazgeç</button><button type="submit" class="btn gold">Değişiklikleri kaydet</button></footer></form></section></div>`;
}
function editAppointment(i){if(!db.appointments[i])return;closeAppointmentEditor();document.body.insertAdjacentHTML('beforeend',tvxAppointmentEditorHtml(i));tvxAppointmentEditingIndex=i;document.body.classList.add('tvx-modal-open');setTimeout(()=>document.querySelector('#tvxAppointmentModal input[name="customer"]')?.focus(),40)}
function closeAppointmentEditor(){document.getElementById('tvxAppointmentModal')?.remove();document.body.classList.remove('tvx-modal-open');tvxAppointmentEditingIndex=null}
function saveAppointmentEditor(e,i){e.preventDefault();let x=db.appointments[i],f=e.target;if(!x)return;let amount=Number(f.elements.amount.value);if(!Number.isFinite(amount)||amount<0){alert('Lütfen geçerli bir ücret girin.');return}let date=f.elements.date.value;if(!date){alert('Randevu tarihini ve saatini seçin.');return}let data={customer:f.elements.customer.value.trim(),phone:f.elements.phone.value.trim(),province:f.elements.province.value.trim(),district:f.elements.district.value.trim(),address:f.elements.address.value.trim(),detail:[f.elements.address.value.trim(),f.elements.district.value.trim(),f.elements.province.value.trim()].filter(Boolean).join(' · '),serviceType:f.elements.serviceType.value.trim(),title:f.elements.title.value.trim(),brand:f.elements.brand.value.trim(),model:f.elements.model.value.trim(),amount,vatApplied:f.elements.vatApplied.checked,vatAmount:Math.round(amount*(f.elements.vatApplied.checked?1.2:1)*100)/100,date,note:f.elements.note.value.trim(),technician:f.elements.technician.value||'Atanmadı'};Object.assign(x,data);let c=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr-TR')===data.customer.toLocaleLowerCase('tr-TR'));if(c){c.phone=data.phone;c.address=data.address;c.province=data.province;c.district=data.district}closeAppointmentEditor();save();}

// Yeşil kısayol ve randevu listesindeki Tamamlandı düğmesi kaldırıldı.
appointmentPageCards=function(){let arr=filtered(db.appointments).filter(x=>{let d=(x.date||'').slice(0,10);return appointmentPageFilter!=='range'||((!appointmentPageStart||d>=appointmentPageStart)&&(!appointmentPageEnd||d<=appointmentPageEnd))}).sort((x,y)=>{let now=syncedNow().getTime(),ta=x.date?new Date(x.date).getTime():Infinity,tb=y.date?new Date(y.date).getTime():Infinity,fa=ta>=now,fb=tb>=now;if(fa!==fb)return fa?-1:1;return fa?ta-tb:tb-ta});if(!arr.length)return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';return arr.map(x=>{let i=db.appointments.indexOf(x),dt=(x.date||'').replace('T',' '),address=x.address||x.detail||'';return `<article class="item appointment"><div class="date"><strong>${esc(dt||'Tarih belirtilmedi')}</strong></div><span class="service-tag">${esc(x.serviceType||x.title||'Servis')}</span><div class="customer"><span>${esc(x.customer||'Müşteri belirtilmedi')}</span><span class="time-badge">${esc((x.date||'').includes('T')?(x.date||'').slice(11,16):'--:--')}</span></div><div class="detail">${x.phone?'Telefon: '+esc(x.phone)+'\n':''}${address?'Adres: '+esc(address)+'\n':''}${x.title?'Hizmet: '+esc(x.title)+'\n':''}${x.amount?'Ücret: '+money(x.vatAmount||x.amount)+'\n':''}${x.note?'Not: '+esc(x.note)+'\n':''}${x.technician&&x.technician!=='Atanmadı'?'Usta: '+esc(x.technician):''}</div>${appointmentTechnicianControl(i,x)}<div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" style="width:auto;padding:10px 14px;border-radius:10px;font-size:14px" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button><button class="btn danger" onclick="del('appointments',${i})">Sil</button></div></article>`}).join('')};
appointmentCards=function(search=false){let today=localDateKey(syncedNow()),tomorrow=localTomorrowKey(),arr=filtered(db.appointments).filter(x=>{let d=(x.date||'').slice(0,10);if(search)return true;if(appointmentFilter==='today')return d===today;if(appointmentFilter==='tomorrow')return d===tomorrow;if(appointmentFilter==='range')return (!rangeStart||d>=rangeStart)&&(!rangeEnd||d<=rangeEnd);return true}).sort((a,b)=>(a.date||'9999-12-31').localeCompare(b.date||'9999-12-31'));if(!arr.length)return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';return arr.map(x=>{let i=db.appointments.indexOf(x),dt=(x.date||'').replace('T',' ');return `<article class="item appointment"><div class="date"><strong>${esc(dt||'Tarih belirtilmedi')}</strong></div><span class="service-tag">${esc(x.title||'Servis')}</span><div class="customer"><span>${esc(x.customer||'Müşteri')}</span><span class="time-badge">${esc((x.date||'').includes('T')?x.date.slice(11,16):'--:--')}</span></div><div class="detail">${x.phone?'Tel: '+esc(x.phone)+'\n':''}${esc(x.detail||'')}${x.amount?'\n'+money(x.vatAmount||x.amount):''}${x.technician?'\nUsta: '+esc(x.technician):''}</div><div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button><button class="btn danger" onclick="del('appointments',${i})">Sil</button></div></article>`}).join('')};

// Teknik servis formu üzerinden randevuyu tamamla.
addService=function(e){e.preventDefault();let f=e.target,fee=Number(get(f,'fee'))||0,vat=f.elements.vat.checked,total=vat?fee*(1+vatRate()/100):fee,c=document.getElementById('serviceSignature'),model=get(f,'model')==='Diğer'?get(f,'customModel'):get(f,'model'),signature=serviceSignatureDirty&&c?c.toDataURL('image/png'):'',record={id:'TSF-'+Date.now(),customer:get(f,'customer'),phone:get(f,'servicePhone'),address:get(f,'serviceAddress'),appointmentNote:get(f,'appointmentNote'),appointmentId:get(f,'appointmentId'),device:get(f,'device'),serviceCategory:get(f,'serviceCategory'),brand:get(f,'brand'),model,date:get(f,'date')||syncedNow().toISOString().slice(0,10),fee,total,vatApplied:vat,technician:get(f,'technician'),signature,workDone:get(f,'workDone'),detail:[get(f,'appointmentNote'),get(f,'serviceAddress'),money(total)].filter(Boolean).join(' · ')},linked=record.appointmentId?db.appointments.find((x,j)=>String(x.id||j)===record.appointmentId):null;if(linked?.accountingProcessed){record.accountingProcessed=true;record.accountingKey=linked.accountingKey}else{postStaffJob('service',record,total);if(linked&&record.accountingProcessed){linked.accountingProcessed=true;linked.accountingKey=record.accountingKey}}if(linked){linked.serviceRecordId=record.id;linked.serviceCreatedAt=syncedNow().toISOString();}add('services',record);};
function tvxInjectServiceCompleteButton(){}

// Muhasebe tahsilat ekranı: usta bazında PDF ve WhatsApp gönderimi, tahsil edilenler kapalı.
function tvxStaffReceivableDocument(technician,rows){
  const total=rows.reduce((n,r)=>n+r.due,0),date=syncedNow().toLocaleDateString('tr-TR');
  const pages=[];let pageRows=[],lineBudget=0;
  rows.forEach((r,index)=>{let lines=Math.max(1,Math.ceil(String(r.x.description||'Servis işi').length/42));if(pageRows.length&&(pageRows.length>=5||lineBudget+lines>15)){pages.push(pageRows);pageRows=[];lineBudget=0}pageRows.push({...r,_number:index+1});lineBudget+=lines});if(pageRows.length)pages.push(pageRows);
  const content=pages.map((items,pageIndex)=>`<section class="sheet"><header><div class="brand">TERMOVEX</div><div class="doc-type">USTA ALACAK BİLDİRİMİ</div><div class="line"></div><h1>${esc(technician)}</h1><p class="meta">Düzenleme tarihi: ${esc(date)} · Belge: ${pageIndex+1}/${pages.length}</p></header>
  ${pageIndex===0?`<div class="total"><span>Bekleyen TERMOVEX tahsilatı</span><strong>${money(total)}</strong></div>`:`<div class="continuation">Bekleyen tahsilat dökümü · Devam sayfası</div>`}
  <table><colgroup><col style="width:6%"><col style="width:38%"><col style="width:14%"><col style="width:14%"><col style="width:14%"><col style="width:14%"></colgroup><thead><tr><th>No</th><th>İş / Servis</th><th>Tarih</th><th>İş bedeli</th><th>TERMOVEX payı</th><th>Bekleyen</th></tr></thead><tbody>${items.map(r=>`<tr><td>${r._number}</td><td>${esc(r.x.description||'Servis işi')}</td><td>${esc(r.x.date||'-')}</td><td>${money(r.x.total)}</td><td>${money(r.x.businessShare)}</td><td><b>${money(r.due)}</b></td></tr>`).join('')}</tbody></table>
  <footer><span>Termovex-Pro tarafından oluşturulmuştur.</span><span>${pageIndex+1} / ${pages.length}</span></footer></section>`).join('');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=794, initial-scale=1"><style>*{box-sizing:border-box}html,body{margin:0;padding:0;width:794px;background:#fff;color:#1d2c38;font-family:Arial,sans-serif}.sheet{width:794px;height:1123px;position:relative;overflow:hidden;padding:42px 46px 62px;background:#fff;page-break-after:always;break-after:page}.sheet:last-child{page-break-after:auto;break-after:auto}header .brand{font-size:13px;font-weight:800;letter-spacing:2px;color:#e77c24}header .doc-type{font-size:19px;font-weight:800;color:#1c2d3b;margin-top:7px}header .line{height:4px;background:#e77c24;border-radius:3px;margin:15px 0 18px}h1{font-size:22px;line-height:1.2;margin:0;color:#1c2d3b;overflow-wrap:anywhere}.meta{font-size:11px;color:#687783;margin:7px 0 18px}.total{padding:14px 16px;border:1px solid #dce5eb;border-left:5px solid #e77c24;background:#f3f6f9;border-radius:8px;margin:0 0 20px}.total span{display:block;font-size:11px;color:#596875}.total strong{display:block;font-size:21px;margin-top:5px}.continuation{margin:0 0 18px;padding:10px 13px;background:#f3f6f9;border-radius:6px;font-size:12px;font-weight:bold}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9px}th,td{border:1px solid #d7e0e6;padding:7px 5px;text-align:left;vertical-align:top;overflow-wrap:anywhere;word-break:break-word;line-height:1.35}th{background:#eaf0f5;color:#263b4b;font-size:8.5px}td:nth-child(3),td:nth-child(4),td:nth-child(5),td:nth-child(6){font-variant-numeric:tabular-nums}footer{position:absolute;left:46px;right:46px;bottom:35px;border-top:1px solid #dce5eb;padding-top:10px;display:flex;justify-content:space-between;color:#74818a;font-size:9px}@page{size:A4;margin:0}@media print{html,body{width:794px}}

/* 1.4.12 layout refinements */
.tvx-receivable-summary{min-height:58px!important;padding:13px 15px!important;border:1px solid #d9e3eb!important;border-radius:13px!important;background:linear-gradient(110deg,#f3f7fa,#fff)!important;box-shadow:0 2px 8px #1636500a}
.tvx-receivable-summary strong{font-size:15px!important;color:#173a55}
.tvx-receivable-summary small{font-size:11px!important;color:#697985}
.tvx-receivable-summary>b{font-size:14px!important;color:#a8640c!important;white-space:nowrap}
.tvx-receivable-box{min-width:0}
.tvx-receivable-month-list{display:flex;flex-direction:column;gap:8px;margin:10px 0}
.tvx-receivable-month{border:1px solid #dfe7ed;border-radius:11px;background:#fff;overflow:hidden;margin:7px 0}
.tvx-receivable-month>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;cursor:pointer;list-style:none;background:#f4f8fb;color:#173a55;font-weight:800}
.tvx-receivable-month>summary::-webkit-details-marker{display:none}
.tvx-receivable-month>summary:after{content:'＋';color:#c36a1b;font-size:18px;margin-left:4px}
.tvx-receivable-month[open]>summary:after{content:'−'}
.tvx-receivable-month>summary span{display:flex;flex-direction:column;gap:2px;min-width:0}
.tvx-receivable-month>summary small{font-size:10px;color:#72818c;font-weight:600}
.tvx-receivable-month>summary>b{margin-left:auto;white-space:nowrap;color:#a8640c}
.tvx-receivable-month-body{padding:8px;background:#fbfcfd}
.tvx-pending-person{margin:6px 0;padding:10px;border:1px solid #e5ebf0;border-radius:10px;background:#fff}
.tvx-fault-level-tag{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;padding:3px 6px;border-radius:5px;background:#e4edf5;color:#567086;font-size:9px;letter-spacing:.5px;font-weight:900}
.tvx-fault-brand-group>summary{background:linear-gradient(100deg,#e9f2fa,#fff)!important;border-left:4px solid #1d6d9e}
.tvx-fault-model-group>summary{background:#f4f7fa!important;border-left:3px solid #9aacbb}
.tvx-fault-code-detail>summary{background:#fff!important;border-left:3px solid #d9a14a}
.tvx-fault-add-details{border:1px solid #d8e2ea;border-radius:13px;background:#fff;margin:13px 0 4px;overflow:hidden}
.tvx-fault-add-details>summary{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;background:#edf4f9;color:#1d4663;cursor:pointer;list-style:none;font-weight:850}
.tvx-fault-add-details>summary::-webkit-details-marker{display:none}
.tvx-fault-add-details>summary:after{content:'＋';font-size:20px;color:#c36a1b}
.tvx-fault-add-details[open]>summary:after{content:'−'}
.tvx-fault-add-details>summary small{font-size:11px;color:#72818c;font-weight:600}
.tvx-fault-add-content{padding:8px 12px 12px}
.tvx-fault-add-content .panel{margin:0;border:0;box-shadow:none;padding:8px 4px}
.tvx-accounting-card-row.secondary{grid-template-columns:minmax(0,1fr)!important;max-width:420px}
@media(max-width:600px){.tvx-receivable-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.tvx-receivable-summary{align-items:flex-start!important}.tvx-fault-add-details>summary{align-items:flex-start;flex-direction:column}.tvx-accounting-card-row.secondary{max-width:none}}

.tvx-stock-actions{display:grid;gap:12px}.tvx-stock-add{border:1px solid #d9e3ea;border-radius:14px;background:#fff;overflow:hidden}.tvx-stock-add>summary{list-style:none;cursor:pointer;padding:16px 20px;font-weight:850;font-size:16px;color:#fff;background:linear-gradient(110deg,#183b55,#28698a);display:flex;align-items:center;gap:10px}.tvx-stock-add>summary::-webkit-details-marker{display:none}.tvx-stock-add>summary:before{content:'＋';font-size:22px;color:#e6b76d}.tvx-stock-add[open]>summary:before{content:'−'}.tvx-stock-add .tvx-stock-entry{margin:12px auto;box-shadow:none;border:0}.tvx-stock-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.tvx-stock-summary>div{background:#fff;border:1px solid #e0e8ee;border-radius:13px;padding:13px 15px;display:grid;gap:3px}.tvx-stock-summary span{font-size:11px;color:#60717d;font-weight:700}.tvx-stock-summary b{font-size:24px;color:#1e4965}.tvx-stock-summary small{font-size:10px;color:#8a969e}.tvx-supplier-toolbar{display:flex;justify-content:space-between;align-items:end;gap:12px;margin:12px 0}.tvx-supplier-toolbar .field{width:min(300px,100%);margin:0}.tvx-supplier-table-wrap{overflow:auto;border:1px solid #e1e8ed;border-radius:11px}.tvx-supplier-table{width:100%;border-collapse:collapse;min-width:760px;background:#fff;border:1px solid #cbd5dc}.tvx-supplier-table th{background:#eaf0f4;text-align:left;font-size:11px;color:#334b5b;padding:11px 12px;white-space:nowrap;border:1px solid #cbd5dc}.tvx-supplier-table td{padding:11px 12px;border:1px solid #d6dfe5;font-size:12px;vertical-align:middle}.tvx-supplier-table td:nth-child(2){min-width:210px}.tvx-supplier-table td small{display:block;margin-top:3px}.tvx-supplier-table .tvx-supplier-price{display:block;color:#176b43;font-size:15px;white-space:nowrap}.tvx-price-edit{font-size:11px;padding:8px 10px;white-space:nowrap;background:#c62828!important;color:#fff!important;border-color:#b71c1c!important}.tvx-sale-price{display:block;color:#174d36;font-size:14px;white-space:nowrap}.tvx-sale-edit{font-size:10px;padding:5px 8px;margin-top:5px;white-space:nowrap}.tvx-price-update-panel{border-color:#d8e4eb}.tvx-price-update-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:12px 0 15px}.tvx-price-update-steps>div{display:flex;align-items:flex-start;gap:9px;background:#f6f8fa;border-radius:10px;padding:11px;font-size:12px;color:#52636f;line-height:1.4}.tvx-price-update-steps b{width:23px;height:23px;flex:none;border-radius:50%;background:#e3edf3;color:#245674;display:grid;place-items:center}.tvx-price-note{font-size:11px;margin:10px 0 0}.tvx-price-history-title{font-size:14px;margin:18px 0 8px;color:#284b62}.tvx-price-history .item{padding:9px 12px}.tvx-price-delta{font-size:12px;font-weight:800;color:#176b43;white-space:nowrap}@media(max-width:600px){.tvx-stock-summary{grid-template-columns:1fr 1fr}.tvx-stock-summary>div:last-child{grid-column:1/-1}.tvx-supplier-toolbar{align-items:stretch;flex-direction:column}.tvx-supplier-toolbar .field{width:100%}.tvx-price-update-steps{grid-template-columns:1fr}.tvx-stock-add>summary{padding:14px 15px;font-size:14px}}
.tvx-unified-results{border:1px solid #d9e3ed;background:linear-gradient(180deg,#fff,#f8fbfe)}.tvx-result-group{margin:14px 0}.tvx-result-group h3{font-size:14px;color:#294d65;margin:0 0 8px;padding-bottom:7px;border-bottom:1px solid #e5edf2}.tvx-part-name-search{margin-top:12px}.tvx-part-name-search>label{display:block;font-size:12px;font-weight:800;color:#586b78;margin-bottom:5px}.tvx-part-name-search .search{width:100%}.tvx-unified-results>.btn{display:inline-flex;margin-top:8px}</style></head><body>${content}</body></html>`;
}
function staffReceivablePdf(technician,send){let accounts=db.staffAccounts||[],rows=accounts.map((x,i)=>({x,i,due:staffReceivableAmount(x)})).filter(r=>r.due>0&&(r.x.technician||'İsimsiz usta')===technician);if(!rows.length){alert('Bu usta için bekleyen ödeme bulunamadı.');return}let staff=db.staff.find(s=>(s.name||'').trim().toLocaleLowerCase('tr-TR')===technician.trim().toLocaleLowerCase('tr-TR')),phone=String(staff?.phone||'').replace(/\D/g,'');if(phone.startsWith('0'))phone='90'+phone.slice(1);else if(phone.startsWith('5'))phone='90'+phone;if(send&&phone.length<10){alert('Personel kaydında geçerli bir telefon numarası bulunamadı.');return}let html=tvxStaffReceivableDocument(technician,rows),native=window.TermovexNative;if(native?.createStaffReceivablePdf){native.createStaffReceivablePdf(html,phone,!!send);return}let w=window.open('','_blank');if(!w){alert('PDF penceresi açılamadı.');return}w.document.write(html);w.document.close();w.print()}
function staffReceivablesHtml(){let accounts=db.staffAccounts||[],rows=accounts.map((x,i)=>({x,i,due:staffReceivableAmount(x)})).filter(r=>r.due>0).sort((a,b)=>(a.x.technician||'').localeCompare(b.x.technician||'','tr-TR')||(b.x.date||'').localeCompare(a.x.date||'')),collected=accounts.map(x=>({x,received:Math.min(Number(x.receivedAmount)||0,Number(x.businessShare)||0)})).filter(r=>r.received>0).sort((a,b)=>(b.x.receivedAt||'').localeCompare(a.x.receivedAt||'')),total=rows.reduce((n,r)=>n+r.due,0),paid=collected.reduce((n,r)=>n+r.received,0),grouped=[...new Set(rows.map(r=>r.x.technician||'İsimsiz usta'))];return `<div class="panel tvx-receivables-panel"><div class="tvx-panel-heading"><div><h2>Ustadan Alacaklar</h2><p class="muted">Taşeron işlerinde iş tutarının %50'si TERMOVEX payıdır. Tahsilat işaretlemesi geliri tekrar kaydetmez.</p></div><div class="tvx-receivable-total"><span>Bekleyen toplam tahsilat</span><strong>${money(total)}</strong></div></div><div class="tvx-stat-strip"><div><span>Tahsil edilen</span><b>${money(paid)}</b></div><div><span>Ödeme beklenen usta</span><b>${grouped.length}</b></div><div><span>Bekleyen iş</span><b>${rows.length}</b></div></div><h3>Bekleyen ödemeler</h3>${rows.length?`<div class="list">${grouped.map(name=>{let person=rows.filter(r=>(r.x.technician||'İsimsiz usta')===name),balance=person.reduce((n,r)=>n+r.due,0),encodedName=encodeURIComponent(name).replace(/'/g,'%27');return `<div class="item tvx-receivable-person"><div class="tvx-person-top"><div><strong>${esc(name)}</strong><div class="sub">${person.length} iş için bekleyen ödeme</div></div><b>${money(balance)}</b></div>${person.map(r=>`<div class="tvx-receivable-job"><div><strong>${esc(r.x.description||'Servis işi')}</strong><div class="sub">${esc(r.x.date||'')} · İş: ${money(r.x.total)} · TERMOVEX payı: ${money(r.x.businessShare)} · Bekleyen: ${money(r.due)}</div></div><button class="btn done" type="button" onclick="markStaffPaymentReceived(${r.i})">Ödeme Alındı</button></div>`).join('')}<div class="actions tvx-receivable-actions"><button class="btn light" type="button" onclick="staffReceivablePdf(decodeURIComponent('${encodedName}'),false)">PDF oluştur</button><button class="btn whatsapp" type="button" onclick="staffReceivablePdf(decodeURIComponent('${encodedName}'),true)">Gönder</button></div></div>`}).join('')}</div>`:'<div class="empty">Ustalardan bekleyen bir ödeme bulunmuyor.</div>'}${collected.length?`<details class="tvx-collected-details"><summary><span>Tahsil edilen ödemeler</span><b>${collected.length} kayıt · ${money(paid)}</b></summary><div class="list">${collected.map(r=>`<div class="item"><div><strong>${esc(r.x.technician||'İsimsiz usta')} · ${esc(r.x.description||'Servis işi')}</strong><div class="sub">Ödeme alındı: ${esc(r.x.receivedAt||'Tarih yok')} · Tahsil edilen: ${money(r.received)}</div></div><span class="badge" style="color:#16834a">Tahsil edildi</span></div>`).join('')}</div></details>`:''}</div>`}

// Yerel ağ üzerinden bulutsuz çift yönlü senkronizasyon.
function tvxMergeRemotePayload(content,quiet=false){try{let incoming=typeof content==='string'?JSON.parse(content):content;if(incoming?.app&&incoming.app!=='TERMOVEX.PRO')throw Error('Bu dosya TERMOVEX.PRO verisi değil.');let remote=incoming.data||incoming;if(!remote||typeof remote!=='object')throw Error('Uzak cihazdan veri alınamadı.');let tombs=[...(db._tvxTombstones||[]),...(remote._tvxTombstones||[])],tombMap=new Map();tombs.forEach(t=>{let k=t.type+'|'+t.id,old=tombMap.get(k);if(!old||Number(t.deletedAt)>Number(old.deletedAt))tombMap.set(k,t)});KEYS.filter(k=>k!=='settings').forEach(k=>{let local=Array.isArray(db[k])?db[k]:[],other=Array.isArray(remote[k])?remote[k]:[],map=new Map(local.map(r=>[r._tvxId||r.id||tvxId(),r]));other.forEach(r=>{if(!r||typeof r!=='object')return;let id=r._tvxId||r.id;if(!id){id=tvxId();r._tvxId=id}let old=map.get(id);if(!old||Number(r._tvxUpdatedAt||0)>=Number(old._tvxUpdatedAt||0))map.set(id,r)});let arr=[...map.values()];arr=arr.filter(r=>{let t=tombMap.get(k+'|'+(r._tvxId||r.id));return !t||Number(r._tvxUpdatedAt||0)>Number(t.deletedAt||0)});if(k==='supplierPriceCatalog'){
 const catalogMap=new Map();
 arr.forEach(r=>{const key=r.sourceKey||r._tvxId||r.id;if(!key)return;const prev=catalogMap.get(key);if(!prev){catalogMap.set(key,r);return;}
  const candidates=[prev,r].filter(x=>x.manualPriceUpdate).sort((a,b)=>Number(b._tvxUpdatedAt||0)-Number(a._tvxUpdatedAt||0));
  const chosen={...(Number(r._tvxUpdatedAt||0)>=Number(prev._tvxUpdatedAt||0)?r:prev)};
  if(candidates.length){chosen.price=candidates[0].price;chosen.manualPriceUpdate=true;}
  if(prev.salePrice!==undefined)chosen.salePrice=prev.salePrice;else if(r.salePrice!==undefined)chosen.salePrice=r.salePrice;
  catalogMap.set(key,chosen);
 });
 arr=[...catalogMap.values()];
 }db[k]=arr});db._tvxTombstones=[...tombMap.values()].slice(-5000);const localSettings=db.settings||{},remoteSettings=remote.settings||{},localAccess=localSettings.staffAccess||{},remoteAccess=remoteSettings.staffAccess||{},mergedAccess={...localAccess};Object.keys(remoteAccess).forEach(key=>{const incoming=remoteAccess[key],current=mergedAccess[key];if(!current||Number(incoming?.updatedAt||0)>=Number(current?.updatedAt||0))mergedAccess[key]=incoming});db.settings={...localSettings,...remoteSettings,staffAccess:mergedAccess};tvxEnsureRecordIds();tvxSnapshotMap=tvxBuildSnapshot();save();if(!quiet){let el=document.getElementById('tvxSyncStatus');if(el)el.textContent='Senkronizasyon tamamlandı · '+syncedNow().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}return true}catch(err){console.warn('TERMOVEX local sync',err);if(!quiet)alert('Senkronizasyon tamamlanamadı: '+(err.message||'Veri okunamadı.'));return false}}
window.receiveLocalSync=function(content){return tvxMergeRemotePayload(content,false)};
function tvxSavePairCode(){let code=document.getElementById('tvxPairCode')?.value.trim()||'';if(code.length<6){alert('Bağlantı kodu en az 6 karakter olmalı.');return}localStorage.setItem('tvpro_local_sync_secret',code);tvxPublishSyncData();let status=document.getElementById('tvxSyncStatus');if(status)status.textContent='Yerel bağlantı kodu kaydedildi. Diğer cihazda da aynı kodu kullanın.'}
function tvxStartLocalSync(){let native=window.TermovexNative;if(!native?.startLocalSyncServer){alert('Yerel ağ senkronizasyonu bu Android sürümünde bulunamadı.');return}let address=native.startLocalSyncServer();let el=document.getElementById('tvxLocalAddress');if(el)el.textContent=address||'IP adresi alınamadı';let status=document.getElementById('tvxSyncStatus');if(status)status.textContent='Bu cihazın paylaşımı açık. Diğer telefon da aynı Wi‑Fi ağına bağlı olmalı.'}
function tvxSyncWithPeer(){let host=document.getElementById('tvxPeerAddress')?.value.trim(),status=document.getElementById('tvxSyncStatus'),native=window.TermovexNative;if((localStorage.getItem('tvpro_local_sync_secret')||'').length<6){alert('Önce her iki cihazda aynı en az 6 karakterli yerel bağlantı kodunu kaydedin.');return}if(!host){alert('Diğer telefonun ekranda görünen IP adresini girin.');return}if(!native?.syncWithDevice){alert('Yerel ağ senkronizasyonu bu Android sürümünde bulunamadı.');return}tvxStartLocalSync();if(status)status.textContent='Diğer cihazla bağlantı kuruluyor…';try{let response=native.syncWithDevice(host,tvxSyncPayload());if(!response){if(status)status.textContent='Bağlantı kurulamadı. IP adresini ve aynı Wi‑Fi ağını kontrol edin.';return}let ok=tvxMergeRemotePayload(response,true);if(status)status.textContent=ok?'İki cihazın verileri birleştirildi.':'Senkronizasyon başarısız.'}catch(e){if(status)status.textContent='Bağlantı kurulamadı. '+(e.message||'Ağ ayarlarını kontrol edin.')}}
function tvxLocalSyncPanelHtml(){let enabled=localStorage.getItem('tvpro_device_id')||'';if(!enabled){enabled=tvxId();localStorage.setItem('tvpro_device_id',enabled)}let pairCode=localStorage.getItem('tvpro_local_sync_secret')||'';return `<div class="panel tvx-sync-panel"><h2>Bulutsuz cihazlar arası bağlantı</h2><p class="muted">İki telefon/tablet aynı Wi‑Fi ağına bağlıyken birbirlerinin yerel IP adreslerini kullanarak verileri karşılıklı birleştirebilir. İnternet hesabı veya bulut aboneliği gerekmez. Her iki cihazda da bu sayfayı açıp paylaşımı başlatın.</p><div class="field"><label>Her iki cihaza girilecek ortak bağlantı kodu</label><input id="tvxPairCode" type="password" minlength="6" maxlength="64" value="${esc(pairCode)}" placeholder="En az 6 karakter"></div><button class="btn light" type="button" onclick="tvxSavePairCode()">Bağlantı kodunu kaydet</button><div class="tvx-sync-device"><span>Bu cihazın yerel adresi</span><strong id="tvxLocalAddress">Paylaşım henüz başlatılmadı</strong><button class="btn light" type="button" onclick="tvxStartLocalSync()">Bu cihazda paylaşımı aç</button></div><div class="field"><label>Diğer telefonun IP adresi</label><input id="tvxPeerAddress" type="text" inputmode="decimal" placeholder="Örn. 192.168.1.25"></div><button class="btn gold" type="button" onclick="tvxSyncWithPeer()">İki cihazı senkronize et</button><p class="tvx-sync-status" id="tvxSyncStatus" aria-live="polite">Yerel ağ senkronizasyonu kapalı.</p><p class="muted small">Not: Bu özellik aynı yerel ağda veri aktarımı sağlar; cihazlar birbirinden uzaktayken veya farklı Wi‑Fi ağlarındayken çalışmaz. Günlük yedek için Veri Yedeği bölümünü de kullanın.</p></div>`}

// Personel hesapları ve sayfa bazlı yetki yönetimi.
function tvxInlineStaffCreateHtml(){return `<div class="panel tvx-inline-staff-create"><h3>＋ Usta Ekle</h3><p class="muted">Yeni teknisyeni buradan kaydedin. Kayıt, Personel bölümündeki usta listesine de eklenir.</p><form id="tvxInlineStaffForm" onsubmit="addStaff(event)"><div class="grid"><div class="field"><label>Usta / teknisyen adı soyadı</label><input name="name" required maxlength="100" placeholder="Adı Soyadı"></div><div class="field"><label>Telefon</label><input name="phone" type="tel" placeholder="05…"></div></div><div class="field"><label>Çalışma şekli</label><select name="workType"><option value="Taşeron">Taşeron usta (%50 / %50)</option><option value="Personel">TERMOVEX kendi personeli</option></select></div><div class="field"><label>Uzmanlık alanları</label><div class="expertise-options">${settingOptions('staffExpertiseOptions',['Kombi','Klima','Kombi ve Klima','Elektrik','Sıva','Boya','Kırımcı','Havalandırmacı']).map(v=>`<label><input type="checkbox" name="expertiseOption" value="${esc(v)}"> ${esc(v)}</label>`).join('')}</div><input name="expertiseOther" placeholder="Diğer uzmanlık (isteğe bağlı)"></div><button class="btn gold" type="submit">Ustayı kaydet ve yetki tanımla</button></form></div>`}
function tvxStaffAccessPanelHtml(){
  let staff=db.staff||[],access=tvxStaffAccessStore(),createForm=tvxInlineStaffCreateHtml();
  if(!staff.length)return `<div class="panel tvx-access-panel"><h2>Personel yetki ata</h2><p class="muted">Henüz usta kaydı yok. Aşağıdaki formdan doğrudan usta ekleyip ardından şifresini ve yetkilerini tanımlayabilirsiniz.</p>${createForm}</div>`;
  return `${createForm}<div class="panel tvx-access-panel"><h2>Personel yetki ata</h2><p class="muted">Her personele ayrı şifre verin. Önce hangi bölümleri görebileceğini, sonra Ekle / Düzenle / Sil işlemlerinden hangilerini yapabileceğini seçin. Personel kayıtları ve yetki bilgileri internet senkronizasyonu veri paketine dahildir.</p>
  ${staff.map((person,i)=>{let key=tvxStaffAccessKey(person),a=access[key]||{},perms=Array.isArray(a.permissions)?a.permissions:['Randevular','Müşteriler','Servisler','Takvim'];
    return `<section class="tvx-staff-access-card"><div class="tvx-staff-access-heading"><div><strong>${esc(person.name||'İsimsiz personel')}</strong><div class="sub">${esc(person.phone||'Telefon kayıtlı değil')} · ${esc(person.expertise||'Uzmanlık belirtilmedi')}</div></div><span class="tvx-access-state ${a.passwordHash?'is-ready':''}">${a.passwordHash?'Şifre tanımlı':'Şifre bekliyor'}</span></div>
    <div class="field"><label>${a.passwordHash?'Yeni şifre belirle (değiştirmek için)':'Personel giriş şifresi'}</label><input id="tvxStaffPassword_${i}" type="password" minlength="4" maxlength="64" autocomplete="new-password" placeholder="En az 4 karakter"></div>
    <div class="tvx-permission-guide"><b>Bölüm ve işlem izinleri</b><span>İşaretli bölüm personele görünür. Ekle, Düzenle ve Sil izinlerini ayrıca seçin.</span></div>
    <div class="tvx-permission-grid-head"><strong>Bölüm erişimi</strong><strong>İşlem izinleri</strong></div>
    <div class="tvx-permission-grid">${TVX_PERMISSION_PAGES.map(p=>{let acts=a.pageActions&&Array.isArray(a.pageActions[p])?a.pageActions[p]:['create','edit','delete'];return `<div class="tvx-permission-row"><label class="tvx-permission-page"><input type="checkbox" data-staff-index="${i}" data-staff-view="1" data-permission="${esc(p)}" ${perms.includes(p)?'checked':''}><strong>${esc(p)}</strong></label><div class="tvx-permission-actions">${[['create','Ekle'],['edit','Düzenle'],['delete','Sil']].map(([action,label])=>`<label><input type="checkbox" data-staff-action-index="${i}" data-action-page="${esc(p)}" data-action="${action}" ${acts.includes(action)?'checked':''}>${label}</label>`).join('')}</div></div>`}).join('')}</div>
    <div class="actions"><button class="btn gold" type="button" onclick="tvxSaveStaffAccess(${i})">Yetkileri kaydet</button><button class="btn light" type="button" onclick="tvxEnableStaffDevice(${i})">Bu telefonu bu personele sınırla</button></div>
    <p class="muted small">“Bu telefonu sınırla” düğmesine personelin kendi telefonunda, bilgiler senkronize edildikten sonra basın. Bu cihaz bir sonraki açılışta personel şifresi ister.</p></section>`}).join('')}</div>`
}
async function tvxSaveStaffAccess(i){
  let person=db.staff[i];if(!person)return;let key=tvxStaffAccessKey(person),access=tvxStaffAccessStore(),old=access[key]||{},pwd=document.getElementById('tvxStaffPassword_'+i)?.value||'';
  let checks=[...document.querySelectorAll(`input[data-staff-index="${i}"][data-staff-view]:checked`)].map(x=>x.dataset.permission);
  if(!checks.length){alert('Personele en az bir bölüm görüntüleme yetkisi verin.');return}
  let pageActions={};checks.forEach(p=>{pageActions[p]=[...document.querySelectorAll(`input[data-staff-action-index="${i}"][data-action-page]:checked`)].filter(x=>x.dataset.actionPage===p).map(x=>x.dataset.action)});
  let hash=old.passwordHash||'';
  if(pwd){if(pwd.length<4){alert('Personel şifresi en az 4 karakter olmalı.');return}if(!window.TermovexNative?.hashStaffPassword){alert('Güvenli personel şifresi özelliği bu Android sürümünde yok.');return}hash=window.TermovexNative.hashStaffPassword(pwd);if(!hash){alert('Şifre güvenli biçimde kaydedilemedi.');return}}
  if(!hash){alert('Önce personel için bir giriş şifresi belirleyin.');return}
  access[key]={staffName:person.name,staffPhone:person.phone||'',passwordHash:hash,permissions:checks,pageActions,updatedAt:Date.now()};save();alert('Personel şifresi ve bölüm/işlem yetkileri kaydedildi. Diğer telefona aktarmak için yerel senkronizasyonu çalıştırın.');
}
function tvxEnableStaffDevice(i){let s=db.staff[i],a=tvxStaffAccessStore()[tvxStaffAccessKey(s)];if(!s||!a?.passwordHash){alert('Önce bu personel için şifre ve yetki kaydedin.');return}if(!confirm('Bu cihaz bir sonraki açılışta yalnızca '+s.name+' personel hesabıyla kullanılacak. Yönetici modu için cihazın yönetici PIN kodu gerekir. Devam edilsin mi?'))return;localStorage.setItem('tvpro_staff_device_mode','1');localStorage.setItem('tvpro_staff_device_user',tvxStaffAccessKey(s));tvxCurrentStaffSession=null;tvxShowStaffLogin()}
function tvxShowStaffLogin(){if(localStorage.getItem('tvpro_staff_device_mode')!=='1'||tvxCurrentStaffSession)return;let key=localStorage.getItem('tvpro_staff_device_user')||'',a=tvxStaffAccessStore()[key];if(!a){alert('Bu cihaz için personel hesabı bulunamadı. Yönetici PIN koduyla yönetici moduna dönün veya cihazları senkronize edin.');}document.getElementById('tvxStaffLoginModal')?.remove();let name=a?.staffName||'Personel';document.body.insertAdjacentHTML('beforeend',`<div class="tvx-modal-backdrop tvx-login-backdrop" id="tvxStaffLoginModal"><section class="tvx-modal-card tvx-staff-login-card"><header class="tvx-modal-header"><div><span class="tvx-modal-kicker">PERSONEL GİRİŞİ</span><h2>${esc(name)}</h2><p>Size tanımlanan personel şifresini girin.</p></div></header><form onsubmit="tvxStaffLogin(event,'${esc(key)}')"><div class="field"><label>Personel şifresi</label><input id="tvxStaffLoginPassword" type="password" minlength="4" required autocomplete="current-password"></div><p id="tvxStaffLoginError" class="tvx-login-error" aria-live="polite"></p><button class="btn gold" type="submit">Personel olarak giriş yap</button><button class="btn light" type="button" onclick="tvxManagerUnlock()">Yönetici PIN'i ile çıkış</button></form></section></div>`);setTimeout(()=>document.getElementById('tvxStaffLoginPassword')?.focus(),40)}
function tvxStaffLogin(e,key){e.preventDefault();let access=tvxStaffAccessStore()[key],pwd=document.getElementById('tvxStaffLoginPassword').value,native=window.TermovexNative;if(!access?.passwordHash||!native?.verifyStaffPassword||!native.verifyStaffPassword(pwd,access.passwordHash)){document.getElementById('tvxStaffLoginError').textContent='Personel şifresi hatalı veya hesap senkronize edilmemiş.';return}tvxCurrentStaffSession={key,name:access.staffName,permissions:access.permissions||[],pageActions:access.pageActions||null};document.getElementById('tvxStaffLoginModal')?.remove();page='Özet';render()}
window.tvxCompleteStaffEarlyLogin=function(){if(localStorage.getItem('tvpro_staff_login_verified')!=='1')return;localStorage.removeItem('tvpro_staff_login_verified');const key=localStorage.getItem('tvpro_staff_device_user')||'',account=tvxStaffAccessStore()[key];if(!account?.passwordHash){alert('Personel hesabı bu cihazda bulunamadı. Önce ana cihazla senkronize edin.');return}tvxCurrentStaffSession={key,name:account.staffName,permissions:account.permissions||[],pageActions:account.pageActions||null};document.getElementById('tvxStaffLoginModal')?.remove();page='Özet';render()};
function tvxManagerUnlock(){let pin=prompt('Yönetici PIN kodunu girin:');if(pin===null)return;if(!window.TermovexNative?.verifyAppPassword?.(pin)){alert('Yönetici PIN kodu hatalı.');return}localStorage.removeItem('tvpro_staff_device_mode');localStorage.removeItem('tvpro_staff_device_user');tvxCurrentStaffSession=null;document.getElementById('tvxStaffLoginModal')?.remove();page='Özet';render()}

// Ayarlar sayfasına istenen personel ve yerel senkronizasyon panellerini yerleştir.
function tvxApplySessionViewRestrictions(){if(!tvxCurrentStaffSession)return;if(page==='Özet'){document.querySelectorAll('#app .quick button').forEach(btn=>{let call=btn.getAttribute('onclick')||'',m=call.match(/go\(['\"]([^'\"]+)['\"]\)/);if(!m)return;let target=m[1];if(target==='Teknik Servis')target='Servisler';if(target==='Ustalar')target='Personel';if(target!=='Özet'&&!tvxAllowed(target))btn.remove()});if(!tvxAllowed('Randevular')){let heading=[...document.querySelectorAll('#app h2')].find(h=>h.textContent.trim()==='Randevu Listesi');if(heading){let node=heading;while(node){let next=node.nextElementSibling;node.remove();node=next}}}return;}
  const app=document.getElementById('app');if(!app)return;
  app.querySelectorAll('form[onsubmit]').forEach(form=>{let info=tvxPermissionFromHandler(form.getAttribute('onsubmit')||'',page);if(info&&!tvxMayAct(info.page,info.action)){form.querySelectorAll('input,select,textarea,button[type=submit]').forEach(el=>el.disabled=true);form.classList.add('tvx-readonly-form');}});
  app.querySelectorAll('button[onclick]').forEach(btn=>{let info=tvxPermissionFromHandler(btn.getAttribute('onclick')||'',page);if(info&&!tvxMayAct(info.page,info.action))btn.remove();});
}
render=function(){tvxOriginalRender();if(tvxCurrentStaffSession){let headings=document.querySelectorAll('#app h1');if(headings.length)headings[0].insertAdjacentHTML('afterend',`<div class="tvx-session-strip"><span>Personel oturumu: <strong>${esc(tvxCurrentStaffSession.name)}</strong></span><button type="button" onclick="tvxLogoutStaff()">Oturumu kapat</button></div>`);tvxApplySessionViewRestrictions()} };
function tvxLogoutStaff(){tvxCurrentStaffSession=null;tvxShowStaffLogin()}

// Ana PIN doğrulandıktan sonra personel cihazlarında ikinci aşama personel girişi aç.
let tvxOriginalHandleAppLock=handleAppLock;
handleAppLock=function(e){let result=tvxOriginalHandleAppLock(e);if(document.getElementById('appLock')?.style.display==='none'&&localStorage.getItem('tvpro_staff_device_mode')==='1'){setTimeout(tvxShowStaffLogin,80)}return result};

// Yedekleme içeriği tam aktarılır, yerel LAN sync ise kayıtları güvenli anahtarlarla birleştirir.
const tvxOriginalApplyBackupContent=applyBackupContent;
applyBackupContent=function(content){let result=tvxOriginalApplyBackupContent(content);tvxEnsureRecordIds();tvxSnapshotMap=tvxBuildSnapshot();tvxPublishSyncData();return result};


// TERMOVEX PRO 1.3.4 - final presentation and accounting rules.
if (Array.isArray(pages)) { const ix = pages.indexOf('Yedekleme'); if (ix >= 0) pages.splice(ix, 1); }

// Para değerlerinde küsurat yalnızca gerçekten varsa gösterilir.
money = function (n) {
  const value = Number(n) || 0;
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
};

// Eski sürümlerde taşeron işi açılınca oluşturulan otomatik gelir/gider hareketlerini düzelt.
// Tahsil edilmemiş TERMOVEX payı yalnızca bekleyen alacakta kalır; tahsil edilen tutar gelir olur.
function tvxMigrateStaffReceivableLedgerV2() {
  db.staffAccounts = Array.isArray(db.staffAccounts) ? db.staffAccounts : [];
  db.transactions = Array.isArray(db.transactions) ? db.transactions : [];
  db.settings = db.settings || {};
  if (db.settings.staffReceivableAccountingV2) return;
  const legacyRows = new Set();
  db.staffAccounts.forEach(account => {
    if (!account || typeof account !== 'object') return;
    if (!account.key) account.key = 'STAFF-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    db.transactions.forEach(tx => {
      if (tx && tx.sourceKey === account.key && String(tx.workType || '').toLocaleLowerCase('tr-TR') === 'taşeron') legacyRows.add(tx);
    });
    const paid = Math.min(Math.max(0, Number(account.receivedAmount) || 0), Math.max(0, Number(account.businessShare) || 0));
    account.receivedAmount = paid;
    if (paid > 0) {
      const receivedDate = String(account.receivedAt || account.date || localDateKey(syncedNow())).slice(0, 10);
      account.receivedAt = receivedDate;
      let receipt = db.transactions.find(tx => tx && tx.staffAccountKey === account.key);
      if (!receipt) {
        receipt = {
          type: 'Gelir', title: 'Usta tahsilatı - ' + (account.technician || 'Usta') + ' - ' + (account.description || 'Servis işi'),
          amount: paid, date: receivedDate, name: account.technician || '', category: 'Usta tahsilatı',
          paymentMethod: 'Ustadan tahsilat', detail: 'Taşeron işinden tahsil edilen TERMOVEX payı',
          staffAccountKey: account.key, staffReceivablePayment: true
        };
        db.transactions.push(receipt);
      } else {
        Object.assign(receipt, { type: 'Gelir', amount: paid, date: receivedDate, category: 'Usta tahsilatı', staffReceivablePayment: true });
      }
    }
  });
  db.transactions = db.transactions.filter(tx => !legacyRows.has(tx));
  db.settings.staffReceivableAccountingV2 = true;
  localStorage.setItem('tvpro_db', JSON.stringify(db));
}

// Yeni taşeron işi muhasebeye doğrudan gelir/gider yazılmaz; %50 TERMOVEX payı alacak olarak açılır.
postStaffJob = function (source, job, amount) {
  const technician = String(job?.technician || '').trim();
  const value = Math.round((Number(amount) || 0) * 100) / 100;
  if (!technician || technician === 'Atanmadı' || value <= 0 || job?.accountingProcessed) return;
  const staff = (db.staff || []).find(x => String(x.name || '').trim().toLocaleLowerCase('tr-TR') === technician.toLocaleLowerCase('tr-TR'));
  const workType = staff?.workType || 'Taşeron';
  if (workType !== 'Taşeron') return;
  db.staffAccounts = Array.isArray(db.staffAccounts) ? db.staffAccounts : [];
  const businessShare = Math.round(value * 50) / 100;
  const staffShare = Math.round((value - businessShare) * 100) / 100;
  const key = source + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  const date = String(job.date || localDateKey(syncedNow())).slice(0, 10);
  const description = (job.customer || 'Müşteri') + ' · ' + (job.title || job.serviceType || job.device || 'Servis işi');
  job.accountingProcessed = true;
  job.accountingKey = key;
  db.staffAccounts.push({ key, source, technician, description, date, total: value, businessShare, staffShare, receivedAmount: 0, receivedAt: '', type: 'Taşeron Hakedişi', workType: 'Taşeron' });
};

// Ödeme alındığında bekleyen alacak kapanır ve aynı tutar bir kez Gelir kaydına alınır.
markStaffPaymentReceived = function (i) {
  const account = db.staffAccounts?.[i];
  if (!account) return;
  const due = staffReceivableAmount(account);
  if (due <= 0) { alert('Bu işin TERMOVEX payı zaten tahsil edilmiş.'); return; }
  if (!confirm((account.technician || 'Usta') + ' tarafından gönderilen ' + money(due) + ' tutarındaki ödeme alındı olarak işaretlensin ve Gelir kaydına aktarılsın mı?')) return;
  account.receivedAmount = Math.min(Number(account.businessShare) || 0, (Number(account.receivedAmount) || 0) + due);
  account.receivedAt = localDateKey(syncedNow());
  db.transactions = Array.isArray(db.transactions) ? db.transactions : [];
  let receipt = db.transactions.find(tx => tx && tx.staffAccountKey === account.key);
  if (!receipt) {
    receipt = {
      type: 'Gelir', title: 'Usta tahsilatı - ' + (account.technician || 'Usta') + ' - ' + (account.description || 'Servis işi'),
      amount: account.receivedAmount, date: account.receivedAt, name: account.technician || '',
      category: 'Usta tahsilatı', paymentMethod: 'Ustadan tahsilat',
      detail: 'Tahsil edilen TERMOVEX payı', staffAccountKey: account.key, staffReceivablePayment: true
    };
    db.transactions.push(receipt);
  } else {
    Object.assign(receipt, { type: 'Gelir', amount: account.receivedAmount, date: account.receivedAt, category: 'Usta tahsilatı', staffReceivablePayment: true });
  }
  save();
  alert('Ödeme tahsil edildi ve Gelir bölümüne kaydedildi.');
};

// Bekleyen ve tahsil edilmiş ödemeler ayrı ayrı açılır/kapanır.
// Yanlışlıkla tahsil edildi işaretlenen usta ödemesini geri al.
// Bağlı Gelir hareketi kaldırılır ve işin tamamı yeniden bekleyen tahsilata döner.
function undoStaffPaymentReceived(i) {
  const account = db.staffAccounts?.[i];
  if (!account) return;
  const received = Math.min(Math.max(0, Number(account.receivedAmount) || 0), Math.max(0, Number(account.businessShare) || 0));
  if (received <= 0) {
    alert('Bu iş için geri alınacak tahsilat bulunmuyor.');
    return;
  }
  const technician = account.technician || 'Usta';
  const description = account.description || 'Servis işi';
  if (!confirm(`${technician} · ${description} için ${money(received)} tutarındaki tahsilat geri alınsın mı?\n\nİlgili Gelir kaydı silinecek ve tutar yeniden Bekleyen Tahsilat bölümüne taşınacak.`)) return;

  db.transactions = Array.isArray(db.transactions) ? db.transactions : [];
  // Yalnızca ilgili staffAccountKey ile oluşturulmuş otomatik usta tahsilatını kaldır.
  db.transactions = db.transactions.filter(tx => !(tx && tx.staffAccountKey === account.key && tx.staffReceivablePayment));
  account.receivedAmount = 0;
  account.receivedAt = '';
  account.paymentReversedAt = localDateKey(syncedNow());
  account.paymentReversalCount = (Number(account.paymentReversalCount) || 0) + 1;
  save();
  alert('Tahsilat geri alındı. Tutar Bekleyen Tahsilat bölümüne döndü ve Gelir hesabından çıkarıldı.');
}

staffReceivablesHtml = function () {
  const accounts = Array.isArray(db.staffAccounts) ? db.staffAccounts : [];
  const rows = accounts.map((x, i) => ({ x, i, due: staffReceivableAmount(x) })).filter(r => r.due > 0)
    .sort((a, b) => (a.x.technician || '').localeCompare(b.x.technician || '', 'tr-TR') || (b.x.date || '').localeCompare(a.x.date || ''));
  const collected = accounts.map((x, i) => ({ x, i, received: Math.min(Number(x.receivedAmount) || 0, Number(x.businessShare) || 0) }))
    .filter(r => r.received > 0).sort((a, b) => (b.x.receivedAt || '').localeCompare(a.x.receivedAt || ''));
  const total = rows.reduce((n, r) => n + r.due, 0);
  const paid = collected.reduce((n, r) => n + r.received, 0);
  const grouped = [...new Set(rows.map(r => r.x.technician || 'İsimsiz usta'))];
  return `<div class="panel tvx-receivables-panel">
    <div class="tvx-panel-heading"><div><h2>Ustadan Alacaklar</h2><p class="muted">Taşeron işlerinde iş bedelinin %50'si TERMOVEX payıdır. Ödeme alınana kadar bekleyen tahsilatta görünür; “Ödeme Alındı” seçilince Gelir'e aktarılır.</p></div>
    <div class="tvx-receivable-total"><span>Beklenen tahsilat</span><strong>${money(total)}</strong></div></div>
    <details class="tvx-pending-details"><summary><span>Bekleyen ödemeler</span><b>${rows.length} iş · ${money(total)}</b></summary>
    ${rows.length ? `<div class="list">${grouped.map(name => {
      const person = rows.filter(r => (r.x.technician || 'İsimsiz usta') === name);
      const balance = person.reduce((n, r) => n + r.due, 0);
      const encodedName = encodeURIComponent(name).replace(/'/g, '%27');
      return `<div class="item tvx-pending-person"><div class="tvx-person-top"><div><strong>${esc(name)}</strong><div class="sub">${person.length} iş için bekleyen ödeme</div></div><b>${money(balance)}</b></div>
        ${person.map(r => `<div class="tvx-receivable-job"><div><strong>${esc(r.x.description || 'Servis işi')}</strong><div class="sub">${esc(r.x.date || '')} · İş: ${money(r.x.total)} · TERMOVEX payı: ${money(r.x.businessShare)} · Bekleyen: ${money(r.due)}</div></div><button class="btn done" type="button" onclick="markStaffPaymentReceived(${r.i})">Ödeme Alındı</button></div>`).join('')}
        <div class="actions tvx-receivable-actions"><button class="btn light" type="button" onclick="staffReceivablePdf(decodeURIComponent('${encodedName}'),false)">PDF oluştur</button><button class="btn whatsapp" type="button" onclick="staffReceivablePdf(decodeURIComponent('${encodedName}'),true)">Gönder</button></div></div>`;
    }).join('')}</div>` : `<div class="empty">Ustalardan bekleyen bir ödeme bulunmuyor.</div>`}
    </details>
    <details class="tvx-collected-details"><summary><span>Tahsil edilen ödemeler</span><b>${collected.length} kayıt · ${money(paid)}</b></summary>
      ${collected.length ? `<div class="list">${collected.map(r => `<div class="item"><div><strong>${esc(r.x.technician || 'İsimsiz usta')} · ${esc(r.x.description || 'Servis işi')}</strong><div class="sub">Ödeme alındı: ${esc(r.x.receivedAt || 'Tarih yok')} · Tahsil edilen: ${money(r.received)}</div></div><div class="actions" style="align-items:center"><span class="badge" style="color:#16834a">Tahsil edildi</span><button class="btn danger" type="button" onclick="undoStaffPaymentReceived(${r.i})">Ödeme Alınmadı</button></div></div>`).join('')}</div>` : `<div class="empty">Henüz tahsil edilmiş ödeme yok.</div>`}
    </details>
  </div>`;
};

// Ana sayfa randevu kartı: Sil ve tamamlandı işlemleri burada bulunmaz.
appointmentCards = function (search = false) {
  const today = localDateKey(syncedNow()), tomorrow = localTomorrowKey();
  const arr = filtered(db.appointments).filter(x => {
    const d = (x.date || '').slice(0, 10);
    if (search) return true;
    if (appointmentFilter === 'today') return d === today;
    if (appointmentFilter === 'tomorrow') return d === tomorrow;
    if (appointmentFilter === 'range') return (!rangeStart || d >= rangeStart) && (!rangeEnd || d <= rangeEnd);
    return true;
  }).sort((a, b) => (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31'));
  if (!arr.length) return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';
  return arr.map(x => {
    const i = db.appointments.indexOf(x), dt = (x.date || '').replace('T', ' ');
    const address = x.address || x.detail || '';
    const phone = x.phone || db.customers.find(c => c.name === x.customer)?.phone || '';
    return `<article class="item appointment"><div class="date"><strong>${esc(dt || 'Tarih belirtilmedi')}</strong></div><span class="service-tag">${esc(x.title || x.serviceType || 'Servis')}</span>
      <div class="customer"><span>${esc(x.customer || 'Müşteri')}</span><span class="time-badge">${esc((x.date || '').includes('T') ? x.date.slice(11, 16) : '--:--')}</span></div>
      <div class="detail">${phone ? 'Tel: ' + esc(phone) + '\n' : ''}${esc(address)}${x.amount ? '\n' + money(x.vatAmount || x.amount) : ''}${x.technician ? '\nUsta: ' + esc(x.technician) : ''}</div>
      <div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button></div></article>`;
  }).join('');
};

// Kaydedilen randevular: Sil yalnızca burada, Düzenle'nin yanında bulunur.
appointmentPageCards = function () {
  const arr = filtered(db.appointments).filter(x => {
    const d = (x.date || '').slice(0, 10);
    return appointmentPageFilter !== 'range' || ((!appointmentPageStart || d >= appointmentPageStart) && (!appointmentPageEnd || d <= appointmentPageEnd));
  }).sort((x, y) => {
    const now = syncedNow().getTime();
    let ta = x.date ? new Date(x.date).getTime() : Infinity, tb = y.date ? new Date(y.date).getTime() : Infinity;
    const fa = ta >= now, fb = tb >= now;
    if (fa !== fb) return fa ? -1 : 1;
    return fa ? ta - tb : tb - ta;
  });
  if (!arr.length) return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';
  return arr.map(x => {
    const i = db.appointments.indexOf(x), dt = (x.date || '').replace('T', ' '), address = x.address || x.detail || '';
    return `<article class="item appointment"><div class="date"><strong>${esc(dt || 'Tarih belirtilmedi')}</strong></div><span class="service-tag">${esc(x.serviceType || x.title || 'Servis')}</span>
      <div class="customer"><span>${esc(x.customer || 'Müşteri belirtilmedi')}</span><span class="time-badge">${esc((x.date || '').includes('T') ? (x.date || '').slice(11, 16) : '--:--')}</span></div>
      <div class="detail">${x.phone ? 'Telefon: ' + esc(x.phone) + '\n' : ''}${address ? 'Adres: ' + esc(address) + '\n' : ''}${x.title ? 'Hizmet: ' + esc(x.title) + '\n' : ''}${x.amount ? 'Ücret: ' + money(x.vatAmount || x.amount) + '\n' : ''}${x.note ? 'Not: ' + esc(x.note) + '\n' : ''}${x.technician && x.technician !== 'Atanmadı' ? 'Usta: ' + esc(x.technician) : ''}</div>
      ${appointmentTechnicianControl(i, x)}<div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button><button class="btn danger" onclick="del('appointments',${i})">Sil</button></div></article>`;
  }).join('');
};

// Görünümdeki menü, etiket ve muhasebe özetlerini son bir kez düzenle.
const tvxRenderBefore134 = render;
render = function () {
  if (page === 'Randevular') appointmentBulkEdit = false;
  tvxRenderBefore134();
  document.querySelectorAll('#app .quick .qtitle').forEach(el => {
    if (el.textContent.trim() === 'Teknik Servis') el.textContent = 'Teknik Servis Formu';
  });
  document.querySelectorAll('#app button[onclick*="appointmentBulkEdit"]').forEach(btn => btn.remove());
  if (page === 'Bankalar') {
    document.querySelectorAll('#app button[onclick^="sendBank("]').forEach(btn => { btn.textContent = 'Gönder'; });
  }
  if (page === 'Yedekleme') {
    const h = document.querySelector('#app h1');
    if (h) h.textContent = 'Ayarlar';
  }
  if (page === 'Muhasebe') {
    const stats = [...document.querySelectorAll('#app .accounting-stats .stat')];
    const sum = type => db.transactions.filter(x => x.type === type).reduce((n, x) => n + (Number(x.amount) || 0), 0);
    const expense = sum('Gider'), income = sum('Gelir');
    const expected = (db.staffAccounts || []).reduce((n, x) => n + staffReceivableAmount(x), 0);
    const values = [expense, income, expected, income - expense];
    const labels = ['Gider', 'Gelir', 'Beklenen tahsilat', 'Net kazanç'];
    stats.forEach((el, i) => {
      const label = el.querySelector('span'), value = el.querySelector('b');
      if (label) label.textContent = labels[i] || '';
      if (value) value.textContent = money(values[i] || 0);
    });
  }
};


// TERMOVEX PRO 1.3.6 - randevu seçenekleri, kampanya metinleri, personel ve finans görünümü.

// Randevu düzenleme listeleri Manuel Sayfa Ayarları'ndaki kaynakları doğrudan kullanır.
// Cihaz/hizmet türü: deviceTypes + appointmentServiceTypes; işlem: appointmentServices.
function tvxAppointmentBrandValues(device, current='') {
  const norm = v => String(v || '').trim();
  const stockKey = device === 'Kombi' ? 'stockKombiBrands' : device === 'Klima' ? 'stockKlimaBrands' : 'brands';
  const defaults = device === 'Kombi'
    ? ['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Viessmann','Diğer']
    : device === 'Klima'
      ? ['Arçelik','Beko','Daikin','Mitsubishi','Bosch','Vestel','Diğer']
      : ['Baymak','Demirdöküm','E.C.A.','Vaillant','Bosch','Arçelik','Beko','Daikin','Mitsubishi','Diğer'];
  const mapKey = device === 'Kombi' ? 'serviceKombiBrandModels' : device === 'Klima' ? 'serviceKlimaBrandModels' : '';
  const mappedBrands = mapKey && Array.isArray(db.settings[mapKey])
    ? db.settings[mapKey].map(line => String(line || '').split(':')[0].trim()).filter(Boolean) : [];
  return tvxAppointmentOptions([
    ...settingOptions(stockKey, defaults),
    ...settingOptions('brands', defaults),
    ...mappedBrands
  ].map(norm), current);
}
function tvxAppointmentModelValues(device, brand, current='') {
  const defaults = device === 'Kombi'
    ? ['Premix','Yoğuşmalı','Hermetik','Diğer']
    : device === 'Klima'
      ? ['Inverter','Duvar tipi','Salon tipi','Kaset tipi','Multi split','Diğer']
      : ['Diğer'];
  const stockKey = device === 'Kombi' ? 'stockKombiModels' : device === 'Klima' ? 'stockKlimaModels' : 'models';
  const mapped = serviceModelsFor(device || '', brand || '');
  return tvxAppointmentOptions([
    ...mapped,
    ...settingOptions(stockKey, defaults),
    ...settingOptions('models', defaults)
  ], current);
}
function tvxUpdateAppointmentEditorBrands() {
  const f = document.getElementById('tvxAppointmentEditForm'); if (!f) return;
  const select = f.elements.brand, old = select.value;
  const values = tvxAppointmentBrandValues(f.elements.serviceType.value);
  select.innerHTML = '<option value="">Marka seçin</option>' + values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  if (values.includes(old)) select.value = old;
  tvxUpdateAppointmentEditorModels();
}
function tvxUpdateAppointmentEditorModels() {
  const f = document.getElementById('tvxAppointmentEditForm'); if (!f) return;
  const select = f.elements.model, old = select.value;
  const values = tvxAppointmentModelValues(f.elements.serviceType.value, f.elements.brand.value);
  select.innerHTML = '<option value="">Model seçin</option>' + values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  if (values.includes(old)) select.value = old;
}

// Kampanya ve diğer hızlı cevapları özel pencerede düzenleme.
function tvxQuickReplyCategories() {
  return [...new Set(['Genel','Randevu','Kombi','Klima','Petek','Garanti','Ödeme','Kampanya',...(db.settings.quickReplies || []).map(r => r.category || 'Genel')])];
}
function editQuickReply(i) {
  const r = (db.settings.quickReplies || [])[i]; if (!r) return;
  document.getElementById('tvxQuickReplyEditModal')?.remove();
  const categories = tvxQuickReplyCategories();
  const category = r.category || 'Genel';
  document.body.insertAdjacentHTML('beforeend', `
    <div class="tvx-modal-backdrop" id="tvxQuickReplyEditModal" role="dialog" aria-modal="true" aria-labelledby="tvxQuickReplyEditTitle" onclick="if(event.target===this)closeQuickReplyEdit()">
      <section class="tvx-modal-card tvx-quick-reply-modal">
        <header class="tvx-modal-header"><div><span class="tvx-modal-kicker">HIZLI CEVAP YÖNETİMİ</span><h2 id="tvxQuickReplyEditTitle">Mesajı düzenle</h2><p>Başlığı, kategoriyi veya mesaj metnini değiştirebilirsin.</p></div><button class="tvx-modal-close" type="button" onclick="closeQuickReplyEdit()" aria-label="Kapat">×</button></header>
        <form onsubmit="saveQuickReplyEdit(event,${i})"><div class="tvx-modal-body">
          <div class="field"><label>Mesaj başlığı</label><input name="replyTitle" required maxlength="100" value="${esc(r.title || '')}"></div>
          <div class="field"><label>Kategori</label><select name="replyCategory">${categories.map(c => `<option value="${esc(c)}" ${c===category?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
          <div class="field"><label>Mesaj metni</label><textarea name="replyText" rows="6" required>${esc(r.text || '')}</textarea></div>
        </div><footer class="tvx-modal-footer"><button class="btn light" type="button" onclick="closeQuickReplyEdit()">Vazgeç</button><button class="btn gold" type="submit">Değişiklikleri kaydet</button></footer></form>
      </section>
    </div>`);
  document.body.classList.add('tvx-modal-open');
  setTimeout(() => document.querySelector('#tvxQuickReplyEditModal input[name="replyTitle"]')?.focus(), 40);
}
function closeQuickReplyEdit() {
  document.getElementById('tvxQuickReplyEditModal')?.remove();
  if (!document.getElementById('tvxAppointmentModal') && !document.getElementById('tvxStaffLoginModal')) document.body.classList.remove('tvx-modal-open');
}
function saveQuickReplyEdit(e, i) {
  e.preventDefault(); const r = (db.settings.quickReplies || [])[i]; if (!r) return;
  const f = e.target, title = f.elements.replyTitle.value.trim(), text = f.elements.replyText.value.trim(), category = f.elements.replyCategory.value;
  if (!title || !text) { alert('Başlık ve mesaj metni boş olamaz.'); return; }
  Object.assign(r, { title, text, category });
  replyCategoryFilter = category; closeQuickReplyEdit(); save();
}

// Personel uzmanlık seçimlerini hizala ve kayıtlı usta satırlarını kompakt hale getir.
function tvxCompactStaffList() {
  const heading = [...document.querySelectorAll('#app h2')].find(h => h.textContent.trim() === 'Kayıtlı Ustalar');
  const list = heading?.nextElementSibling;
  if (!list || !list.classList.contains('list')) return;
  list.classList.add('tvx-staff-list');
  list.querySelectorAll(':scope > .item').forEach(card => {
    card.classList.add('tvx-staff-card');
    const sub = card.querySelector('.sub');
    if (sub) {
      const parts = (sub.innerText || sub.textContent || '').split(/\s*\n\s*/).map(v => v.trim()).filter(Boolean);
      sub.textContent = parts.join('  ·  ');
    }
  });
}

// Hesaplamalar ekranındaki belirgin başlık ve açıklamalar.
function tvxEmphasizeCalculations() {
  const app = document.getElementById('app'); if (!app) return;
  app.querySelectorAll('h2,h3').forEach(el => {
    const t = el.textContent.trim();
    if (['Hesap Makinesi','KDV dahil fiyat','KDV hariç fiyat','Klima BTU Hesaplama'].includes(t)) el.classList.add('tvx-calc-red-heading');
  });
  app.querySelectorAll('label').forEach(el => {
    if (/^KDV (dahil|hariç) fiyatı girin$/i.test(el.textContent.trim())) el.classList.add('tvx-calc-red-label');
  });
}

// Muhasebe özeti: Gelir = usta tahsilatları hariç gelir; Toplam Gelir = tahsil edilen tüm gelirler.
// Bekleyen usta payı Gelir'e ancak Ödeme Alındı işaretlenince geçer.
function tvxIsOwnerExpense(tx){if(!tx||tx.type!=='Gider')return false;let text=((tx.category||'')+' '+(tx.title||'')+' '+(tx.detail||'')).toLocaleLowerCase('tr-TR');if(tx.sourceKey||tx.staffAccountKey||tx.staffReceivablePayment)return false;if(/usta\s*(hakediş|hakedis)|taşeron|tasaron|personel payı/.test(text))return false;return true}
function tvxRefreshAccountingLayout(){
 const app=document.getElementById('app');if(!app)return;const stats=app.querySelector('.accounting-stats');
 if(stats){const tx=Array.isArray(db.transactions)?db.transactions:[],sum=a=>a.reduce((n,x)=>n+(Number(x.amount)||0),0),expenses=sum(tx.filter(t=>tvxIsOwnerExpense(t))),income=tx.filter(t=>t.type==='Gelir'),regular=sum(income.filter(t=>!t.staffReceivablePayment&&t.category!=='Usta tahsilatı')),total=sum(income),staffPending=sum((db.staffAccounts||[]).map(x=>({amount:staffReceivableAmount(x)}))),otherPending=sum((db.otherReceivables||[]).map(x=>({amount:otherReceivablePending(x)}))),pending=staffPending+otherPending,net=total-expenses;
   const cards=[['Gider',expenses,'#b33b3b'],['Gelir',regular,'#16834a'],['Toplam Gelir',total,'#16834a'],['Beklenen tahsilat',pending,'#b36b12'],['Net kazanç',net,net>=0?'#16834a':'#b33b3b']];stats.innerHTML=cards.map(([label,value,color])=>`<div class="stat"><span>${label}</span><b style="color:${color}">${money(value)}</b></div>`).join('');}
 app.querySelectorAll('.accounting-accordion').forEach(d=>{let label=d.querySelector('summary')?.innerText||'';if(/Gelir işlemleri|Gider işlemleri/i.test(label))d.remove()});
 // Eski otomatik usta payı giderlerini gider listesinde işletme sahibinin gideri gibi göstermeyin.
 app.querySelectorAll('.accounting-movement-list .item').forEach(item=>{let b=item.querySelector('button[onclick*="editTransaction("]'),m=b?.getAttribute('onclick')?.match(/editTransaction\((\d+)\)/);if(!m)return;let tx=db.transactions[Number(m[1])];if(tx?.type==='Gider'&&!tvxIsOwnerExpense(tx))item.remove()});
}

const tvxRenderBefore136 = render;
render = function () {
  tvxRenderBefore136();
  if (page === 'Personel') tvxCompactStaffList();
  if (page === 'Hesaplamalar') tvxEmphasizeCalculations();
  if (page === 'Muhasebe') tvxRefreshAccountingLayout();
};


// Diğer Alacaklar: tahsil edilene kadar bekleyen alacak olarak kalır; tahsil edilince yalnızca bir kez Gelir'e yazılır.
function otherReceivablePending(row){return row&&row.status!=='Tahsil edildi'?(Number(row.amount)||0):0}
function addOtherReceivable(e){e.preventDefault();let f=e.currentTarget,fd=new FormData(f),debtor=String(fd.get('debtor')||'').trim(),description=String(fd.get('description')||'').trim(),amount=Number(fd.get('amount'));if(!debtor||!description||!(amount>0)){alert('Borçlu/alacaklı adı, açıklama ve sıfırdan büyük tutar girin.');return}db.otherReceivables.push({id:'OTHER-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),debtor,description,amount,date:String(fd.get('date')||localDateKey(syncedNow())),dueDate:String(fd.get('dueDate')||''),note:String(fd.get('note')||''),status:'Bekliyor',receivedAt:''});save();render();alert('Diğer alacak kaydedildi.')}
function editOtherReceivable(index){let row=db.otherReceivables[index];if(!row||row.status==='Tahsil edildi'){alert('Tahsil edilmiş kayıtlar düzenlenemez.');return}document.getElementById('tvxOtherReceivableEdit')?.remove();document.body.insertAdjacentHTML('beforeend',`<div class="tvx-modal-backdrop" id="tvxOtherReceivableEdit"><section class="tvx-modal-card"><header class="tvx-modal-header"><div><span class="tvx-modal-kicker">DİĞER ALACAK</span><h2>Alacağı düzenle</h2></div><button type="button" class="btn light" onclick="document.getElementById('tvxOtherReceivableEdit').remove()">Kapat</button></header><form onsubmit="saveOtherReceivableEdit(event,${index})"><div class="field"><label>Kişi / Firma</label><input name="debtor" value="${esc(row.debtor)}" required></div><div class="field"><label>Açıklama</label><input name="description" value="${esc(row.description)}" required></div><div class="grid"><div class="field"><label>Tutar (₺)</label><input name="amount" type="number" min="0.01" step="0.01" value="${Number(row.amount)||0}" required></div><div class="field"><label>Vade tarihi</label><input name="dueDate" type="date" value="${esc(row.dueDate||'')}"></div></div><div class="field"><label>Not</label><textarea name="note">${esc(row.note||'')}</textarea></div><div class="actions"><button class="btn gold" type="submit">Değişiklikleri kaydet</button></div></form></section></div>`)}
function saveOtherReceivableEdit(e,index){e.preventDefault();let row=db.otherReceivables[index];if(!row||row.status==='Tahsil edildi')return;let fd=new FormData(e.currentTarget),amount=Number(fd.get('amount'));if(!(amount>0)){alert('Tutar sıfırdan büyük olmalı.');return}Object.assign(row,{debtor:String(fd.get('debtor')||'').trim(),description:String(fd.get('description')||'').trim(),amount,dueDate:String(fd.get('dueDate')||''),note:String(fd.get('note')||'')});save();document.getElementById('tvxOtherReceivableEdit')?.remove();render()}
function markOtherReceivableReceived(index){let row=db.otherReceivables[index];if(!row||row.status==='Tahsil edildi')return;if(!confirm(`${row.debtor} için ${money(row.amount)} tutarındaki alacak tahsil edildi mi?`))return;let date=localDateKey(syncedNow()),existing=db.transactions.find(t=>t.otherReceivableId===row.id);if(existing){Object.assign(existing,{type:'Gelir',amount:Number(row.amount)||0,date,category:'Diğer alacak tahsilatı',title:`Diğer alacak tahsilatı · ${row.debtor}`,detail:row.description})}else{db.transactions.push({type:'Gelir',amount:Number(row.amount)||0,date,category:'Diğer alacak tahsilatı',title:`Diğer alacak tahsilatı · ${row.debtor}`,detail:row.description,otherReceivableId:row.id})}row.status='Tahsil edildi';row.receivedAt=date;save();render();alert('Alacak tahsil edildi ve Gelir / Toplam Gelir hesabına aktarıldı.')}
function deleteOtherReceivable(index){let row=db.otherReceivables[index];if(!row||row.status==='Tahsil edildi'){alert('Tahsil edilmiş kayıt geçmişte saklanır; buradan silinemez.');return}if(!confirm('Bu diğer alacak kaydı silinsin mi?'))return;db.otherReceivables.splice(index,1);save();render()}
function otherReceivablesHtml(){let rows=(db.otherReceivables||[]).map((x,i)=>({x,i,pending:otherReceivablePending(x)})),open=rows.filter(r=>r.pending>0).sort((a,b)=>(a.x.dueDate||'9999').localeCompare(b.x.dueDate||'9999')),paid=rows.filter(r=>r.pending===0).sort((a,b)=>(b.x.receivedAt||'').localeCompare(a.x.receivedAt||'')),total=open.reduce((n,r)=>n+r.pending,0);return `<details class="panel tvx-other-receivables"><summary class="tvx-collapsible-summary"><span><strong>Diğer Alacaklar</strong><small>${open.length} bekleyen kayıt</small></span><b>${money(total)}</b></summary><div class="tvx-other-body"><form class="tvx-other-form" onsubmit="addOtherReceivable(event)"><h3>Yeni diğer alacak ekle</h3><div class="grid"><div class="field"><label>Kişi / Firma</label><input name="debtor" placeholder="Örn. Müşteri / Firma" required></div><div class="field"><label>Açıklama</label><input name="description" placeholder="Alacağın nedeni" required></div></div><div class="grid"><div class="field"><label>Tutar (₺)</label><input name="amount" type="number" min="0.01" step="0.01" placeholder="0" required></div><div class="field"><label>Kayıt tarihi</label><input name="date" type="date" value="${localDateKey(syncedNow())}"></div><div class="field"><label>Vade tarihi</label><input name="dueDate" type="date"></div></div><div class="field"><label>Not</label><textarea name="note" rows="2" placeholder="İsteğe bağlı açıklama"></textarea></div><button class="btn gold" type="submit">Alacak kaydet</button></form><h3>Bekleyen diğer alacaklar</h3>${open.length?`<div class="list">${open.map(r=>`<div class="item"><div><strong>${esc(r.x.debtor)}</strong><div class="sub">${esc(r.x.description)} · Kayıt: ${esc(r.x.date||'-')} · Vade: ${esc(r.x.dueDate||'-')}</div>${r.x.note?`<div class="sub">${esc(r.x.note)}</div>`:''}</div><div class="tvx-other-amount">${money(r.pending)}</div><div class="actions"><button class="btn done" type="button" onclick="markOtherReceivableReceived(${r.i})">Ödeme Alındı</button><button class="btn light" type="button" onclick="editOtherReceivable(${r.i})">Düzenle</button><button class="btn danger" type="button" onclick="deleteOtherReceivable(${r.i})">Sil</button></div></div>`).join('')}</div>`:'<div class="empty">Bekleyen başka alacak bulunmuyor.</div>'}<details class="tvx-other-collected"><summary>Tahsil edilen diğer alacaklar · ${paid.length} kayıt</summary>${paid.length?`<div class="list">${paid.map(r=>`<div class="item"><div><strong>${esc(r.x.debtor)}</strong><div class="sub">${esc(r.x.description)} · Tahsil: ${esc(r.x.receivedAt||'-')}</div></div><b>${money(r.x.amount)}</b></div>`).join('')}</div>`:'<div class="empty">Tahsil edilen diğer alacak kaydı yok.</div>'}</details></div></details>`}


// Sayfa/işlem yetkilerinin kullanıcı etkileşimlerinde de uygulanması.
function tvxPermissionFromHandler(handler,fallbackPage){
  const code=String(handler||'');const match=code.match(/(?:window\.)?([A-Za-z_$][\w$]*)\s*\(/);if(!match)return null;const fn=match[1];if(['go','render','copyQuickReply','staffReceivablePdf','sendBank','printServiceForm','shareServiceWhatsApp','shareServiceInstagram','viewService','openCustomerCard','openStaffAccount','tvxLogoutStaff'].includes(fn))return null;
  let target=fallbackPage,action='';
  if(fn==='del'){const k=(code.match(/del\(\s*['"]([^'"]+)/)||[])[1];target=({customers:'Müşteriler',services:'Servisler',appointments:'Randevular',staff:'Personel',stock:'Yedek Parça',spareParts:'Yedek Parça',banks:'Bankalar',secondhand:'İkinci El Cihazlar',transactions:'Muhasebe',reminders:'Takvim'})[k]||target;action='delete'}
  else if(/^delete|^remove/i.test(fn))action='delete';
  else if(/^add|^create/i.test(fn))action='create';
  else if(/^edit|^save|^update|^assign|^complete|^mark|^receive|^undo|^cancel|^bulkSelect|^saveAll/i.test(fn))action='edit';
  else if(['loadAppointmentIntoService','updateAppointmentTechnician','sendAppointmentToTechnician'].includes(fn)){target='Randevular';action='edit'}
  if(fn==='saveQuickAccountingEntry')action='create';
  if(!action)return null;
  const explicit=({addCustomer:'Müşteriler',deleteCustomer:'Müşteriler',saveCustomerCard:'Müşteriler',addService:'Servisler',editService:'Servisler',addAppointment:'Randevular',editAppointment:'Randevular',saveAppointmentEditor:'Randevular',saveAllAppointments:'Randevular',updateAppointmentTechnician:'Randevular',addStaff:'Personel',editStaff:'Personel',addTransaction:'Muhasebe',editTransaction:'Muhasebe',deleteTransaction:'Muhasebe',markStaffPaymentReceived:'Muhasebe',undoStaffPaymentReceived:'Muhasebe',addOtherReceivable:'Muhasebe',editOtherReceivable:'Muhasebe',saveOtherReceivableEdit:'Muhasebe',markOtherReceivableReceived:'Muhasebe',deleteOtherReceivable:'Muhasebe',addBank:'Bankalar',addStock:'Yedek Parça',addSparePart:'Yedek Parça',addSecondhand:'İkinci El Cihazlar',addQuickReply:'Sosyal Medya',editQuickReply:'Sosyal Medya',saveQuickReplyEdit:'Sosyal Medya',deleteQuickReply:'Sosyal Medya',addReminder:'Takvim',completeReminder:'Takvim',deleteReminder:'Takvim',snoozeReminder:'Takvim'});
  if(explicit[fn])target=explicit[fn];return {page:target,action,fn};
}
function tvxGuardPermissionEvent(e){if(!tvxCurrentStaffSession)return;let el=e.target,info=null;
 if(e.type==='submit'){let form=el.closest?.('form');if(form)info=tvxPermissionFromHandler(form.getAttribute('onsubmit')||'',page)}
 else if(e.type==='click'){let btn=el.closest?.('button,[role="button"]');if(btn)info=tvxPermissionFromHandler(btn.getAttribute('onclick')||'',page)}
 else if(e.type==='change'){let control=el.closest?.('select[onchange],input[onchange]');if(control)info=tvxPermissionFromHandler(control.getAttribute('onchange')||'',page)}
 if(info&&!tvxMayAct(info.page,info.action)){e.preventDefault();e.stopImmediatePropagation();alert('Bu işlem için personel yetkiniz bulunmuyor. Yöneticiyle görüşün.');return false}
}
document.addEventListener('click',tvxGuardPermissionEvent,true);document.addEventListener('submit',tvxGuardPermissionEvent,true);document.addEventListener('change',tvxGuardPermissionEvent,true);

function tvxQuickToolsPageHtml(){return `<h1>Personel Yetki ve Bağlantı</h1><div class="panel"><div class="actions" style="justify-content:space-between"><p class="muted">Ustalar için ayrı giriş şifresi, bölüm görüntüleme ve işlem yetkileri.</p><button class="btn light" onclick="go('Özet')">Ana sayfaya dön</button></div>${tvxStaffAccessPanelHtml()}</div>${tvxLocalSyncPanelHtml()}<div class="panel tvx-sync-guide"><h2>Telefonlar birbirine nasıl bağlanır?</h2><ol><li>Önce ana tablette Personel bölümüne ustayı kaydedin; Hızlı İşlemler → Personel Yetki ve Bağlantı ekranından ona ayrı bir şifre verip görebileceği bölümleri ve Ekle / Düzenle / Sil izinlerini seçerek kaydedin.</li><li>Aynı TERMOVEX uygulamasını personelin telefonuna kurun. İlk açılışta uygulama PIN'i ile açın; ana tablet ve telefon aynı güvenilir Wi‑Fi ağına bağlansın.</li><li>Her iki cihazda Personel Yetki ve Bağlantı ekranını açıp aynı en az 6 karakterli bağlantı kodunu kaydedin.</li><li>İki cihazda da “Bu cihazda paylaşımı aç” düğmesine basın. Ekranda görünen yerel IP adreslerini not edin.</li><li>Ana tablette diğer telefonun IP adresini yazıp “İki cihazı senkronize et” düğmesine basın. Uygulama önce gelen kayıtları birleştirir, sonra birleştirilmiş veriyi karşı cihaza geri gönderir; işlem çift yönlüdür.</li><li>Personel hesabı ve yetkileri telefona geldikten sonra personelin telefonunda ilgili ustanın kartındaki “Bu telefonu bu personele sınırla” düğmesine basın. Bundan sonraki açılışta yönetici PIN'i yerine o personele verdiğiniz şifre sorulur; girişten sonra ekranda telefonun senkronizasyon IP adresi görünür.</li><li>Sonraki günlerde ana tablette aynı ekrandan telefonun görünen IP adresini girip “İki cihazı senkronize et” düğmesine basın. Personel telefonu açık ve personel girişi yapılmış olmalıdır; böylece ustanın eklediği kayıtlar tablete, tabletin güncel verileri de telefona aktarılır.</li></ol><p class="muted">Bu bağlantı bulut veya anlık sohbet değildir. Yalnızca aynı yerel Wi‑Fi ağında, kullanıcı tarafından başlatılan veri eşitlemesidir. Uzak ağdan çalışmaz. Mevcut Android aktarımı yerel HTTP kullanır; yalnızca güvendiğiniz özel ağlarda kullanın, ortak/halka açık Wi‑Fi'da açmayın. WhatsApp üzerinden usta ve müşteriyle iletişim ayrıca yapılabilir.</p></div>`}

// Usta alacakları ve diğer alacaklar muhasebede ayrı, kapalı özetler halinde gösterilir.
const tvxStaffReceivablesUnwrapped=staffReceivablesHtml;
staffReceivablesHtml=function(){let inner=tvxStaffReceivablesUnwrapped(),total=(db.staffAccounts||[]).reduce((n,x)=>n+staffReceivableAmount(x),0),count=(db.staffAccounts||[]).filter(x=>staffReceivableAmount(x)>0).length;return `<details class="tvx-outer-receivables"><summary class="tvx-collapsible-summary"><span><strong>Ustadan Alacaklar</strong><small>${count} bekleyen iş</small></span><b>${money(total)}</b></summary>${inner}</details>`};


// Önemli değişiklik fonksiyonlarında da yetki kontrolü: yalnızca düğmeleri gizlemekle sınırlı değildir.
function tvxWrapMutation(name,pageName,action){const original=window[name];if(typeof original!=='function'||original.__tvxPermissionWrapped)return;const wrapped=function(...args){if(!tvxRequireAction(pageName,action))return false;return original.apply(this,args)};wrapped.__tvxPermissionWrapped=true;window[name]=wrapped}
[['addCustomer','Müşteriler','create'],['deleteCustomer','Müşteriler','delete'],['saveCustomerCard','Müşteriler','edit'],['editCustomerAppointment','Müşteriler','edit'],['editCustomerService','Servisler','edit'],['addService','Servisler','create'],['editService','Servisler','edit'],['addAppointment','Randevular','create'],['editAppointment','Randevular','edit'],['saveAppointmentEditor','Randevular','edit'],['saveAllAppointments','Randevular','edit'],['updateAppointmentTechnician','Randevular','edit'],['sendAppointmentToTechnician','Randevular','edit'],['loadAppointmentIntoService','Randevular','edit'],['completeAppointment','Randevular','edit'],['addStaff','Personel','create'],['editStaff','Personel','edit'],['addTransaction','Muhasebe','create'],['saveQuickAccountingEntry','Muhasebe','create'],['editTransaction','Muhasebe','edit'],['deleteTransaction','Muhasebe','delete'],['markStaffPaymentReceived','Muhasebe','edit'],['undoStaffPaymentReceived','Muhasebe','edit'],['addOtherReceivable','Muhasebe','create'],['editOtherReceivable','Muhasebe','edit'],['saveOtherReceivableEdit','Muhasebe','edit'],['markOtherReceivableReceived','Muhasebe','edit'],['deleteOtherReceivable','Muhasebe','delete'],['addBank','Bankalar','create'],['addStock','Yedek Parça','create'],['addSparePart','Yedek Parça','create'],['addSecondhand','İkinci El Cihazlar','create'],['addQuickReply','Sosyal Medya','create'],['editQuickReply','Sosyal Medya','edit'],['saveQuickReplyEdit','Sosyal Medya','edit'],['deleteQuickReply','Sosyal Medya','delete'],['addReminder','Takvim','create'],['completeReminder','Takvim','edit'],['deleteReminder','Takvim','delete'],['snoozeReminder','Takvim','edit']].forEach(([n,p,a])=>tvxWrapMutation(n,p,a));
const tvxOriginalDeleteRecord=del;del=function(collection,index){const target=({customers:'Müşteriler',services:'Servisler',appointments:'Randevular',staff:'Personel',stock:'Yedek Parça',spareParts:'Yedek Parça',banks:'Bankalar',secondhand:'İkinci El Cihazlar',transactions:'Muhasebe',reminders:'Takvim'})[collection];if(target&&!tvxRequireAction(target,'delete'))return false;return tvxOriginalDeleteRecord.apply(this,arguments)};

const tvxRenderBefore138=render;
render=function(){
  if(page==='Personel Yetki ve Bağlantı'&&!tvxCurrentStaffSession){page='Yedekleme'}
  tvxRenderBefore138();
  if(page==='Muhasebe'){
    tvxRefreshAccountingLayout();let anchor=document.querySelector('#app .tvx-outer-receivables');if(anchor&&!document.querySelector('#app .tvx-other-receivables'))anchor.insertAdjacentHTML('afterend',otherReceivablesHtml());
  }
  if(tvxCurrentStaffSession)tvxApplySessionViewRestrictions();
};

// Personel telefonunda yönetici PIN'ini istemeden doğrudan personel giriş ekranını göster.
if(localStorage.getItem('tvpro_staff_device_mode')==='1'){
  const lock=document.getElementById('appLock');if(lock)lock.style.display='none';
  setTimeout(()=>{if(!tvxCurrentStaffSession)tvxShowStaffLogin()},0);
}

// Eski sürümdeki kayıtlar yeni tahsilat muhasebesine bir defa uyarlanır.
tvxMigrateStaffReceivableLedgerV2();

// İlk render'dan sonra yerel ağ veri önbelleğini güncelle.
tvxEnsureRecordIds();tvxSnapshotMap=tvxBuildSnapshot();localStorage.setItem('tvpro_db',JSON.stringify(db));tvxPublishSyncData();
// Personel girişi yalnızca ana uygulama PIN'i doğrulandıktan sonra açılır.
render();


// TERMOVEX 1.4.0 - Internet/mobile-data sync (HTTPS relay, end-to-end encrypted snapshots).
function tvxInternetProfileParts(code){let p=String(code||'').trim().split('|');if(p.length!==4||p[0]!=='TVXNET1'||! /^[A-Za-z0-9_-]{20,32}$/.test(p[1])||! /^[A-Za-z0-9_-]{40,64}$/.test(p[2])||! /^[A-Za-z0-9_-]{40,64}$/.test(p[3]))return null;return {roomId:p[1],accessToken:p[2],encryptionKey:p[3]}}
function tvxInternetGetDeviceId(){let id=localStorage.getItem('tvpro_device_id');if(!id){id=tvxId();localStorage.setItem('tvpro_device_id',id)}return id}
function tvxInternetSyncPanelHtml(){
  const native=window.TermovexNative;
  let code='';try{code=native?.getInternetSyncShareCode?.()||''}catch(e){}
  let server=localStorage.getItem('tvpro_internet_sync_server')||'https://termovex-sync.tolcaytetikel.workers.dev';
  return `<div class="panel tvx-sync-panel tvx-internet-sync-panel"><h2>İnternet üzerinden telefon-tablet bağlantısı</h2>
    <p class="muted">Telefonlar aynı Wi-Fi ağına bağlı olmak zorunda değildir. Her cihaz kendi mobil internetini veya Wi-Fi bağlantısını kullanabilir. İlk kurulum için bir defa çevrim içi senkronizasyon sunucusu gerekir; sunucu verilerin kendisini değil, cihazda şifrelenmiş veriyi saklar.</p>
    <div class="field"><label>İnternet senkronizasyon sunucusu (HTTPS)</label><input id="tvxInternetServer" type="url" inputmode="url" placeholder="https://termovex-sync.ornek.workers.dev" value="${esc(server)}"></div>
    <button class="btn light" type="button" onclick="tvxSaveInternetServer()">Sunucu adresini kaydet</button>
    <div class="field" style="margin-top:14px"><label>İşletme bağlantı kodu (ana cihazda oluşturulur, diğer cihazlara aynen aktarılır)</label><textarea id="tvxInternetShareCode" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off">${esc(code)}</textarea></div>
    <div class="actions" style="justify-content:flex-start"><button class="btn light" type="button" onclick="tvxGenerateInternetCode()">Ana cihaz kodunu göster / oluştur</button><button class="btn light" type="button" onclick="tvxCopyInternetCode()">Kodu kopyala</button><button class="btn gold" type="button" onclick="tvxImportInternetCode()">Bu cihaza kodu kaydet</button></div>
    <div class="tvx-sync-device" style="margin-top:14px"><span>Bu cihaz</span><strong id="tvxInternetDevice">${esc(tvxInternetGetDeviceId())}</strong><button class="btn gold" type="button" onclick="tvxInternetSyncNow()">Şimdi internet üzerinden senkronize et</button></div>
    <p class="tvx-sync-status" id="tvxInternetSyncStatus" aria-live="polite">İnternet senkronizasyonu henüz başlatılmadı.</p>
    <p class="muted small">Bağlantı kodu iki parçalı güvenlik içerir. Kodu yalnızca yetki verdiğiniz telefonlarla paylaşın. İlk bağlantıda cihaz verisi sunucuya şifreli aktarılır. Senkronizasyon kullanıcı tarafından başlatılır; bu sürüm anlık sohbet veya arka planda sürekli eşitleme yapmaz.</p>
  </div>`;
}
// Eski yerel IP alanlarını ekrandan kaldırıp internet panelini göster.
tvxLocalSyncPanelHtml=function(){return tvxInternetSyncPanelHtml()};
function tvxInternetSetStatus(message,isError=false){let el=document.getElementById('tvxInternetSyncStatus');if(el){el.textContent=message;el.style.color=isError?'#c62828':'#237347'}}
function tvxSaveInternetServer(){let value=String(document.getElementById('tvxInternetServer')?.value||'').trim().replace(/\/+$/,'');if(!/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/i.test(value)){alert('Güvenli sunucu adresini https:// ile başlayan biçimde girin.');return false}localStorage.setItem('tvpro_internet_sync_server',value);tvxInternetSetStatus('HTTPS sunucu adresi kaydedildi.');return true}
function tvxGenerateInternetCode(){let native=window.TermovexNative;if(!native?.getInternetSyncShareCode){alert('Güvenli bağlantı kodu için TERMOVEX Android uygulamasını güncelleyin.');return}let code=native.getInternetSyncShareCode();let input=document.getElementById('tvxInternetShareCode');if(input)input.value=code;tvxInternetSetStatus('Ana cihaz bağlantı kodu hazır. Bu kodu diğer telefonlara güvenli yoldan aktarın.')}
function tvxCopyInternetCode(){let input=document.getElementById('tvxInternetShareCode');if(!input)return;input.focus();input.select();try{let ok=document.execCommand('copy');tvxInternetSetStatus(ok?'Bağlantı kodu kopyalandı.':'Kod seçildi; kopyalamak için uzun basıp Kopyala seçin.')}catch(e){tvxInternetSetStatus('Kod seçildi; kopyalamak için uzun basıp Kopyala seçin.')}}
function tvxImportInternetCode(){let native=window.TermovexNative,code=String(document.getElementById('tvxInternetShareCode')?.value||'').trim();if(!tvxInternetProfileParts(code)){alert('Bağlantı kodu geçersiz. Ana cihazdaki kodun tamamını kopyalayın.');return}if(!native?.setInternetSyncShareCode||!native.setInternetSyncShareCode(code)){alert('Bağlantı kodu bu cihaza kaydedilemedi.');return}tvxInternetSetStatus('İşletme bağlantı kodu bu cihaza kaydedildi. Sunucu adresini de kaydetmeyi unutmayın.')}
async function tvxInternetPostSnapshot(server,profile,deviceId){
  const native=window.TermovexNative;
  const plain=tvxSyncPayload();
  const encrypted=native?.encryptInternetSyncPayload?.(plain);
  if(!encrypted)throw new Error('Veri bu cihazda şifrelenemedi. Bağlantı kodunu kontrol edin.');
  const body={app:'TERMOVEX.PRO',version:1,roomId:profile.roomId,accessToken:profile.accessToken,deviceId,payload:encrypted};
  const response=await fetch(server.replace(/\/+$/,'')+'/sync/'+encodeURIComponent(profile.roomId),{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body)});
  let result={};try{result=await response.json()}catch(e){}
  if(!response.ok||!result.ok)throw new Error(result.error||('Sunucu yanıtı: '+response.status));
  return result;
}
async function tvxInternetSyncNow(){
  const native=window.TermovexNative;
  let server=String(document.getElementById('tvxInternetServer')?.value||localStorage.getItem('tvpro_internet_sync_server')||'').trim().replace(/\/+$/,'');
  let code=String(document.getElementById('tvxInternetShareCode')?.value||'').trim();
  if(!/^https:\/\//i.test(server)){alert('Önce HTTPS senkronizasyon sunucusu adresini kaydedin.');return}
  if(!tvxInternetProfileParts(code)){alert('Önce ana cihazdaki işletme bağlantı kodunu bu cihaza girin.');return}
  if(!native?.setInternetSyncShareCode||!native?.encryptInternetSyncPayload||!native?.decryptInternetSyncPayload){alert('İnternet senkronizasyonu için Android uygulamasını güncelleyin.');return}
  if(!native.setInternetSyncShareCode(code)){alert('Bağlantı kodu kaydedilemedi.');return}
  localStorage.setItem('tvpro_internet_sync_server',server);
  const profile=tvxInternetProfileParts(code),deviceId=tvxInternetGetDeviceId(),button=[...document.querySelectorAll('#app button')].find(b=>(b.getAttribute('onclick')||'').includes('tvxInternetSyncNow'));
  if(button){button.disabled=true;button.textContent='Senkronize ediliyor…'}
  try{
    tvxInternetSetStatus('Güvenli sunucuya bağlanılıyor…');
    let result=await tvxInternetPostSnapshot(server,profile,deviceId),merged=0;
    const snapshots=Array.isArray(result.snapshots)?result.snapshots:[];
    for(const item of snapshots){if(!item||item.deviceId===deviceId||typeof item.payload!=='string')continue;const plain=native.decryptInternetSyncPayload(item.payload);if(!plain)throw new Error('Bir cihazın şifreli verisi açılamadı. Tüm cihazlarda aynı bağlantı kodu olmalı.');if(!tvxMergeRemotePayload(plain,true))throw new Error('Uzak cihaz verileri birleştirilemedi.');merged++;}
    // Birleştirilmiş son durumu bu cihazın şifreli kopyası olarak tekrar sunucuya gönder.
    await tvxInternetPostSnapshot(server,profile,deviceId);
    tvxPublishSyncData();
    tvxInternetSetStatus('Senkronizasyon tamamlandı. '+merged+' diğer cihazın verisi birleştirildi. Bu cihazın güncel verisi sunucuya şifreli kaydedildi.');
  }catch(error){console.warn('TERMOVEX internet sync',error);tvxInternetSetStatus('Bağlantı başarısız: '+(error?.message||'İnternet bağlantısını kontrol edin.'),true)}
  finally{if(button){button.disabled=false;button.textContent='Şimdi internet üzerinden senkronize et'}}
}

// Personel yönetimi sayfasındaki eski aynı-Wi-Fi kurulum metnini internet talimatlarıyla değiştir.
tvxQuickToolsPageHtml=function(){return `<h1>Personel Yetki ve Bağlantı</h1><div class="panel"><div class="actions" style="justify-content:space-between"><p class="muted">Ustalar için ayrı giriş şifresi, bölüm görüntüleme ve işlem yetkileri.</p><button class="btn light" onclick="go('Özet')">Ana sayfaya dön</button></div>${tvxStaffAccessPanelHtml()}</div>${tvxInternetSyncPanelHtml()}<div class="panel tvx-sync-guide"><h2>Telefonları mobil internet üzerinden bağlama</h2><ol><li>TERMOVEX Cloudflare senkronizasyon sunucusu daha önce yayınlanmıştır. HTTPS adresi hazır olarak gelir: <strong>https://termovex-sync.tolcaytetikel.workers.dev</strong>. Normal kullanımda yeniden deploy yapmanız gerekmez.</li><li>Ana tablette bu ekrandaki HTTPS sunucu adresini kaydedin. “Ana cihaz kodunu göster / oluştur” ile işletme bağlantı kodunu üretin ve güvenli biçimde kopyalayın.</li><li>Personel telefonunda aynı uygulamayı açın, aynı HTTPS sunucu adresini kaydedin, ana cihazdan gelen kodu yapıştırıp “Bu cihaza kodu kaydet” düğmesine basın.</li><li>Her iki cihazda “Şimdi internet üzerinden senkronize et” düğmesine basın. Aynı Wi-Fi ağı gerekmez; mobil veri veya farklı Wi-Fi ağları kullanılabilir.</li><li>Yeni kayıtların karşı tarafa geçmesi için senkronizasyonu gerektiğinde yeniden başlatın. İşlem kullanıcı tarafından başlatılır; arka planda otomatik veya canlı sohbet değildir.</li><li>Personel hesabı ve yetkileri ana tablette düzenlendikten sonra güncel bilgileri personele aktarmak için tekrar senkronize edin. Personel telefonunu ilgili hesaba sınırlandırma işlemini daha sonra yapın.</li></ol><p class="muted">Güvenlik: işletme bağlantı kodu tam erişim sağlar. Yalnızca güvendiğiniz personele verin. Sunucu şifreli veri kopyalarını saklar; bağlantı kodunun şifreleme anahtarı cihazda kalır. Yine de personel telefonuna uygulama verisinin eşitlenmiş kopyası aktarılır. Düzenli JSON yedeği ayrıca alınmalıdır.</p></div>`}



/* TERMOVEX 1.4.4 – shared province/district data, reliable TSF navigation and VAT ledger. */

// Use the same province/district source as the customer form. İstanbul always stays first.
function appointmentProvinceOptions(current=''){
  const names=tvxUniqueLocationNames([...(TR_PROVINCES||[]),...(db.customers||[]).map(c=>tvxCanonicalProvince(c.province)).filter(Boolean),tvxCanonicalProvince(current)].filter(Boolean));
  const istanbul=names.find(n=>tvxLocationKey(n)===tvxLocationKey('İstanbul'))||'İstanbul';
  return [istanbul,...names.filter(n=>tvxLocationKey(n)!==tvxLocationKey('İstanbul'))];
}
async function tvxSharedDistrictsForProvince(province){
  const canonical=tvxCanonicalProvince(province)||String(province||'').trim();
  if(!canonical)return [];
  const key=tvxLocationKey(canonical);
  let cachedEntry=Object.entries(customerDistrictCache||{}).find(([name])=>tvxLocationKey(name)===key);
  let districts=Array.isArray(cachedEntry?.[1])?cachedEntry[1].slice():[];
  if(!districts.length){
    try{
      const provinceId=await getCustomerProvinceId(canonical);
      const response=await fetch('https://api.turkiyeapi.dev/v2/provinces/'+provinceId+'/districts?limit=1000&fields=id,name,provinceId',{cache:'force-cache'});
      if(!response.ok)throw new Error('İlçe servisi yanıt vermedi');
      const json=await response.json();
      districts=(Array.isArray(json.data)?json.data:[]).map(row=>row.name).filter(Boolean);
    }catch(error){console.warn('İlçe listesi yüklenemedi:',error)}
  }
  districts=[...districts,...tvxSavedDistrictsForProvince(canonical)];
  if(key===tvxLocationKey('İstanbul'))districts=[...districts,...TVX_ISTANBUL_DISTRICTS];
  districts=tvxUniqueLocationNames(districts).sort((a,b)=>a.localeCompare(b,'tr-TR'));
  if(districts.length){customerDistrictCache[canonical]=districts.slice();}
  return districts;
}

// Customer creation and appointment creation/editing now share one district loader.
async function loadCustomerDistricts(){
  const f=document.getElementById('customerForm');if(!f)return;
  const province=f.elements.province?.value||'',sel=f.elements.district,manual=f.elements.districtManual;
  if(!sel)return;
  sel.innerHTML='<option value="">'+(province?'İlçeler yükleniyor…':'Önce il seçin')+'</option>';
  sel.disabled=true;sel.required=false;
  if(manual){manual.style.display='none';manual.required=false;manual.value=''}
  if(!province){sel.innerHTML='<option value="">Önce il seçin</option>';return}
  const requested=province;
  const districts=await tvxSharedDistrictsForProvince(province);
  if(f.elements.province?.value!==requested)return;
  if(districts.length){sel.innerHTML='<option value="">İlçe seçin</option>'+districts.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');sel.disabled=false;sel.required=true;return}
  sel.innerHTML='<option value="">İlçe listesi bulunamadı</option>';sel.disabled=true;
  if(manual){manual.style.display='block';manual.required=true;manual.placeholder='İlçe listesini alamadık; ilçeyi buraya yazın'}
  alert('İlçe listesi alınamadı. İlçeyi manuel olarak yazabilirsiniz.');
}
async function updateAppointmentDistrictOptions(selected=''){
  const f=document.getElementById('appointmentForm');if(!f)return;
  const province=f.elements.province?.value||'',sel=f.elements.district;if(!sel)return;
  sel.disabled=true;sel.required=false;sel.innerHTML='<option value="">'+(province?'İlçeler yükleniyor…':'Önce il seçin')+'</option>';
  if(!province){sel.innerHTML='<option value="">Önce il seçin</option>';return}
  const requested=province,districts=await tvxSharedDistrictsForProvince(province);
  if(f.elements.province?.value!==requested)return;
  if(!districts.length){sel.innerHTML='<option value="">İlçe listesi bulunamadı</option>';return}
  sel.innerHTML='<option value="">İlçe seçin</option>'+districts.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
  sel.disabled=false;sel.required=true;
  if(selected){const match=districts.find(v=>tvxLocationKey(v)===tvxLocationKey(selected));if(match)sel.value=match;}
}
async function tvxUpdateAppointmentEditDistricts(selected=''){
  const f=document.getElementById('tvxAppointmentEditForm');if(!f)return;
  const province=f.elements.province?.value||'',sel=f.elements.district;if(!sel)return;
  sel.disabled=true;sel.required=false;sel.innerHTML='<option value="">'+(province?'İlçeler yükleniyor…':'Önce il seçin')+'</option>';
  if(!province){sel.innerHTML='<option value="">Önce il seçin</option>';return}
  const requested=province,districts=await tvxSharedDistrictsForProvince(province);
  if(f.elements.province?.value!==requested)return;
  if(!districts.length){
    sel.innerHTML='<option value="">İlçe listesi bulunamadı</option>';
    // Preserve an old saved district instead of silently discarding it.
    if(selected){sel.insertAdjacentHTML('beforeend',`<option value="${esc(selected)}">${esc(selected)}</option>`);sel.value=selected;}
    return;
  }
  sel.innerHTML='<option value="">İlçe seçin</option>'+districts.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
  sel.disabled=false;sel.required=true;
  if(selected){const match=districts.find(v=>tvxLocationKey(v)===tvxLocationKey(selected));if(match)sel.value=match;else{sel.insertAdjacentHTML('beforeend',`<option value="${esc(selected)}">${esc(selected)}</option>`);sel.value=selected;}}
}

// Professional appointment editor: province dropdown with İstanbul first, district cascading below it.
function tvxAppointmentEditorHtml(i){
  const x=db.appointments[i];if(!x)return '';
  const date=(x.date||'').replace(' ','T').slice(0,16),prov=tvxCanonicalProvince(x.province||''),dist=x.district||'';
  const provinces=appointmentProvinceOptions(prov);
  const initialDistricts=tvxUniqueLocationNames([...tvxSavedDistrictsForProvince(prov),...(tvxLocationKey(prov)===tvxLocationKey('İstanbul')?TVX_ISTANBUL_DISTRICTS:[]),dist]).sort((a,b)=>a.localeCompare(b,'tr-TR'));
  const staffNames=[...new Set(['Atanmadı',...(db.staff||[]).map(v=>v.name).filter(Boolean)])];
  const deviceOptions=tvxAppointmentOptions([...settingOptions('deviceTypes',['Kombi','Klima','Petek','Diğer']),...settingOptions('appointmentServiceTypes',['Kombi','Klima','Petek'])],x.serviceType||'');
  const serviceOptions=settingOptions('appointmentServices',['Bakım','Arıza tespiti','Onarım','Montaj']);
  const brandOptions=tvxAppointmentBrandValues(x.serviceType||'',x.brand||'');
  const modelOptions=tvxAppointmentModelValues(x.serviceType||'',x.brand||'',x.model||'');
  return `<div class="tvx-modal-backdrop" id="tvxAppointmentModal" role="dialog" aria-modal="true" aria-labelledby="tvxAppointmentTitle" onclick="if(event.target===this)closeAppointmentEditor()"><section class="tvx-modal-card"><header class="tvx-modal-header"><div><span class="tvx-modal-kicker">RANDEVU YÖNETİMİ</span><h2 id="tvxAppointmentTitle">Randevuyu düzenle</h2><p>Müşteri, adres, hizmet, tarih ve usta bilgilerini tek pencereden güncelleyin.</p></div><button type="button" class="tvx-modal-close" onclick="closeAppointmentEditor()" aria-label="Kapat">×</button></header><form id="tvxAppointmentEditForm" onsubmit="saveAppointmentEditor(event,${i})"><div class="tvx-modal-body">
    <div class="tvx-form-section"><h3>1. Müşteri bilgileri</h3><div class="tvx-form-grid"><div class="field"><label>Müşteri adı soyadı</label><input name="customer" required value="${esc(x.customer||'')}"></div><div class="field"><label>Telefon</label><input name="phone" type="tel" value="${esc(x.phone||'')}"></div><div class="field"><label>İl</label><select name="province" onchange="tvxUpdateAppointmentEditDistricts()"><option value="">İl seçin</option>${provinces.map(v=>`<option value="${esc(v)}" ${tvxLocationKey(v)===tvxLocationKey(prov)?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>İlçe</label><select name="district" id="tvxAppointmentEditDistrict" disabled><option value="">${prov?'İlçeler yükleniyor…':'Önce il seçin'}</option>${initialDistricts.map(v=>`<option value="${esc(v)}" ${tvxLocationKey(v)===tvxLocationKey(dist)?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div class="field tvx-span-2"><label>Açık adres</label><textarea name="address" rows="2">${esc(x.address||x.detail||'')}</textarea></div></div></div>
    <div class="tvx-form-section"><h3>2. Servis bilgileri</h3><div class="tvx-form-grid">${tvxAppointmentSelect('Cihaz / hizmet türü','serviceType',deviceOptions,x.serviceType||'','Cihaz / hizmet türü seçin','tvxUpdateAppointmentEditorBrands()')}${tvxAppointmentSelect('Hizmet / işlem','title',serviceOptions,x.title||'','Hizmet / işlem seçin')}${tvxAppointmentSelect('Marka','brand',brandOptions,x.brand||'','Marka seçin','tvxUpdateAppointmentEditorModels()')}${tvxAppointmentSelect('Model','model',modelOptions,x.model||'','Model seçin')}<div class="field"><label>Ücret (KDV hariç)</label><input name="amount" type="number" min="0" step="0.01" value="${esc(String(x.amount??0))}"></div><div class="field"><label>Atanan usta</label><select name="technician">${staffNames.map(n=>`<option value="${esc(n)}" ${(x.technician||'Atanmadı')===n?'selected':''}>${esc(n)}</option>`).join('')}</select></div><div class="field"><label>Tarih ve saat</label><input name="date" type="datetime-local" required value="${esc(date)}"></div><label class="tvx-check-field"><input name="vatApplied" type="checkbox" ${x.vatApplied?'checked':''}> KDV uygula</label><div class="field tvx-span-2"><label>Servis notu</label><textarea name="note" rows="3">${esc(x.note||'')}</textarea></div></div></div>
    </div><footer class="tvx-modal-footer"><button type="button" class="btn light" onclick="closeAppointmentEditor()">Vazgeç</button><button type="submit" class="btn gold">Değişiklikleri kaydet</button></footer></form></section></div>`;
}
async function editAppointment(i){
  if(!db.appointments[i])return;
  closeAppointmentEditor();
  document.body.insertAdjacentHTML('beforeend',tvxAppointmentEditorHtml(i));
  tvxAppointmentEditingIndex=i;document.body.classList.add('tvx-modal-open');
  const x=db.appointments[i],form=document.getElementById('tvxAppointmentEditForm');
  if(form){form.elements.province.value=tvxCanonicalProvince(x.province||'');await tvxUpdateAppointmentEditDistricts(x.district||'');}
  document.querySelector('#tvxAppointmentModal input[name="customer"]')?.focus();
}
function saveAppointmentEditor(e,i){
  e.preventDefault();const x=db.appointments[i],f=e.target;if(!x)return;
  const amount=Number(f.elements.amount.value);if(!Number.isFinite(amount)||amount<0){alert('Lütfen geçerli bir ücret girin.');return}
  const date=f.elements.date.value;if(!date){alert('Randevu tarihini ve saatini seçin.');return}
  const province=tvxCanonicalProvince(f.elements.province.value.trim()),district=f.elements.district.value.trim();
  if(province&&!district){alert('Lütfen seçtiğiniz il için bir ilçe seçin.');return}
  const data={customer:f.elements.customer.value.trim(),phone:f.elements.phone.value.trim(),province,district,address:f.elements.address.value.trim(),detail:[f.elements.address.value.trim(),district,province].filter(Boolean).join(' · '),serviceType:f.elements.serviceType.value.trim(),title:f.elements.title.value.trim(),brand:f.elements.brand.value.trim(),model:f.elements.model.value.trim(),amount,vatApplied:f.elements.vatApplied.checked,vatAmount:Math.round(amount*(f.elements.vatApplied.checked?1+vatRate()/100:1)*100)/100,date,note:f.elements.note.value.trim(),technician:f.elements.technician.value||'Atanmadı'};
  Object.assign(x,data);
  const customer=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr-TR')===data.customer.toLocaleLowerCase('tr-TR'));
  if(customer){customer.phone=data.phone;customer.address=data.address;customer.province=data.province;customer.district=data.district;}
  closeAppointmentEditor();save();
}

// TSF always navigates to the Teknik Servis Formu page first, then fills the form.
function loadAppointmentIntoService(i,button){
  const x=db.appointments[i];if(!x)return;
  if(typeof tvxCurrentStaffSession!=='undefined'&&tvxCurrentStaffSession&&typeof tvxAllowed==='function'&&!tvxAllowed('Servisler')){alert('Teknik Servis Formu bölümünü açma yetkiniz yok. Yöneticiyle görüşün.');return;}
  page='Servisler';query='';selectedServiceView=null;render();
  const f=document.getElementById('serviceForm');
  if(!f){alert('Teknik Servis Formu açılamadı. Lütfen tekrar deneyin.');return;}
  const customer=db.customers.find(c=>(c.name||'').trim().toLocaleLowerCase('tr-TR')===(x.customer||'').trim().toLocaleLowerCase('tr-TR'));
  const put=(name,value)=>{const control=f.elements[name];if(control)control.value=value??'';};
  put('customer',x.customer||'');put('servicePhone',x.phone||customer?.phone||'');put('serviceAddress',appointmentAddressText(x)||customer?.address||'');
  put('appointmentNote',x.note||x.title||'');put('appointmentId',String(x.id||i));
  const setSelect=(control,value)=>{if(!control||!value)return;let option=[...control.options].find(o=>o.value===value);if(!option){option=new Option(value,value);control.add(option);}control.value=value;};
  if(f.elements.device){setSelect(f.elements.device,x.serviceType||'Kombi');updateServiceDeviceOptions();}
  if(f.elements.brand){setSelect(f.elements.brand,x.brand||'');if(typeof updateServiceBrandModels==='function')updateServiceBrandModels();}
  if(f.elements.model)setSelect(f.elements.model,x.model||'');
  if(f.elements.fee)f.elements.fee.value=String(Number(x.amount)||0);
  if(f.elements.vat)f.elements.vat.checked=!!x.vatApplied;
  if(f.elements.technician)setSelect(f.elements.technician,x.technician||'Atanmadı');
  if(f.elements.date)f.elements.date.value=(x.date||'').slice(0,10)||syncedNow().toISOString().slice(0,10);
  if(f.elements.workDone)f.elements.workDone.value=x.note||'';
  if(typeof updateServiceTotal==='function')updateServiceTotal();
  f.scrollIntoView({behavior:'smooth',block:'start'});
}

// Accounting summary: total income is income minus owner expenses; no separate Net Profit card.
function tvxRefreshAccountingLayout(){
  const app=document.getElementById('app');if(!app)return;
  const stats=app.querySelector('.accounting-stats');
  if(stats){
    const tx=Array.isArray(db.transactions)?db.transactions:[],sum=a=>a.reduce((n,x)=>n+(Number(x.amount)||0),0);
    const expenses=sum(tx.filter(t=>tvxIsOwnerExpense(t)));
    const income=sum(tx.filter(t=>t.type==='Gelir'));
    const totalIncome=income-expenses;
    const staffPending=sum((db.staffAccounts||[]).map(x=>({amount:staffReceivableAmount(x)})));
    const otherPending=sum((db.otherReceivables||[]).map(x=>({amount:otherReceivablePending(x)})));
    const pending=staffPending+otherPending;
    const cards=[['Gider',expenses,'#b33b3b'],['Gelir',income,'#16834a'],['Toplam Gelir',totalIncome,totalIncome>=0?'#16834a':'#b33b3b'],['Beklenen tahsilat',pending,'#b36b12']];
    stats.innerHTML=cards.map(([label,value,color])=>`<div class="stat"><span>${label}</span><b style="color:${color}">${money(value)}</b></div>`).join('');
  }
  app.querySelectorAll('.accounting-accordion').forEach(d=>{const label=d.querySelector('summary')?.innerText||'';if(/Gelir işlemleri|Gider işlemleri/i.test(label))d.remove();});
  app.querySelectorAll('.accounting-movement-list .item').forEach(item=>{const b=item.querySelector('button[onclick*="editTransaction("]'),m=b?.getAttribute('onclick')?.match(/editTransaction\((\d+)\)/);if(!m)return;const tx=db.transactions[Number(m[1])];if(tx?.type==='Gider'&&!tvxIsOwnerExpense(tx))item.remove();});
}

// VAT entries are a separate tax ledger. Incoming VAT can also create the expense invoice once.
function tvxVatMoney(value){return (Number(value)||0).toLocaleString('tr-TR',{style:'currency',currency:'TRY'});}
function tvxVatAmountFromGross(gross,rate){const amount=Math.max(0,Number(gross)||0),r=Math.max(0,Number(rate)||0),net=r?amount/(1+r/100):amount;return {netAmount:Math.round(net*100)/100,vatAmount:Math.round((amount-net)*100)/100};}
function tvxUpdateVatCalculation(){
  const gross=Number(document.getElementById('tvxVatGross')?.value||0),rate=Number(document.getElementById('tvxVatRate')?.value||0),calc=tvxVatAmountFromGross(gross,rate);
  const net=document.getElementById('tvxVatNetValue'),tax=document.getElementById('tvxVatTaxValue');
  if(net)net.textContent=tvxVatMoney(calc.netAmount);if(tax)tax.textContent=tvxVatMoney(calc.vatAmount);
}
function tvxOpenVatModal(type){
  if(!['Gelen KDV','Giden KDV'].includes(type))return;
  if(!tvxRequireAction('Muhasebe','create'))return;
  document.getElementById('tvxVatModal')?.remove();
  const incoming=type==='Gelen KDV',today=localDateKey(syncedNow());
  const checkbox=incoming
    ?`<label class="tvx-vat-checkbox"><input type="checkbox" name="addExpense" checked> Bu faturayı Gider kayıtlarına da ekle (KDV dahil tutar)</label><p class="muted">Fatura daha önce Gider'e kaydedildiyse çift kayıt olmaması için bu seçeneğin işaretini kaldırın.</p>`
    :`<label class="tvx-vat-checkbox"><input type="checkbox" name="addIncome"> Satış tutarını Gelir kayıtlarına da ekle</label><p class="muted">Satış geliri daha önce kaydedildiyse tekrar eklemeyin. Bu kayıt Giden KDV takibini ayrıca tutar.</p>`;
  document.body.insertAdjacentHTML('beforeend',`<div class="tvx-modal-backdrop" id="tvxVatModal" role="dialog" aria-modal="true"><section class="tvx-modal-card tvx-vat-modal"><header class="tvx-modal-header"><div><span class="tvx-modal-kicker">MUHASEBE · KDV</span><h2>${type} kaydı</h2><p>${incoming?'Gider faturanızdaki indirilecek KDV tutarını kaydedin.':'KDV dahil satış veya hizmet tutarından hesaplanan KDV’yi kaydedin.'}</p></div><button type="button" class="tvx-modal-close" onclick="document.getElementById('tvxVatModal')?.remove()">×</button></header><form onsubmit="tvxSaveVatRecord(event,'${type}')"><div class="tvx-modal-body"><div class="field"><label>Belge / işlem açıklaması</label><input name="description" required placeholder="Örn. Kombi bakım faturası / Servis satışı"></div><div class="field"><label>${incoming?'Fatura toplamı (KDV dahil)':'Satış / hizmet tutarı (KDV dahil)'}</label><input id="tvxVatGross" name="grossAmount" type="number" min="0.01" step="0.01" required placeholder="0,00" oninput="tvxUpdateVatCalculation()"></div><div class="grid"><div class="field"><label>KDV oranı (%)</label><input id="tvxVatRate" name="rate" type="number" min="0" max="100" step="0.01" value="${vatRate()}" required oninput="tvxUpdateVatCalculation()"></div><div class="field"><label>Belge tarihi</label><input name="date" type="date" value="${today}" required></div></div><div class="tvx-vat-calc"><div><span>KDV hariç tutar</span><b id="tvxVatNetValue">₺0,00</b></div><div><span>${incoming?'Gelen KDV':'Giden KDV'}</span><b id="tvxVatTaxValue">₺0,00</b></div></div>${checkbox}</div><footer class="tvx-modal-footer"><button type="button" class="btn light" onclick="document.getElementById('tvxVatModal')?.remove()">Vazgeç</button><button type="submit" class="btn gold">${type} kaydet</button></footer></form></section></div>`);
}
function tvxSaveVatRecord(event,type){
  event.preventDefault();if(!tvxRequireAction('Muhasebe','create'))return;
  const f=event.currentTarget,fd=new FormData(f),gross=Number(fd.get('grossAmount')),rate=Number(fd.get('rate')),description=String(fd.get('description')||'').trim(),date=String(fd.get('date')||localDateKey(syncedNow()));
  if(!(gross>0)||!Number.isFinite(gross)||!(rate>=0&&rate<=100)||!description||!['Gelen KDV','Giden KDV'].includes(type)){alert('Açıklama, geçerli KDV oranı ve sıfırdan büyük KDV dahil tutar girin.');return;}
  const calc=tvxVatAmountFromGross(gross,rate),id='VAT-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
  const record={id,type,description,grossAmount:Math.round(gross*100)/100,netAmount:calc.netAmount,vatAmount:calc.vatAmount,rate,date,createdAt:syncedNow().toISOString(),transactionId:''};
  if(type==='Gelen KDV'&&f.elements.addExpense?.checked){
    const transaction={type:'Gider',title:'Gider faturası · '+description,category:'Gider faturası',amount:record.grossAmount,date,detail:`Gelen KDV kaydı · %${rate} · KDV: ${tvxVatMoney(calc.vatAmount)}`,vatRecordId:id};
    db.transactions.unshift(transaction);record.transactionId=id;
  }
  if(type==='Giden KDV'&&f.elements.addIncome?.checked){
    const transaction={type:'Gelir',title:'Satış / hizmet · '+description,category:'Satış geliri',amount:record.grossAmount,date,detail:`Giden KDV kaydı · %${rate} · KDV: ${tvxVatMoney(calc.vatAmount)}`,vatRecordId:id};
    db.transactions.unshift(transaction);record.transactionId=id;
  }
  if(!Array.isArray(db.vatRecords))db.vatRecords=[];
  db.vatRecords.unshift(record);
  document.getElementById('tvxVatModal')?.remove();save();
  alert(`${type} kaydedildi. Hesaplanan KDV: ${tvxVatMoney(calc.vatAmount)}.`);
}
function tvxDeleteVatRecord(index){
  if(!tvxRequireAction('Muhasebe','delete'))return;
  const row=db.vatRecords?.[index];if(!row)return;
  if(!confirm(`${row.description} KDV kaydı silinsin mi? Bağlı Gider/Gelir kaydı da silinecek.`))return;
  if(row.transactionId)db.transactions=db.transactions.filter(t=>t.vatRecordId!==row.id);
  db.vatRecords.splice(index,1);save();
}
function tvxVatPanelHtml(){
  const rows=Array.isArray(db.vatRecords)?db.vatRecords:[],out=rows.filter(x=>x.type==='Giden KDV').reduce((n,x)=>n+(Number(x.vatAmount)||0),0),input=rows.filter(x=>x.type==='Gelen KDV').reduce((n,x)=>n+(Number(x.vatAmount)||0),0),balance=out-input;
  const items=rows.map((x)=>({x,i:db.vatRecords.indexOf(x)}));
  return `<section class="panel tvx-vat-panel" id="tvxVatPanel"><div class="tvx-vat-head"><div><h2>KDV Takibi</h2><p class="muted">Satışlardan hesaplanan KDV ve gider faturalarındaki indirilecek KDV ayrı tutulur.</p></div><div class="actions"><button class="btn gold" type="button" onclick="tvxOpenVatModal('Gelen KDV')">＋ Gelen KDV</button><button class="btn" type="button" style="background:#b33b3b;color:#fff" onclick="tvxOpenVatModal('Giden KDV')">＋ Giden KDV</button></div></div><div class="tvx-vat-summary"><div><span>Gelen KDV</span><b>${tvxVatMoney(input)}</b></div><div><span>Giden KDV</span><b>${tvxVatMoney(out)}</b></div><div><span>KDV farkı (Giden − Gelen)</span><b>${tvxVatMoney(balance)}</b></div></div><details class="tvx-vat-history"><summary>KDV kayıtları · ${rows.length} belge</summary>${items.length?`<div class="list">${items.map(({x,i})=>`<div class="item"><div><strong>${esc(x.type)} · ${esc(x.description)}</strong><div class="sub">${esc(x.date||'-')} · KDV dahil: ${tvxVatMoney(x.grossAmount)} · KDV hariç: ${tvxVatMoney(x.netAmount)} · %${esc(x.rate)}</div></div><div class="actions"><b>${tvxVatMoney(x.vatAmount)}</b><button class="btn danger" type="button" onclick="tvxDeleteVatRecord(${i})">Sil</button></div></div>`).join('')}</div>`:'<div class="empty">Henüz KDV kaydı yok.</div>'}</details></section>`;
}
function tvxRenderVatPanel(){
  if(page!=='Muhasebe')return;
  const app=document.getElementById('app'),stats=app?.querySelector('.accounting-stats');if(!app||!stats)return;
  app.querySelector('#tvxVatPanel')?.remove();stats.insertAdjacentHTML('afterend',tvxVatPanelHtml());
}
const tvxRenderBefore144=render;
render=function(){
  tvxRenderBefore144();
  if(page==='Muhasebe'){tvxRefreshAccountingLayout();tvxRenderVatPanel();}
};



/* TERMOVEX 1.4.5: YouTube social profile and unified stock form. */
function stockCategoryFallback(device){
  return device==='Kombi'?['Ana eşanjör','Pompa','Fan motoru','Üç yollu vana','Elektronik kart','Sensör','Genleşme tankı','Diğer']:
    device==='Klima'?['Kompresör','Fan motoru','Elektronik kart','Sensör','Drenaj pompası','Filtre','Kumanda','Diğer']:
    ['Genel yedek parça','Elektronik','Mekanik','Montaj malzemesi','Diğer'];
}
function stockCategoryOptions(device){return settingOptions('stock'+device+'Categories',settingOptions('stockCategories',stockCategoryFallback(device))).map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');}
function stockDeviceChanged(device){
  window.stockDevice=device;window.stockBrand='';
  const f=document.querySelector('.stock-form');if(!f)return;
  const brand=f.elements.namedItem('brand'),model=f.elements.namedItem('model'),category=document.getElementById('stockCategory');
  if(brand)brand.innerHTML='<option value="">Marka seçin</option>'+stockOptions(device,'Brands').map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');
  if(model)model.innerHTML='<option value="">Model seçin</option>'+serviceModelsFor(device,'').map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')+'<option value="Diğer">Diğer</option>';
  if(category)category.innerHTML='<option value="">Kategori seçin</option>'+stockCategoryOptions(device);
  stockModelChanged();
}
function stockBrandChanged(value){
  window.stockBrand=value||'';const f=document.querySelector('.stock-form');if(!f)return;
  const device=f.elements.namedItem('device').value,model=f.elements.namedItem('model');
  if(model)model.innerHTML='<option value="">Model seçin</option>'+serviceModelsFor(device,value||'').map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')+'<option value="Diğer">Diğer</option>';
  stockModelChanged();
}
function updateStockTotal(){
  const f=document.querySelector('.stock-form');if(!f)return;
  const price=Number(f.elements.price?.value)||0,vat=!!f.elements.vat?.checked,out=document.getElementById('stockVatTotal');
  if(out)out.textContent=vat?money(price*1.2):'—';
}
function addStock(e){
  e.preventDefault();if(typeof tvxRequireAction==='function'&&!tvxRequireAction('Yedek Parça','create'))return;
  const f=e.currentTarget||e.target,read=n=>String(f.elements.namedItem(n)?.value||'').trim();
  const device=read('device'),brand=read('brand'),model=read('model'),name=read('name'),category=read('category')||name;
  const qty=Number(read('qty')),price=Number(read('price')),vat=!!f.elements.namedItem('vat')?.checked,code=read('code');
  if(!device||!brand||!model||!category||!name||!Number.isFinite(qty)||qty<=0||!Number.isFinite(price)||price<0){alert('Cihaz, marka, model, kategori, ürün adı, miktar ve geçerli birim fiyatı doldurun.');return;}
  const finish=photo=>{
    const totalPrice=vat?Math.round(price*1.2*100)/100:Math.round(price*100)/100;
    const record={date:syncedNow().toISOString().slice(0,10),name,device,category,brand,model,qty,price:Math.round(price*100)/100,vatApplied:vat,vatRate:vat?20:0,totalPrice,code,photo:photo||'',detail:`${device} · ${brand} ${model} · ${category} · Miktar: ${qty} · Birim: ${money(price)}${vat?' · KDV dahil birim: '+money(totalPrice):''}`};
    db.stock.unshift(record);
    db.spareParts=Array.isArray(db.spareParts)?db.spareParts:[];
    const norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
    let catalog=db.spareParts.find(x=>norm(x.device)===norm(device)&&norm(x.brand)===norm(brand)&&norm(x.model)===norm(model)&&norm(x.name)===norm(name));
    if(!catalog){db.spareParts.unshift({device,brand,model,name,category,code,photo:photo||'',stockProduct:true});}
    else{catalog.category=category;catalog.code=code||catalog.code||'';if(photo)catalog.photo=photo;catalog.stockProduct=true;}
    save();alert('Stok ürünü ve yedek parça kataloğu kaydedildi.');
  };
  const image=f.elements.namedItem('photo')?.files?.[0];
  if(image&&typeof readImage==='function')readImage(image,finish);else finish('');
}
function saveSocialSettings(e){
  e.preventDefault();const f=e.currentTarget||e.target;
  ['instagram','threads','tiktok','facebook','youtube'].forEach(k=>db.settings[k]=String(f.elements.namedItem(k)?.value||'').trim());
  save();alert('Sosyal medya bağlantıları kaydedildi. YouTube bağlantısı da eklendi.');
}
function tvxOpenSocialSettings(){
  go('Yedekleme');setTimeout(()=>document.getElementById('socialSettingsPanel')?.scrollIntoView({behavior:'smooth',block:'start'}),80);
}
const tvxRenderSocialPageOriginal=renderSocialPage;
renderSocialPage=function(){
  if(socialView!=='home')return tvxRenderSocialPageOriginal();
  const st=db.settings||{};
  const platforms=[
    {key:'instagram',name:'Instagram',desc:'Fotoğraf, hikâye ve servis çalışmalarınızı paylaşın.',accent:'#d62976',soft:'#fff0f6',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="7" width="34" height="34" rx="10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="34.5" cy="13.5" r="2.5"/></svg>',button:'Instagram hesabını aç'},
    {key:'facebook',name:'Facebook',desc:'İşletme sayfanıza ve duyurularınıza ulaşın.',accent:'#1877f2',soft:'#eef5ff',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M27.5 42V26h5.4l.8-6.2h-6.2v-4c0-1.8.6-3 3.1-3H34V7.3c-1.2-.2-3-.3-5.1-.3-5.1 0-8.6 3.1-8.6 8.9v3.9h-5.8V26h5.8v16z"/></svg>',button:'Facebook sayfasını aç'},
    {key:'tiktok',name:'TikTok',desc:'Kısa servis videolarınızı ve tanıtımlarınızı açın.',accent:'#111827',soft:'#f1f3f5',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M28 6v23.2a9.2 9.2 0 1 1-8-9.1v7.1a3 3 0 1 0 1 2.2V6h7c.5 5 3.2 8 8 9v7c-3.2-.2-6-1.3-8-3.1V6z"/></svg>',button:'TikTok profilini aç'},
    {key:'threads',name:'Threads',desc:'Marka paylaşımlarınızı ve kısa duyurularınızı takip edin.',accent:'#363636',soft:'#f2f2f2',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C13 5 7 12 7 23c0 12 6 20 17 20 9 0 16-5 16-14 0-7-4-11-10-12-1-5-4-7-9-7-5 0-9 3-10 8h6c1-2 2-3 4-3 2 0 3 1 4 3-8 0-13 4-13 10 0 5 4 9 10 9 5 0 9-3 10-8 1 6-2 9-8 9-7 0-11-5-11-15C16 11 19 9 24 9c7 0 10 1 12 11h-5C30 10 27 5 24 5z"/></svg>',button:'Threads profilini aç'},
    {key:'youtube',name:'YouTube',desc:'Kanal videolarınızı, bakım anlatımlarınızı ve tanıtımlarınızı yayınlayın.',accent:'#ff0033',soft:'#fff0f1',icon:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="10" width="40" height="28" rx="8"/><path d="M20 17.5 32 24 20 30.5z" fill="#fff"/></svg>',button:'YouTube kanalını aç'}
  ];
  const profile=st.cardCompany||st.company||'TERMOVEX';
  const connectedCount=platforms.filter(p=>String(st[p.key]||'').trim()).length;
  const cards=platforms.map(p=>{const connected=!!String(st[p.key]||'').trim();return `<article class="tvx-social-platform-card" style="--platform-accent:${p.accent};--platform-soft:${p.soft}"><div class="tvx-social-platform-top"><div class="tvx-social-platform-brand"><span class="tvx-social-platform-icon">${p.icon}</span><h3>${p.name}</h3></div><span class="tvx-social-status ${connected?'is-connected':''}"><i></i>${connected?'Bağlantı kayıtlı':'Bağlantı eklenmedi'}</span></div><p>${p.desc}</p><div class="tvx-social-platform-actions"><button class="btn gold" type="button" onclick="openSocialLink('${p.key}')">${p.button}</button>${p.key==='instagram'?'<button class="btn light" type="button" onclick="showInstagramInbox()">Gelenler</button>':''}</div></article>`}).join('');
  return `<div class="tvx-social-page"><section class="tvx-social-hero"><div class="tvx-social-hero-copy"><span class="tvx-social-kicker">TERMOVEX-PRO · DİJİTAL MERKEZ</span><h1>Sosyal medya yönetimi</h1><p>İşletme hesaplarınıza tek noktadan ulaşın, dijital kartvizitinizi paylaşın ve müşterileriniz için hazır cevapları yönetin.</p></div><div class="tvx-social-hero-actions"><button class="btn light" type="button" onclick="tvxOpenSocialSettings()">⚙ Bağlantıları düzenle</button><button class="btn gold" type="button" onclick="showSocialReplies()">✉ Hızlı cevaplar</button></div></section>
  <div class="tvx-social-top-grid"><section class="panel tvx-social-profile"><div class="tvx-social-profile-head"><div><span class="tvx-social-kicker">İŞLETME PROFİLİ</span><div class="tvx-social-profile-brand"><span class="tvx-social-avatar">TV</span><div><div class="tvx-social-profile-name">${esc(profile)}</div><div class="tvx-social-profile-tag">${esc(st.cardTitle||'Kombi · Klima · Teknik Servis')}</div></div></div></div><span class="tvx-social-status is-connected">${connectedCount}/5 platform</span></div><div class="tvx-social-contact-list"><div class="tvx-social-contact-row"><span class="tvx-social-contact-icon">☎</span><span>${esc(st.businessPhone1||st.cardPhone||'Telefon eklenmedi')}${st.businessPhone2?' · '+esc(st.businessPhone2):''}</span></div><div class="tvx-social-contact-row"><span class="tvx-social-contact-icon">✉</span><span>${esc(st.cardEmail||st.businessEmail||'E-posta eklenmedi')}</span></div><div class="tvx-social-contact-row"><span class="tvx-social-contact-icon">⌖</span><span>${esc(st.cardAddress||st.businessAddress||'İşletme adresi eklenmedi')}</span></div></div><div class="tvx-social-profile-actions"><button class="btn gold" onclick="shareDigitalCard()">Kartviziti paylaş</button><button class="btn light" onclick="copyDigitalCard()">Bilgileri kopyala</button></div></section>
  <section class="panel tvx-social-replies"><div><div class="tvx-social-reply-mark">✉</div><h2>Hızlı cevap merkezi</h2><p>Randevu, kombi, klima, garanti, ödeme ve kampanya mesajlarınızı tek yerde saklayın. Mesajları düzenleyip kopyalayarak kullanın.</p></div><button class="btn gold" type="button" onclick="showSocialReplies()">Hızlı cevapları yönet →</button></section></div>
  <section><div class="tvx-social-section-head"><div><h2>Sosyal medya hesapları</h2><p>Kaydettiğiniz bağlantılarla ilgili platformu doğrudan açabilirsiniz.</p></div></div><div class="tvx-social-platform-grid">${cards}</div></section>
  <p class="tvx-social-footer-note">Hesap adreslerini değiştirmek için “Bağlantıları düzenle” düğmesini kullanın. Uygulama, platformların giriş bilgilerini saklamaz.</p></div>`;
};



/* TERMOVEX 1.4.6: fault-code library, staff permission accordion, OFF control and appointment date/time layout. */
(function tvx146Install(){
  if (!pages.includes('Arıza Kodları')) pages.push('Arıza Kodları');
  if (typeof TVX_PERMISSION_PAGES !== 'undefined' && !TVX_PERMISSION_PAGES.includes('Arıza Kodları')) TVX_PERMISSION_PAGES.push('Arıza Kodları');

  // Put the OFF control immediately beside Settings, both aligned to the right.
  const style=document.createElement('style');
  style.textContent=`
    .top-controls{margin-left:auto;display:flex;align-items:center;gap:9px;flex:0 0 auto}
    .top .gear{margin-left:0;flex:0 0 48px}
    .top .off-button{height:46px;min-width:58px;padding:0 15px;border:2px solid #ffb7b7;border-radius:12px;background:#c62828;color:#fff;font-size:15px;font-weight:900;letter-spacing:1px;box-shadow:0 2px 7px #0003}
    .top .off-button:active{transform:translateY(1px);background:#a71919}
    .tvx-access-title{font-size:25px!important;font-weight:900!important;letter-spacing:.35px;text-transform:uppercase;color:#173a55;margin:4px 0 10px!important}
    .tvx-access-intro{margin:0 0 16px}
    .tvx-permission-details{margin:13px 0 14px;border:1px solid #dbe4eb;border-radius:12px;background:#f8fafc;overflow:hidden}
    .tvx-permission-details>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 14px;cursor:pointer;list-style:none;font-weight:850;color:#173a55}
    .tvx-permission-details>summary::-webkit-details-marker{display:none}
    .tvx-permission-details>summary:after{content:'＋';font-size:20px;color:#c36a1b;font-weight:900}
    .tvx-permission-details[open]>summary:after{content:'−'}
    .tvx-permission-details>summary span{font-size:12px;color:#71808c;font-weight:600;margin-left:auto}
    .tvx-permission-details .tvx-permission-guide{padding:0 14px 10px}
    .tvx-permission-details .tvx-permission-grid-head,.tvx-permission-details .tvx-permission-grid{margin-left:12px;margin-right:12px}
    .tvx-fault-home-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:16px}
    .tvx-fault-device-card{min-height:150px;border:1px solid #dbe3ea;border-radius:18px;padding:20px;background:linear-gradient(145deg,#fff,#f1f6fa);box-shadow:0 5px 16px #17354b12;text-align:left;color:#173247;display:flex;flex-direction:column;justify-content:space-between}
    .tvx-fault-device-card strong{font-size:24px;font-weight:900}
    .tvx-fault-device-card .tvx-fault-icon{font-size:34px}
    .tvx-fault-device-card small{font-size:13px;color:#687986}
    .tvx-fault-device-card.kombi{border-top:6px solid #dc542f}
    .tvx-fault-device-card.klima{border-top:6px solid #2781c5}
    .tvx-fault-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .tvx-fault-code-pill{display:inline-flex;align-items:center;border-radius:8px;background:#eaf1f8;color:#183e5b;font-weight:850;padding:5px 9px;margin-right:8px}
    .tvx-fault-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
    .tvx-fault-row .sub{white-space:pre-line}
    .tvx-fault-safety-note{display:flex;flex-direction:column;gap:5px;margin:12px 0 16px;padding:13px 15px;border:1px solid #f1d4a8;border-left:5px solid #d88724;border-radius:12px;background:#fff9ed;color:#59411f;font-size:13px;line-height:1.5}
    .tvx-fault-safety-note strong{font-size:14px;color:#8c4b10}
    .tvx-fault-catalog-panel h2{margin-bottom:7px}
    .tvx-fault-tree{display:flex;flex-direction:column;gap:10px;margin-top:14px}
    .tvx-fault-brand-group,.tvx-fault-model-group,.tvx-fault-code-detail{border:1px solid #dce5ed;border-radius:12px;background:#fff;overflow:hidden}
    .tvx-fault-brand-group>summary,.tvx-fault-model-group>summary,.tvx-fault-code-detail>summary{display:flex;align-items:center;gap:9px;min-height:47px;padding:11px 13px;cursor:pointer;list-style:none;color:#173a55;font-weight:800}
    .tvx-fault-brand-group>summary::-webkit-details-marker,.tvx-fault-model-group>summary::-webkit-details-marker,.tvx-fault-code-detail>summary::-webkit-details-marker{display:none}
    .tvx-fault-brand-group>summary:after,.tvx-fault-model-group>summary:after,.tvx-fault-code-detail>summary:after{content:'＋';margin-left:auto;color:#c36a1b;font-size:19px;font-weight:900}
    .tvx-fault-brand-group[open]>summary:after,.tvx-fault-model-group[open]>summary:after,.tvx-fault-code-detail[open]>summary:after{content:'−'}
    .tvx-fault-brand-group>summary{background:linear-gradient(100deg,#f1f6fa,#fff);font-size:17px}
    .tvx-fault-model-list{display:flex;flex-direction:column;gap:8px;padding:9px 10px 12px;background:#f8fafc}
    .tvx-fault-model-group>summary{background:#f4f7fa;font-size:14px}
    .tvx-fault-model-note{margin:0;padding:7px 13px 3px;color:#647582;font-size:12px;line-height:1.45;background:#fff}
    .tvx-fault-code-list{display:flex;flex-direction:column;gap:7px;padding:8px 9px 10px}
    .tvx-fault-code-detail>summary{min-height:43px;padding:8px 10px;font-size:13px;font-weight:700}
    .tvx-fault-code-detail[open]{border-color:#aebfce;box-shadow:0 3px 10px #17354b0c}
    .tvx-fault-code-pill{flex:0 0 auto;min-width:53px;justify-content:center}
    .tvx-fault-code-summary{line-height:1.35;min-width:0}
    .tvx-fault-count{margin-left:auto;flex:0 0 auto;color:#71808c;font-size:11px;font-weight:650;white-space:nowrap}
    .tvx-fault-info-tag{flex:0 0 auto;padding:3px 7px;border-radius:6px;background:#e9f5ee;color:#276b43;font-size:10px;font-weight:800}
    .tvx-fault-code-body{padding:12px 14px 13px;border-top:1px solid #edf1f4;background:#fbfcfd}
    .tvx-fault-code-body section{margin:0 0 10px}
    .tvx-fault-code-body section b{display:block;color:#274a63;font-size:12px;margin-bottom:4px}
    .tvx-fault-code-body section p{margin:0;color:#475966;font-size:13px;line-height:1.55;white-space:pre-line}
    .tvx-fault-source-line{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;padding-top:9px;border-top:1px solid #e7edf1;font-size:11px;color:#75828c}
    .tvx-fault-source-line a{color:#176ba7;font-weight:800;text-decoration:none}
    .tvx-fault-source-line a:hover{text-decoration:underline}
    .tvx-fault-code-body .actions{margin-top:10px}
    .tvx-fault-source-foot{margin:13px 2px 0;color:#7b8993;font-size:11px;line-height:1.5}
    .appointment .appointment-time-group{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto}
    .appointment .appointment-time-label{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:6px 9px;border-radius:9px;background:#173a5b;color:#fff;font-size:11px;font-weight:850;letter-spacing:.2px;white-space:nowrap}
    .appointment .time-badge{background:#e9f2ff;color:#145a9c}
    .appointment .date{font-size:16px;font-weight:850;color:#435766;margin-bottom:10px}
    @media(max-width:600px){.top-controls{gap:6px}.top .off-button{min-width:49px;height:42px;padding:0 9px;font-size:13px}.top .gear{width:44px;height:44px;flex-basis:44px}.tvx-fault-home-grid{gap:9px}.tvx-fault-device-card{min-height:128px;padding:14px}.tvx-fault-device-card strong{font-size:20px}.tvx-fault-form-grid{grid-template-columns:1fr}.appointment .appointment-time-label{font-size:10px;padding:5px 7px}.appointment .time-badge{min-width:60px;padding:6px 8px}}
  `;
  document.head.appendChild(style);
})();

function tvxExitApplication(){
  if(!confirm('TERMOVEX uygulamasını kapatmak istiyor musunuz?'))return;
  const native=window.TermovexNative;
  if(native&&typeof native.exitApp==='function'){native.exitApp();return;}
  try{window.close();}catch(e){}
  alert('Uygulamayı kapatma özelliği yalnızca Android uygulamasında kullanılabilir.');
}

function tvx146DateLabel(value){
  const raw=String(value||'').slice(0,10),m=raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m?`${m[3]}.${m[2]}.${m[1]}`:'Tarih belirtilmedi';
}
function tvx146TimeGroup(value){
  const raw=String(value||''),time=raw.includes('T')?raw.slice(11,16):'--:--';
  return `<span class="appointment-time-group"><span class="appointment-time-label">Randevu saati</span><span class="time-badge">${esc(time)}</span></span>`;
}

// Ana sayfadaki randevular: tarih ayrı satırda, saat müşteri adı hizasında en sağda.
appointmentCards=function(search=false){
  const today=localDateKey(syncedNow()),tomorrow=localTomorrowKey();
  const arr=filtered(db.appointments).filter(x=>{
    const d=(x.date||'').slice(0,10);if(search)return true;
    if(appointmentFilter==='today')return d===today;
    if(appointmentFilter==='tomorrow')return d===tomorrow;
    if(appointmentFilter==='range')return (!rangeStart||d>=rangeStart)&&(!rangeEnd||d<=rangeEnd);
    return true;
  }).sort((a,b)=>(a.date||'9999-12-31').localeCompare(b.date||'9999-12-31'));
  if(!arr.length)return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';
  return arr.map(x=>{
    const i=db.appointments.indexOf(x),phone=x.phone||db.customers.find(c=>c.name===x.customer)?.phone||'',address=x.address||x.detail||'';
    return `<article class="item appointment"><div class="date">${esc(tvx146DateLabel(x.date))}</div><span class="service-tag">${esc(x.serviceType||x.title||'Servis')}</span><div class="customer"><span>${esc(x.customer||'Müşteri')}</span>${tvx146TimeGroup(x.date)}</div><div class="detail">${phone?'Telefon: '+esc(phone)+'\n':''}${address?'Adres: '+esc(address)+'\n':''}${x.title?'Hizmet: '+esc(x.title)+'\n':''}${x.amount?'Ücret: '+money(x.vatAmount||x.amount)+'\n':''}${x.note?'Not: '+esc(x.note)+'\n':''}${x.technician&&x.technician!=='Atanmadı'?'Usta: '+esc(x.technician):''}</div><div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" style="width:auto;padding:10px 14px;border-radius:10px;font-size:14px" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button></div></article>`;
  }).join('');
};

// Kaydedilen randevular: Sil burada kalır; tarih ve saat ana sayfayla aynı düzeni kullanır.
appointmentPageCards=function(){
  const arr=filtered(db.appointments).filter(x=>{
    const d=(x.date||'').slice(0,10);
    return appointmentPageFilter!=='range'||((!appointmentPageStart||d>=appointmentPageStart)&&(!appointmentPageEnd||d<=appointmentPageEnd));
  }).sort((x,y)=>{
    const now=syncedNow().getTime();let ta=x.date?new Date(x.date).getTime():Infinity,tb=y.date?new Date(y.date).getTime():Infinity;
    if(!Number.isFinite(ta))ta=Infinity;if(!Number.isFinite(tb))tb=Infinity;
    const fa=ta>=now,fb=tb>=now;if(fa!==fb)return fa?-1:1;return fa?ta-tb:tb-ta;
  });
  if(!arr.length)return '<div class="empty">Bu filtrede randevu bulunamadı.</div>';
  return arr.map(x=>{
    const i=db.appointments.indexOf(x),address=x.address||x.detail||'';
    return `<article class="item appointment"><div class="date">${esc(tvx146DateLabel(x.date))}</div><span class="service-tag">${esc(x.serviceType||x.title||'Servis')}</span><div class="customer"><span>${esc(x.customer||'Müşteri belirtilmedi')}</span>${tvx146TimeGroup(x.date)}</div><div class="detail">${x.phone?'Telefon: '+esc(x.phone)+'\n':''}${address?'Adres: '+esc(address)+'\n':''}${x.title?'Hizmet: '+esc(x.title)+'\n':''}${x.amount?'Ücret: '+money(x.vatAmount||x.amount)+'\n':''}${x.note?'Not: '+esc(x.note)+'\n':''}${x.technician&&x.technician!=='Atanmadı'?'Usta: '+esc(x.technician):''}</div>${appointmentTechnicianControl(i,x)}<div class="actions"><button class="btn gold" onclick="editAppointment(${i})">Düzenle</button><button class="btn whatsapp" style="width:auto;padding:10px 14px;border-radius:10px;font-size:14px" onclick="sendAppointmentToTechnician(${i})">Ustaya Ata</button><button class="btn tsf-action" onclick="loadAppointmentIntoService(${i},this)">TSF</button><button class="btn danger" onclick="del('appointments',${i})">Sil</button></div></article>`;
  }).join('');
};

// Personel başlığı büyütülür; izin matrisi her personel kartında açılır-kapanır.
tvxStaffAccessPanelHtml=function(){
  const staff=db.staff||[],access=tvxStaffAccessStore();
  const heading='<h2 class="tvx-access-title">Personel Yetki Ata</h2><p class="muted tvx-access-intro">Her ustaya ayrı giriş şifresi verin. Bölüm erişimi ile Ekle / Düzenle / Sil izinlerini ayrı ayrı belirleyin.</p>';
  if(!staff.length)return `<div class="panel tvx-access-panel">${heading}<p class="muted">Önce Personel bölümüne usta/teknisyen kaydı ekleyin. Ardından burada şifre ve yetki tanımlayın.</p></div>`;
  return `<div class="panel tvx-access-panel">${heading}${staff.map((person,i)=>{
    const key=tvxStaffAccessKey(person),a=access[key]||{},perms=Array.isArray(a.permissions)?a.permissions:['Randevular','Müşteriler','Servisler','Takvim'];
    return `<section class="tvx-staff-access-card"><div class="tvx-staff-access-heading"><div><strong>${esc(person.name||'İsimsiz personel')}</strong><div class="sub">${esc(person.phone||'Telefon kayıtlı değil')} · ${esc(person.expertise||'Uzmanlık belirtilmedi')}</div></div><span class="tvx-access-state ${a.passwordHash?'is-ready':''}">${a.passwordHash?'Şifre tanımlı':'Şifre bekliyor'}</span></div>
      <div class="field"><label>${a.passwordHash?'Yeni şifre belirle (değiştirmek için)':'Personel giriş şifresi'}</label><input id="tvxStaffPassword_${i}" type="password" minlength="4" maxlength="64" autocomplete="new-password" placeholder="En az 4 karakter"></div>
      <details class="tvx-permission-details"><summary><strong>Bölüm ve işlem izinleri</strong><span>${perms.length} bölüm seçili · Açmak için dokunun</span></summary><div class="tvx-permission-guide"><b>Yetki ayarları</b><span>İşaretli bölüm personele görünür. Ekle, Düzenle ve Sil işlemlerini ayrıca seçin.</span></div>
      <div class="tvx-permission-grid-head"><strong>Bölüm erişimi</strong><strong>İşlem izinleri</strong></div>
      <div class="tvx-permission-grid">${TVX_PERMISSION_PAGES.map(p=>{const acts=a.pageActions&&Array.isArray(a.pageActions[p])?a.pageActions[p]:['create','edit','delete'];return `<div class="tvx-permission-row"><label class="tvx-permission-page"><input type="checkbox" data-staff-index="${i}" data-staff-view="1" data-permission="${esc(p)}" ${perms.includes(p)?'checked':''}><strong>${esc(p)}</strong></label><div class="tvx-permission-actions">${[['create','Ekle'],['edit','Düzenle'],['delete','Sil']].map(([action,label])=>`<label><input type="checkbox" data-staff-action-index="${i}" data-action-page="${esc(p)}" data-action="${action}" ${acts.includes(action)?'checked':''}>${label}</label>`).join('')}</div></div>`;}).join('')}</div></details>
      <div class="actions"><button class="btn gold" type="button" onclick="tvxSaveStaffAccess(${i})">Yetkileri kaydet</button><button class="btn light" type="button" onclick="tvxEnableStaffDevice(${i})">Bu telefonu bu personele sınırla</button></div><p class="muted small">“Bu telefonu sınırla” düğmesine personelin kendi telefonunda, bilgiler senkronize edildikten sonra basın.</p></section>`;
  }).join('')}</div>`;
};

// Arıza kodları, settings altında saklanır ve internet senkronizasyon paketine dahil olur.
let tvxFaultDevice='';let tvxFaultFilter='';
// TERMOVEX_FAULT_CATALOG_147_START
const TVX_FAULT_SEED_147=[{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E01","description":"Ateşleme başarısız","cause":"Kılavuzda olası neden olarak kombiye gaz ulaşmaması gösterilir.","solution":"Kullanıcının güvenli biçimde kontrol edebileceği gaz vanası/şebeke gazı kontrolünden sonra kılavuzdaki reseti bir kez uygulayın. Hata sürerse E.C.A. yetkili servisine başvurun.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E02","description":"Yanlış alev sinyali","cause":"Gaz valfi kapalı durumdayken brülörde alev algılanması.","solution":"Reset sonrası hata sürerse cihazı zorlamayın; E.C.A. yetkili servisine başvurun.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E03","description":"Aşırı sıcaklık","cause":"Gidiş veya dönüş suyu sıcaklığının kılavuzda belirtilen 90°C sınırını aşması.","solution":"Tesisat vanalarının ve kış modunda en az bir radyatör vanasının açık olduğunu kontrol edin. Kılavuzdaki resetten sonra tekrar ederse yetkili servis çağırın.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E05","description":"Fan geri bildirim hatası","cause":"Bir dakikadan uzun süre fan geri bildirimi alınamaması; fan veya bağlantı kablosu kaynaklı olabilir.","solution":"Fan ve kablo kontrolü servis işidir. Reset sonrası sürerse yetkili servis çağırın; cihazı açmayın.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E06","description":"Fan sinyal hatası","cause":"Fan hız sinyalinin 60 saniye boyunca izin verilen aralıkta olmaması.","solution":"Fan, kablolama ve kontrol devresi teknik servis tarafından ölçülmelidir. Kılavuzdaki resetten sonra sürerse yetkili servis.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E07","description":"Eşanjör yüksek sıcaklık","cause":"Kılavuza göre yüksek baca gazı sıcaklığı.","solution":"Cihazı zorlamayın. Kılavuzdaki reset sonrası hata sürerse yetkili servis kontrolü gerekir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E08","description":"Alev devresi hatası","cause":"Elektronik kart/alev kontrol devresi kaynaklı olabilir.","solution":"Elektronik kart ve alev algılama devresi servis tarafından kontrol edilmelidir; reset sonrası sürerse yetkili servis.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E09","description":"Valf geri bildirim hatası","cause":"Gaz valfinden beklenen geri bildirimin alınmaması.","solution":"Gaz valfi ve elektronik kontrol devresi servis tarafından kontrol edilmelidir. Kullanıcı müdahalesi yapmayın.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E12","description":"EEPROM kontrol hatası","cause":"Elektronik kartın kalıcı hafıza kontrolünde hata.","solution":"Kart yazılımı/elektronik kart kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E15","description":"Sıcaklık sensörü ölçüm sapması","cause":"Sıcaklık sensörlerinden gelen ölçümlerde beklenen aralık dışında sapma.","solution":"Sensörler ve bağlantıları teknik servis tarafından ölçülmelidir; resetten sonra sürerse yetkili servis.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E16","description":"Gidiş suyu sensör hatası","cause":"Gidiş suyu sıcaklık sensöründe beklenen sıcaklık değişiminin algılanmaması.","solution":"Gidiş sensörü ve kablo bağlantısı servis tarafından kontrol edilmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E17","description":"Dönüş suyu sensör hatası","cause":"Dönüş suyu sıcaklık sensöründe beklenen sıcaklık değişiminin algılanmaması.","solution":"Dönüş sensörü ve kablo bağlantısı servis tarafından kontrol edilmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E18","description":"NTC sensör testi","cause":"Sensör ölçümündeki sıcaklık değişiminin kılavuzda belirtilen sınırı aşması.","solution":"Sensör ölçümü ve soket/kablo kontrolü teknik servis tarafından yapılmalıdır.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E21","description":"ADC / elektronik kart hatası","cause":"Analog-dijital dönüştürücü kontrolünde hata; elektronik kart şüpheli olabilir.","solution":"Elektronik kartın ölçüm ve bağlantı kontrolleri yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E33","description":"Dönüş suyu sensör devresi","cause":"Dönüş sensöründe kısa devre veya açık devre algılanması.","solution":"Sensör direnci ve kablo tesisatı servis tarafından ölçülmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E35","description":"Gidiş suyu sensör devresi","cause":"Gidiş sensöründe kısa devre veya açık devre algılanması.","solution":"Sensör direnci ve kablo tesisatı servis tarafından ölçülmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E54","description":"Sifon hatası","cause":"Kılavuzdaki hata tablosu sifon problemi olarak tanımlar.","solution":"Sifon/kondens hattı kontrolünü yetkili servis yapmalıdır; reset sonrası sürerse servis çağırın.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"E80","description":"Swap testi hatası","cause":"Dönüş suyu sensörünün ölçtüğü sıcaklığın gidiş suyu sensöründen yüksek olması.","solution":"Sensör yerleşimi, bağlantıları ve hidrolik çalışma servis tarafından kontrol edilmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F07","description":"Yüksek baca gazı sıcaklığı","cause":"Baca gazı sıcaklığının kılavuzdaki 95°C sınırını aşması.","solution":"Baca gazı yolu ve yanma analizi yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F08","description":"İyonizasyon komponent hatası","cause":"İyonizasyon devresi bileşenlerinde hata.","solution":"Alev algılama/iyonizasyon devresi servis tarafından ölçülmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F13","description":"Aşırı resetleme","cause":"Bir saat içinde beşten fazla reset girişimi yapılması.","solution":"Tekrarlayan reset denemesi yapmayın; E.C.A. yetkili servisine başvurun.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F22","description":"Gaz valfi devresi","cause":"Elektronik kart veya gaz valfi kumanda devresi arızalı olabilir.","solution":"Gaz valfi ve kart devresi yalnızca yetkili servisçe kontrol edilmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F25","description":"Elektronik kart yazılımı","cause":"Elektronik kart yazılımıyla ilgili hata.","solution":"Kart yazılımı/parametreleri yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F34","description":"Düşük besleme gerilimi","cause":"Kılavuza göre besleme geriliminin 170 V altına düşmesi.","solution":"Şebeke gerilimi yetkili elektrikçi tarafından ölçülmelidir. Gerilim normale dönmesine rağmen hata sürerse kombi servisi çağırın.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F37","description":"Düşük tesisat su basıncı","cause":"Basınç sensörü yaklaşık 0,4 bar seviyesinde düşük basınç algılar.","solution":"Kılavuzdaki doldurma talimatına göre basıncı kontrol edin; kılavuz 1,5–2 bar aralığını belirtir. Kaçak şüphesinde doldurmayı sürdürmeyin; servis çağırın.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"E.C.A.","model":"Proteus Premix PPR 14/20/24/28/30/35/42/45 HM/HCH/HST","code":"F39","description":"Dış hava sensörü hatası","cause":"Dış hava sensörü veya bağlantısı arızalı olabilir.","solution":"Sensör/kablo kontrolü servis tarafından yapılmalıdır; reset sonrası sürerse yetkili servis.","sourceUrl":"https://eca.com.tr/uploads/documents/aff/a1a45d25-44e3-4ca3-8001-786e45e7a0d3.pdf","sourceTitle":"E.C.A. Proteus Premix PPR kullanma ve montaj kılavuzu","modelNote":"Üretici kılavuzu bu Proteus Premix PPR ürün ailesi içindir; cihaz etiketindeki alt model ve yazılım sürümünü sahada teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E01","description":"Başarısız ateşleme","cause":"Cihaz ateşleme/alev oluşturma aşamasını tamamlayamıyor.","solution":"Kılavuz reset tuşunu bir kez kullanmayı; hata sürerse yetkili servisi aramayı önerir. Gaz valfi/yanma devresine müdahale etmeyin.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E02","description":"Hatalı alev oluşumu","cause":"Kontrol sistemi beklenmeyen alev sinyali algılıyor.","solution":"Kılavuzdaki reset sonrası hata sürerse yetkili servis çağırın; gaz valfine müdahale etmeyin.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E03","description":"Aşırı ısınma","cause":"Cihaz aşırı sıcaklık korumasına geçmiş.","solution":"Tesisat akışı, pompa ve sensör kontrolleri servis tarafından yapılmalıdır. Reset sonrası sürerse servis çağırın.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E05","description":"Fan geri besleme hatası","cause":"Fan veya fan geri bildirim devresi sorunu.","solution":"Fan, kablo ve baca sistemi teknik servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E09","description":"Gaz valfi geri besleme hatası","cause":"Gaz valfi geri bildirim devresinde hata.","solution":"Gaz valfi ve kontrol kartı serviste kontrol edilmelidir.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E12","description":"EEPROM yazılım arızası","cause":"Elektronik kart kalıcı hafıza/yazılım kontrolü hatası.","solution":"Elektronik kart kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E15","description":"Sensör sıcaklık değişim hatası","cause":"Sensör ölçüm değişimi beklenen davranışta değil.","solution":"Sensör ve kablolama ölçümleri yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E16","description":"Dönüş sıcaklık sensörü","cause":"Dönüş sensöründe kilitlenme/ölçüm hatası.","solution":"Sensör ve bağlantı kontrolü teknik servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E17","description":"Çıkış sıcaklık sensörü","cause":"Çıkış sensöründe kilitlenme/ölçüm hatası.","solution":"Sensör ve bağlantı kontrolü teknik servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E18","description":"NTC sensör testi","cause":"NTC sensör kontrolünde hata.","solution":"NTC sensörü ve soketleri servis tarafından ölçülmelidir.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E21","description":"Elektronik kart arızası","cause":"Elektronik kartta kontrol hatası.","solution":"Kart ve bağlantıları yetkili servis incelemelidir.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E33","description":"Dönüş sıcaklık sensörü","cause":"Dönüş sensör devresiyle ilgili hata.","solution":"Sensörün kısa/açık devre kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"E35","description":"Çıkış sıcaklık sensörü","cause":"Çıkış sensör devresiyle ilgili hata.","solution":"Sensörün kısa/açık devre kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F13","description":"Reset kilitlenmesi","cause":"Cihaz reset korumasına geçmiş.","solution":"Kılavuzun belirttiği şekilde cihazın elektrik beslemesini kapatıp açma işlemi bir kez uygulanabilir; sürerse servis çağırın.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F34","description":"Düşük besleme gerilimi","cause":"Elektrik beslemesi izin verilen seviyenin altında.","solution":"Şebeke gerilimini yetkili elektrikçiye ölçtürün; cihazın elektrik bölümünü açmayın.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F37","description":"Düşük su basıncı","cause":"Tesisat basıncı düşük.","solution":"Kılavuzdaki doldurma talimatı ve basınç aralığını izleyin; basınç tekrar düşüyorsa kaçak kontrolü için servis çağırın.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F39","description":"Dış hava sensörü","cause":"Dış hava sensörü devresinde hata.","solution":"Sensör/kablo ölçümü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F40","description":"Yüksek su basıncı","cause":"Tesisat su basıncı yüksek.","solution":"Cihazın basıncını ve doldurma sistemini servis kılavuzuna göre kontrol ettirin; basınç boşaltma veya vana müdahalesini teknisyen yapmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F41","description":"Otomatik doldurma devrede","cause":"Otomatik su doldurma fonksiyonu çalışıyor.","solution":"Doldurma işleminin tamamlanmasını gözleyin; sürekli devrede kalırsa servis çağırın.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F42","description":"Otomatik doldurma tamamlanamadı","cause":"Otomatik doldurma işlemi tamamlanamamış.","solution":"Şebeke suyu ve doldurma devresi yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F43","description":"Doldurma sonrası düşük basınç","cause":"Otomatik doldurma sonrasında basınç yeterli seviyeye ulaşmamış.","solution":"Kaçak ve basınç sensörü kontrolü servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F47","description":"Basınç anahtarı bağlantısı","cause":"Su basınç anahtarı bağlantısı algılanmıyor.","solution":"Basınç anahtarı ve tesisat kablolaması yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F50","description":"Sıcak su boyler sensörü","cause":"Boyler sıcak su sensöründe hata.","solution":"Sensör ve kablo ölçümü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F51","description":"PT1000 sensörü","cause":"PT1000 sıcaklık sensöründe hata.","solution":"Sensör direnci ve bağlantısı servis tarafından ölçülmelidir.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F52","description":"Kullanım suyu sensörü","cause":"Kullanım suyu sensöründe hata.","solution":"Sensör ve bağlantı kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F53","description":"Ana eşanjör ısı sigortası","cause":"Ana eşanjörün ısı emniyet elemanıyla ilgili hata.","solution":"Aşırı ısınma sebebi ve emniyet elemanı servis tarafından incelenmelidir; emniyet elemanını köprülemeyin.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Baymak","model":"Duotec Premix 33 / 42 / 45 kW","code":"F81","description":"Sensör testi","cause":"Sensörlerin birlikte kontrolünde hata.","solution":"Tüm sensör devrelerinin ölçümü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.baymak.com.tr/media/4608/baymak-duotec-premix-tam-yogusmali-kombi-kullanma-k%C4%B1lavuzu.pdf","sourceTitle":"Baymak Duotec Premix tam yoğuşmalı kombi kullanma kılavuzu","modelNote":"Baymak Duotec Premix kullanma kılavuzundaki hata tablosu; varyant ve üretim yılına göre cihazın kendi kılavuzuyla karşılaştırın.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F13","description":"Boyler sıcaklık sensörü kısa devresi","cause":"Boyler sensörü, kablosu veya bağlantısında kısa devre olabilir.","solution":"Yetkili servis; sensör ve kabloyu model kılavuzuna göre ölçmeli.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F20","description":"Aşırı sıcaklık güvenlik kesmesi","cause":"Gidiş/dönüş sıcaklığı maksimum sınırı aşınca güvenlik devresi gaz valfini kapatır; düşük su, sensör, pompa veya vana problemi olasıdır.","solution":"Cihazı resetleyerek zorlamayın. Aşırı ısınma koruması nedeniyle yetkili servis kontrolü gerekir.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F22","description":"Düşük su veya düşük tesisat basıncı","cause":"Sistemde su/basınç yetersiz olabilir; basınç sensörü, pompa veya kablo da arızalı olabilir.","solution":"Model kılavuzundaki basınç talimatını kontrol edin. Basınç tekrar düşüyor ya da hata sürüyorsa yetkili servis çağırın.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F23","description":"Gidiş-dönüş sıcaklık farkı fazla","cause":"Sistemde hava, sensör bağlantısı, pompa akışı veya üç yollu vana problemi olabilir.","solution":"Hidrolik akış ve sensör kontrolleri yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F25","description":"Atık gaz sıcaklığı yüksek","cause":"Kablo demeti veya baca gazı sıcaklığıyla ilgili problem olabilir.","solution":"Baca/yanma sistemi güvenlik ölçümleri yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F27","description":"Brülör kapalıyken alev sinyali","cause":"Gaz valfi sızıntısı veya elektronik kart arızası olasılığı.","solution":"Gaz armatürüne dokunmayın; cihazı güvenli duruma alıp yetkili servise haber verin.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F28","description":"Ateşleme sırasında alev algılanmıyor","cause":"Gaz beslemesi, ateşleme/iyonizasyon elektrodu, topraklama, hava-baca yolu veya gaz valfiyle ilgili nedenler olabilir.","solution":"Gaz kokusu varsa cihazı çalıştırmayın; alanı havalandırıp gaz acil hattına başvurun. Diğer durumlarda yetkili servis teşhisi gerekir.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F29","description":"Çalışırken alev sönmesi sonrası yeniden ateşleme başarısız","cause":"Gaz beslemesi, baca/hava yolu, elektrot, kablo, brülör veya kondens hattı kaynaklı olabilir.","solution":"Gaz/baca/yanma devresine müdahale etmeyin; yetkili servis kontrolü gerekir.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F61","description":"Gaz armatürü çalışmıyor","cause":"Gaz armatürü veya elektronik kart arızası olasıdır.","solution":"Gaz armatürü ve kontrol kartı yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F62","description":"Alev kaybının geç algılanması","cause":"Gaz armatürü, elektronik kart veya ateşleme elektrodu kaynaklı olabilir.","solution":"Cihazı tekrar tekrar resetlemeyin; yetkili servis çağırın.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Vaillant","model":"Model serisine göre doğrulanmalı (Vaillant genel arıza listesi)","code":"F75","description":"Pompa devreye girince basınç algılanmıyor","cause":"Basınç sensörü, iç pompa, genleşme tankı, sistem basıncı, hava veya kablo arızası olabilir.","solution":"Basınç ve pompa teşhisini yetkili servis yapmalıdır; cihazı açmayın.","sourceUrl":"https://www.vaillant.com.tr/faydali-bilgiler/yardim-merkezi/kombi-ariza-kodlari/","sourceTitle":"Vaillant resmi kombi arıza kodları ve çözüm sayfası","modelNote":"Vaillant resmi yardım sayfası genel kod açıklamaları sağlar; F kodlarının cihazdaki tam karşılığını ürün etiketi ve ilgili model kılavuzundan teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"A7","description":"Boyler sıcaklık sensörü tanınmıyor","cause":"Boyler sensörü veya kablo bağlantısı algılanmıyor.","solution":"Boyler sensörünü ve bağlantı kablosunu kontrol ettirin; yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/a7/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"A8","description":"BUS iletişim kesintisi","cause":"Oda termostatı/BUS iletişim hattında kesinti olabilir.","solution":"Termostat kablosu ve bağlantısı yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/a8/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"CE","description":"Tesisat su basıncı düşük","cause":"Isıtma devresi basıncı düşük.","solution":"Bosch destek sayfası basıncın 1,2 bar seviyesine yükseltilmesini belirtir. Model kılavuzundaki doldurma yöntemini izleyin; hata sürerse yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/ce/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"E2","description":"Gidiş suyu sıcaklık sensörü","cause":"Gidiş sıcaklık sensörü arızalı olabilir.","solution":"Sensör ve bağlantı kablosu yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/e2/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"E9","description":"Emniyet/ısıtma devresi problemi","cause":"Düşük tesisat basıncı, su kaçağı, emniyet ventili veya hidrolik grup kaynaklı olabilir.","solution":"Basınç göstergesini kontrol edin; düşükse model kılavuzuna göre hareket edin. Kaçak veya tekrarlayan hata varsa yetkili servis çağırın.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/e9/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"EA","description":"Alev algılanmıyor","cause":"Gaz beslemesi/ateşleme aşamasında alev algılanmıyor olabilir.","solution":"Güvenli biçimde gaz kokusu olmadığını ve gaz beslemesini kontrol edin. Gaz kokusu varsa cihazı çalıştırmayın; acil gaz hattını arayın. Hata sürerse yetkili servis çağırın.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/ea/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"F0","description":"Dahili hata","cause":"Cihaz dahili kontrol hatası algılıyor.","solution":"Bosch üretici yönlendirmesi: yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/f0/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"F1","description":"Dahili hata","cause":"Cihaz dahili kontrol hatası algılıyor.","solution":"Bosch üretici yönlendirmesi: yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/f1/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"FA","description":"Gaz kesildikten sonra alev sinyali","cause":"Gaz kesme durumuyla alev algısı arasında tutarsızlık.","solution":"Gaz armatürü ve alev algılama güvenliği için yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/fa/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 2500 W","code":"Fd","description":"Reset düğmesine uzun basma","cause":"Reset tuşuna uzun süre basılmış olabilir.","solution":"Bosch sayfası reset tuşuna 30 saniyeyi aşmadan basılmasını belirtir; hata sürerse yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/fd/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 2500 W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 7000i W","code":"A8","description":"BUS iletişim kesintisi","cause":"Oda termostatı/BUS iletişim hattında kesinti olabilir.","solution":"Termostat kablosu ve bağlantısı yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/a8/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 7000i W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 7000i W","code":"E2","description":"Gidiş suyu sıcaklık sensörü","cause":"Gidiş sıcaklık sensörü arızalı olabilir.","solution":"Sensör ve bağlantı kablosu yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/e2/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 7000i W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 7000i W","code":"E9","description":"Emniyet/ısıtma devresi problemi","cause":"Düşük tesisat basıncı, su kaçağı, emniyet ventili veya hidrolik grup kaynaklı olabilir.","solution":"Basınç göstergesini kontrol edin; düşükse model kılavuzuna göre hareket edin. Kaçak veya tekrarlayan hata varsa yetkili servis çağırın.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/e9/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 7000i W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 7000i W","code":"EA","description":"Alev algılanmıyor","cause":"Gaz beslemesi/ateşleme aşamasında alev algılanmıyor olabilir.","solution":"Güvenli biçimde gaz kokusu olmadığını ve gaz beslemesini kontrol edin. Gaz kokusu varsa cihazı çalıştırmayın; acil gaz hattını arayın. Hata sürerse yetkili servis çağırın.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/ea/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 7000i W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 7000i W","code":"F0","description":"Dahili hata","cause":"Cihaz dahili kontrol hatası algılıyor.","solution":"Bosch üretici yönlendirmesi: yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/f0/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 7000i W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Condens 7000i W","code":"FA","description":"Gaz kesildikten sonra alev sinyali","cause":"Gaz kesme durumuyla alev algısı arasında tutarsızlık.","solution":"Gaz armatürü ve alev algılama güvenliği için yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/fa/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Condens 7000i W için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"A8","description":"BUS iletişim kesintisi","cause":"Oda termostatı/BUS iletişim hattında kesinti olabilir.","solution":"Termostat kablosu ve bağlantısı yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/a8/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"E2","description":"Gidiş suyu sıcaklık sensörü","cause":"Gidiş sıcaklık sensörü arızalı olabilir.","solution":"Sensör ve bağlantı kablosu yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/e2/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"E9","description":"Emniyet/ısıtma devresi problemi","cause":"Düşük tesisat basıncı, su kaçağı, emniyet ventili veya hidrolik grup kaynaklı olabilir.","solution":"Basınç göstergesini kontrol edin; düşükse model kılavuzuna göre hareket edin. Kaçak veya tekrarlayan hata varsa yetkili servis çağırın.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/e9/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"EA","description":"Alev algılanmıyor","cause":"Gaz beslemesi/ateşleme aşamasında alev algılanmıyor olabilir.","solution":"Güvenli biçimde gaz kokusu olmadığını ve gaz beslemesini kontrol edin. Gaz kokusu varsa cihazı çalıştırmayın; acil gaz hattını arayın. Hata sürerse yetkili servis çağırın.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/ea/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"F0","description":"Dahili hata","cause":"Cihaz dahili kontrol hatası algılıyor.","solution":"Bosch üretici yönlendirmesi: yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/f0/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"F1","description":"Dahili hata","cause":"Cihaz dahili kontrol hatası algılıyor.","solution":"Bosch üretici yönlendirmesi: yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/f1/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"FA","description":"Gaz kesildikten sonra alev sinyali","cause":"Gaz kesme durumuyla alev algısı arasında tutarsızlık.","solution":"Gaz armatürü ve alev algılama güvenliği için yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/fa/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"kombi","brand":"Bosch","model":"Comfort Condense","code":"Fd","description":"Reset düğmesine uzun basma","cause":"Reset tuşuna uzun süre basılmış olabilir.","solution":"Bosch sayfası reset tuşuna 30 saniyeyi aşmadan basılmasını belirtir; hata sürerse yetkili servise başvurun.","sourceUrl":"https://www.bosch-homecomfort.com/tr/tr/residential/servis-hizmetlerimiz/ariza-kodlari-ve-cozumleri/fd/","sourceTitle":"Bosch Home Comfort arıza kodu sayfası","modelNote":"Bosch resmi model listesinde Comfort Condense için bu kod listelenir; ürün varyantı ve seri numarasını ayrıca teyit edin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E101","description":"İç/dış ünite haberleşme hatası","cause":"Bir dakika içinde iç ve dış ünite arasında iletişim kurulamamış.","solution":"Sigorta/enerji durumunu dışarıdan kontrol edin; iç-dış ünite kablolama ve kart teşhisini servis yapmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E102","description":"İç/dış ünite haberleşme hatası","cause":"İç ve dış ünite iletişimi zaman aşımına uğramış.","solution":"Bağlantı ve besleme kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E202","description":"İç/dış ünite haberleşme hatası","cause":"İç ve dış ünite arasında iletişim kurulamamış.","solution":"Kablo, besleme ve kontrol kartı teşhisi için Samsung servisine başvurun.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E121","description":"İç ünite oda sensörü","cause":"İç ortam sıcaklık sensörü hatası.","solution":"Sensör ve kablosu servis tarafından ölçülmelidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E122","description":"İç ünite boru sensörü","cause":"İç ünite boru sıcaklık sensörü hatası.","solution":"Sensör ve kablosu servis tarafından ölçülmelidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E154","description":"İç fan motoru hız hatası","cause":"İç fanın belirtilen süre içinde hedef devre ulaşmaması.","solution":"Fan/motor ve sürücü kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E162","description":"EEPROM hatası","cause":"Elektronik kart kalıcı hafıza hatası.","solution":"Kontrol kartı teşhisi için Samsung servisine başvurun.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E186","description":"MPI geri bildirim hatası","cause":"MPI geri bildirim hattında hata.","solution":"Model kılavuzuna göre servis teşhisi gerekir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E203","description":"Dış ünite kart haberleşmesi","cause":"Dış ünite elektronik kartı ile inverter kontrolü arasında iletişim hatası.","solution":"Kart ve haberleşme devresi servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E221","description":"Dış ünite oda sensörü","cause":"Dış ünite sıcaklık sensörü hatası.","solution":"Sensör ve bağlantı kablosu yetkili servis tarafından ölçülmelidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E237","description":"Dış ünite oda sensörü","cause":"Dış ünite sıcaklık sensörü devresinde hata.","solution":"Sensör ve bağlantı kablosu yetkili servis tarafından ölçülmelidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E251","description":"Tahliye sıcaklık sensörü","cause":"Kompresör tahliye sıcaklığı sensörü hatası.","solution":"Sensör ölçümü ve soğutma devresi kontrolü yetkili teknisyen tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E416","description":"Tahliye sıcaklığı aşırı","cause":"Kompresör gaz tahliye sıcaklığı aşırı yüksek.","solution":"Cihazı zorlamayın; soğutma devresi ve kompresör kontrolleri servis işidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E458","description":"Dış fan hatası","cause":"Dış ünite fan devresinde hata.","solution":"Fan motoru ve sürücü devresi yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E461","description":"Kompresör başlatma hatası","cause":"Kompresör start alamıyor.","solution":"Kompresör ve inverter sürücüsü için yetkili servis çağırın.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E462","description":"PFC aşırı akım","cause":"Güç faktörü düzeltme devresinde aşırı akım koruması.","solution":"Elektrik/inverter devresine müdahale etmeyin; yetkili servis gerekir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E464","description":"IPM aşırı akım","cause":"IPM güç modülünde aşırı akım koruması.","solution":"Güç elektroniği teşhisi yalnızca yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E465","description":"Kompresör voltaj sınırı","cause":"Kompresör gerilimi çalışma sınırının dışında.","solution":"Şebeke ve inverter ölçümleri yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E467","description":"Kompresör dönüş hatası","cause":"Kompresör dönüş/konum geri bildirimi hatası.","solution":"Kompresör sürücü ve bağlantı teşhisi gerekir; yetkili servise başvurun.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E468","description":"Akım sensörü","cause":"Akım sensörü devresinde hata.","solution":"Elektronik kart ve sensör ölçümü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E469","description":"DC iletişim voltaj sensörü","cause":"DC hat gerilim ölçüm sensöründe hata.","solution":"Güç elektroniğine müdahale etmeyin; servis çağırın.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E471","description":"OTP hatası","cause":"Aşırı sıcaklık koruma/OTP hatası.","solution":"Cihazı kapatın; sebep ve kart kontrolleri için yetkili servis çağırın.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E472","description":"AC voltaj sinyal hatası","cause":"AC besleme voltaj algılama sinyalinde hata.","solution":"Besleme ve elektronik kart ölçümü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E554","description":"Gaz kaçak algısı","cause":"Soğutucu akışkan kaçak algılama uyarısı.","solution":"Cihazı durdurun; kaçak kontrolü ve soğutucu işlemleri sertifikalı klima teknisyeni tarafından yapılmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"E556","description":"Kapasite karşılaştırma hatası","cause":"Cihaz kapasite/konfigürasyon karşılaştırmasını tamamlayamıyor.","solution":"Model uyumu, bağlantı ve devreye alma ayarları yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima hata kodları ve çözümleri","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"CF","description":"Filtre temizleme hatırlatıcısı","cause":"Yaklaşık 14 günlük periyotta filtre temizliği hatırlatılır.","solution":"Filtreyi cihazın kullanıcı kılavuzuna göre temizleyin ve hatırlatıcıyı sıfırlayın.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima bilgi kodları","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Bilgi","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"C1","description":"Otomatik temizleme bilgisi","cause":"Klimanın otomatik temizleme işlemi sırasında görüntülenir.","solution":"Otomatik temizleme işleminin tamamlanmasını bekleyin.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima bilgi kodları","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Bilgi","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Samsung","model":"Split klima – ürün etiketi/kılavuzuyla model teyidi gerekli","code":"DF","description":"Buz çözme bilgisi","cause":"Dış ünite eşanjöründeki buzun çözülmesi için defrost işlemi yürütülür.","solution":"Kılavuzda belirtilen defrost süresince bekleyin; işlem tamamlanınca kod kaybolmalıdır.","sourceUrl":"https://www.samsung.com/tr/support/home-appliances/what-are-samsung-air-conditioner-error-codes-and-solutions/","sourceTitle":"Samsung Türkiye klima bilgi kodları","modelNote":"Samsung Türkiye destek sayfası hata kodlarını listeler ve kodların modele göre değişebileceğini özellikle belirtir.","recordType":"Bilgi","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH05","description":"İç/dış ünite haberleşme hatası","cause":"İletişim veya güç sorunu, hatalı/gevşek bağlantı ya da kontrol kartı sorunu olabilir.","solution":"Kurulum sonrası başladıysa montajı yapan servisi arayın. Normal kullanımda bir defa güvenli güç kesme/reset denenebilir; beş dakika sonra devam ederse yetkili servis. Elektrik bağlantılarını açmayın.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH53","description":"İç/dış ünite haberleşme hatası","cause":"İç ve dış ünite arasındaki iletişim kesilmiş.","solution":"CH05 ile aynı iletişim kontrol akışını izleyin; hata sürerse LG servisi.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"E0","description":"İç/dış ünite haberleşme hatası","cause":"Bazı LG inverter modellerinde iletişim sorunu.","solution":"Cihaz modelinin kılavuzunu teyit edin; güç sıfırlaması sonrası devam ederse LG servise başvurun.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH32","description":"Soğutucu devresi/kompresör koruması","cause":"LG destek kaynağı düşük soğutucu akışkan veya kompresör/sürücü koruması olasılığını belirtir.","solution":"Gaz basmayın veya devreyi açmayın. Soğutucu miktarı, kaçak ve kompresör teşhisi sertifikalı klima teknisyenine aittir.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH33","description":"Soğutucu devresi/kompresör koruması","cause":"Düşük soğutucu akışkan veya kompresör/koruma bileşeni problemi olasılığı.","solution":"Soğutucu devresi ölçümü, kaçak arama ve kompresör teşhisi yetkili teknisyen tarafından yapılmalıdır.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH36","description":"Soğutucu devresi/kompresör koruması","cause":"LG destek kaynağında düşük soğutucu seviyesi grubunda listelenir.","solution":"Cihazı zorlamayın; soğutucu devresi ve kompresör kontrolleri yetkili teknisyen tarafından yapılmalıdır.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH38","description":"Soğutucu devresi/kompresör koruması","cause":"Düşük soğutucu seviyesi veya kompresör/sürücü koruması olasılığı.","solution":"Gaz eklemeyin; kaçak kontrolü ve soğutucu devresi teşhisi için servis çağırın.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"F4","description":"Soğutucu devresi/kompresör koruması","cause":"LG destek kaynağında CH32/33/36/38 ile aynı arıza grubunda listelenir.","solution":"Model kılavuzu ile doğrulayın; iç devreye müdahale etmeden yetkili servis çağırın.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH66","description":"Kurulum/test çalıştırma veya bağlantı sorunu","cause":"Yanlış kablolama veya devreye alma/test çalıştırma eksikliği olasılığı.","solution":"Kurulumdan hemen sonra görülürse montaj servisi devreye alma ve kablolamayı kontrol etmelidir.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH90","description":"Kurulum/test çalıştırma veya akış sorunu","cause":"Yanlış bağlantı, eksik test çalıştırma veya kısıtlı soğutucu akışı olabilir.","solution":"Devreye alma ve soğutucu akışı kontrolünü yetkili teknisyen yapmalıdır.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH91","description":"Kurulum/test çalıştırma veya akış sorunu","cause":"LG destek sayfasında kurulum/test/akış problemi grubunda listelenir.","solution":"Modelin servis kılavuzuyla kontrol edin; kurulum hatasında montaj servisine başvurun.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH92","description":"Kurulum/test çalıştırma veya akış sorunu","cause":"LG destek sayfasında kurulum/test/akış problemi grubunda listelenir.","solution":"Modelin servis kılavuzuyla kontrol edin; kurulum hatasında montaj servisine başvurun.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH93","description":"Kurulum/test çalıştırma veya akış sorunu","cause":"LG destek sayfasında kurulum/test/akış problemi grubunda listelenir.","solution":"Modelin servis kılavuzuyla kontrol edin; kurulum hatasında montaj servisine başvurun.","sourceUrl":"https://www.lg.com/us/support/help-library/how-to-troubleshoot-error-codes-ch05-53-e0-ch32-33-36-38-f4-ch66-90-91-92-and-93-on-your-lg-air-conditioner-CT10000014-20155402834134","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"LG","model":"Inverter split klima – model kılavuzuyla doğrulayın","code":"CH07","description":"Çoklu sistem çalışma modu uyuşmazlığı","cause":"İkili sistemde duvar ve salon tipi üniteler farklı çalışma modlarına ayarlanmış olabilir.","solution":"İki iç üniteyi aynı çalışma moduna alın. Kod sürerse model kılavuzuna göre servis kontrolü yapın.","sourceUrl":"https://www.lg.com/us/support/help-library/lg-air-conditioner-guide-to-error-codes--20155047719306","sourceTitle":"LG resmi klima hata kodu destek rehberi","modelNote":"LG kaynağı bazı kodların model tipine göre değiştiğini belirtir; kodu tam model etiketiyle eşleştirin.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"U0","description":"Soğutucu akışkan yetersizliği","cause":"Kılavuzda refrigerant shortage olarak tanımlanır.","solution":"Kaçak ve şarj kontrolü sertifikalı klima teknisyenince yapılmalıdır; gelişigüzel gaz eklemeyin.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"U2","description":"Aşırı/düşük DC gerilim arızası","cause":"DC gerilim çalışma aralığının dışında.","solution":"Besleme ve inverter ölçümü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"U3","description":"İletim/test çalıştırma hatası","cause":"Sistem haberleşme veya test/iletim süreci arızası.","solution":"Model servis kılavuzuna göre iletişim ve devreye alma kontrolü yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"U4","description":"İç/dış ünite sinyal iletişim hatası","cause":"İç ve dış ünite arasında sinyal iletimi başarısız.","solution":"Kablo/terminal ve besleme kontrolü yetkili teknisyen tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"A1","description":"İç ünite elektronik kartı","cause":"İç ünite PCB anormalliği.","solution":"Kart ve bağlantı kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"A5","description":"Donma koruması/yüksek basınç kontrolü","cause":"Isıtma/soğutma çalışma koşullarına bağlı koruma devreye girmiş.","solution":"Hava akışını engelleyen görünür tıkanıklıkları kontrol edin; koruma tekrarlarsa servis teşhisi gerekir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"A6","description":"İç fan motoru arızası","cause":"DC fan motorunda anormallik.","solution":"Fan motoru ve sürücü devresini yetkili servis kontrol etmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"C4","description":"İç eşanjör termistörü","cause":"İç ısı eşanjörü sıcaklık sensörü arızası.","solution":"Termistör ve kablosu servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"C9","description":"Oda sıcaklık termistörü","cause":"Oda sıcaklık sensörü arızası.","solution":"Sensör ve bağlantısı yetkili servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"E1","description":"Dış ünite elektronik kartı","cause":"Dış ünite PCB anormalliği.","solution":"Dış ünite elektronik bölmesi yalnızca yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"E3","description":"Yüksek basınç şalteri","cause":"Yüksek basınç koruması devreye girmiş.","solution":"Hava akışı, eşanjör ve soğutucu devresi incelemesini yetkili teknisyen yapmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"E5","description":"Kompresör aşırı yükü","cause":"Kompresör aşırı yük koruması etkinleşmiş.","solution":"Kompresör/soğutucu devresi ölçümü için servis çağırın.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"E6","description":"Kompresör kilitlenmesi","cause":"Kompresör kilitlenmesi algılanmış.","solution":"Kompresör ve güç beslemesi uzman teknisyen tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"E7","description":"Dış DC fan kilidi","cause":"Dış ünite fanı dönmüyor veya kilitlenmiş.","solution":"Dış ünite fan bölmesine müdahale etmeyin; fan ve sürücü kontrolü servis işidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"F3","description":"Basma borusu sıcaklık kontrolü","cause":"Kompresör basma borusu sıcaklığıyla ilgili koruma.","solution":"Soğutucu akışkan ve kompresör ölçümleri yetkili teknisyen tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"H3","description":"Yüksek basınç şalteri arızası","cause":"Yüksek basınç şalteri devresinde hata.","solution":"Basınç anahtarı ve soğutucu devresi servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"H6","description":"Konum sensörü","cause":"Motor/kompresör konum algılama hatası.","solution":"Sensör ve kontrol devresi yetkili servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"H8","description":"DC gerilim/akım sensörü","cause":"DC gerilim veya akım algılama sensöründe hata.","solution":"Güç elektroniği ölçümü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"H9","description":"Dış hava termistörü","cause":"Dış hava sıcaklık sensörü kısa/açık devre olabilir.","solution":"Termistör ve kablo bağlantısı yetkili servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"J3","description":"Basma borusu termistörü","cause":"Kompresör basma borusu sensörü kısa/açık devre veya hatalı konumda.","solution":"Sensör ve montajı yetkili teknisyen tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"J6","description":"Dış eşanjör termistörü","cause":"Dış ısı eşanjörü sensöründe kısa/açık devre.","solution":"Sensör ve bağlantısı servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"L4","description":"Radyasyon/soğutucu fin sıcaklığı yüksek","cause":"Dış ünite ısı dağıtım fin sıcaklığı yükselmiş.","solution":"Hava akışını engelleyen dış engelleri güvenli mesafeden kontrol edin; devam ederse servis.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"L5","description":"İnverter aşırı akım","cause":"İnverter anlık DC aşırı akım algılamış.","solution":"Elektronik güç devresine müdahale etmeyin; yetkili servis gerekir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"CTXM/FTXM-R serisi (kılavuz: 4PEN518786-5F)","code":"P4","description":"Radyasyon fin termistörü","cause":"Isı dağıtım fin termistörü kısa/açık devre.","solution":"Sensör ve inverter soğutma bölgesi servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/user%20reference%20guide/ac/Split/CTXM-R%2CFTXM-R_4PEN518786-5F_User%20reference%20guide_English.pdf","sourceTitle":"Daikin CTXM/FTXM-R kullanıcı referans kılavuzu","modelNote":"Kodlar yalnızca belirtilen CTXM/FTXM-R kılavuz kapsamı için eklenmiştir; başka Daikin serilerine genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"A1","description":"İç ünite PCB arızası","cause":"İç ünite elektronik kartı anormalliği.","solution":"Kart ve bağlantı kontrolü yetkili klima teknisyeni tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"A3","description":"Drenaj seviyesi kontrol sistemi","cause":"Drenaj seviye kontrolünde anormallik.","solution":"Drenaj hattı ve seviye kontrol ekipmanı servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"A4","description":"Donma koruma sistemi","cause":"Donma koruma fonksiyonunda anormallik.","solution":"Hava akışı ve sensör/koruma devresi kontrolü yetkili servis tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"A5","description":"Yüksek basınç/donma koruması","cause":"Isıtma modunda yüksek basınç veya soğutmada donma koruması.","solution":"Filtre ve hava akışını kontrol edin; koruma tekrarlarsa servis çağırın.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"A6","description":"Fan motoru arızası","cause":"Fan motoru çalışma hatası.","solution":"Fan motoru ve sürücü kontrolü yetkili servis işidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"A7","description":"Salınım kanadı motoru","cause":"Kanat yönlendirme motoru arızası.","solution":"Kanat mekanizmasını zorlamayın; motor ve bağlantı serviste kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"A9","description":"Güç besleme/AC aşırı akım","cause":"Güç besleme veya AC giriş aşırı akım arızası.","solution":"Elektrik besleme ve koruma elemanları yetkili elektrik/klima teknisyeni tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"AF","description":"Nemlendirici sistemi","cause":"Nemlendirici sistemi arızası.","solution":"Bağlı nemlendirici ekipman ve kontrolü yetkili servis yapmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"AH","description":"Hava temizleyici toz toplayıcı","cause":"Hava temizleme/toz toplama ekipmanında hata.","solution":"Filtre/aksesuar ve kontrol devresi model kılavuzuna göre kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"AJ","description":"Kapasite ayarı","cause":"İç ünite PCB kapasite ayarında hata.","solution":"Kapasite parametreleri yetkili devreye alma personeli tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"C1","description":"İç ünite PCB-alt kart iletişimi","cause":"Ana PCB ile alt PCB arasındaki iletim başarısız.","solution":"Kartlar arası bağlantı ve kablo kontrolü servis tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"C4","description":"Sıvı boru termistörü","cause":"İç eşanjör sıvı borusu sensörü hatası.","solution":"Termistör ve bağlantısı servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"C5","description":"Gaz boru termistörü","cause":"İç eşanjör gaz borusu sensörü hatası.","solution":"Termistör ve bağlantısı servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"C6","description":"Gaz boru termistörü / fan kontrolü","cause":"Kılavuzdaki sensör veya kontrol devresi hata grubu.","solution":"Tam kod açıklaması cihazın servis kılavuzuyla teyit edilmeli; sensör ve kablo ölçümü servis tarafından yapılmalıdır.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"C9","description":"Emiş havası termistörü","cause":"Emiş havası sıcaklık sensörü arızası.","solution":"Sensör ve bağlantı kablosu servis tarafından ölçülmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"CA","description":"Üfleme havası termistörü","cause":"Üfleme havası sıcaklık sensörü arızası.","solution":"Sensör ve bağlantısı yetkili servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"},{"device":"klima","brand":"Daikin","model":"Sky Air FDA125A5VEB","code":"CJ","description":"Kumanda oda sıcaklık sensörü","cause":"Kumanda içindeki oda sıcaklık sensörü arızalı.","solution":"Kumanda sensörü ve kablo bağlantısı servis tarafından kontrol edilmelidir.","sourceUrl":"https://www.daikin.eu/content/dam/document-library/Installer-reference-guide/ac/sky-air/fda-a/FDA125A_Installer.User%20reference%20guide_4PEN495031-1B_English.pdf","sourceTitle":"Daikin Sky Air FDA125A5VEB kurulum/kullanıcı referans kılavuzu","modelNote":"Bu kodlar FDA125A5VEB referans kılavuzundaki örnek model kapsamındadır; diğer Sky Air ürünlerine otomatik genellenmemelidir.","recordType":"Arıza","sourceVerified":true,"createdAt":"2026-12-11T00:00:00.000Z"}];
function tvxFaultData(){
  if(!db.settings||typeof db.settings!=='object')db.settings={};
  if(!db.settings.faultCodes||typeof db.settings.faultCodes!=='object')db.settings.faultCodes={};
  if(!Array.isArray(db.settings.faultCodes.kombi))db.settings.faultCodes.kombi=[];
  if(!Array.isArray(db.settings.faultCodes.klima))db.settings.faultCodes.klima=[];
  const store=db.settings.faultCodes;
  if(Number(store.seedVersion||0)<147){
    const norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
    for(const item of TVX_FAULT_SEED_147){
      const key=item.device==='klima'?'klima':'kombi',list=store[key];
      const exists=list.some(x=>norm(x.brand)===norm(item.brand)&&norm(x.model)===norm(item.model)&&norm(x.code)===norm(item.code));
      if(!exists)list.push({...item,id:'WEB-'+item.brand.replace(/[^A-Za-z0-9]/g,'').toUpperCase()+'-'+item.code+'-'+Math.random().toString(36).slice(2,7)});
    }
    store.seedVersion=147;
    try{localStorage.setItem('tvpro_db',JSON.stringify(db));}catch(e){console.warn('Arıza kataloğu yerel kaydı yapılamadı',e);}
  }
  return store;
}
function tvxFaultKey(device){return device==='Klima'?'klima':'kombi';}
function tvxOpenFaultDevice(device){tvxFaultDevice=device;tvxFaultFilter='';page='Arıza Kodları';render();}
function tvxFaultHomeHtml(){
  const data=tvxFaultData();
  return `<h1>Arıza Kodları</h1><p class="muted">Cihaz türünü seçerek marka, model ve arıza kodlarını ayrı kataloglarda yönetin.</p><div class="tvx-fault-home-grid"><button type="button" class="tvx-fault-device-card kombi" onclick="tvxOpenFaultDevice('Kombi')"><span class="tvx-fault-icon">🔥</span><strong>Kombi</strong><small>${data.kombi.length} kayıtlı arıza kodu · Kombi kataloğunu aç →</small></button><button type="button" class="tvx-fault-device-card klima" onclick="tvxOpenFaultDevice('Klima')"><span class="tvx-fault-icon">❄️</span><strong>Klima</strong><small>${data.klima.length} kayıtlı arıza kodu · Klima kataloğunu aç →</small></button></div>`;
}
function tvxFaultDeviceHtml(device){
  const key=tvxFaultKey(device),all=tvxFaultData()[key],needle=tvxFaultFilter.trim().toLocaleLowerCase('tr-TR');
  const rows=all.map((x,i)=>({x,i})).filter(({x})=>!needle||[x.brand,x.model,x.code,x.description,x.cause,x.solution,x.modelNote].join(' ').toLocaleLowerCase('tr-TR').includes(needle));
  const brands=[...new Set(rows.map(({x})=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
  const groups=brands.map(brand=>{
    const br=rows.filter(({x})=>x.brand===brand),models=[...new Set(br.map(({x})=>x.model||'Model belirtilmemiş'))].sort((a,b)=>a.localeCompare(b,'tr'));
    return `<details class="tvx-fault-brand-group"><summary><span class="tvx-fault-brand-name">${esc(brand)}</span><span class="tvx-fault-count">${models.length} model · ${br.length} kod</span></summary><div class="tvx-fault-model-list">${models.map(model=>{
      const mr=br.filter(({x})=>(x.model||'Model belirtilmemiş')===model);
      const note=mr.map(({x})=>x.modelNote).find(Boolean)||'';
      return `<details class="tvx-fault-model-group"><summary><span>${esc(model)}</span><span class="tvx-fault-count">${mr.length} kod</span></summary>${note?`<p class="tvx-fault-model-note">${esc(note)}</p>`:''}<div class="tvx-fault-code-list">${mr.map(({x,i})=>{
        const summary=x.description||x.title||'Arıza açıklaması';
        const cause=x.cause||x.description||'Bu eski kayda henüz ayrı bir neden alanı eklenmemiş.';
        const solution=x.solution||'Çözüm notu eklenmemiş. Cihazın tam modeline ait üretici servis dokümanından doğrulayın.';
        const url=/^https:\/\//i.test(x.sourceUrl||'')?x.sourceUrl:'';
        return `<details class="tvx-fault-code-detail"><summary><span class="tvx-fault-code-pill">${esc(x.code||'—')}</span><span class="tvx-fault-code-summary">${esc(summary)}</span>${x.recordType==='Bilgi'?'<span class="tvx-fault-info-tag">Bilgi</span>':''}</summary><div class="tvx-fault-code-body"><section><b>Arıza açıklaması / muhtemel neden</b><p>${esc(cause)}</p></section><section><b>Kontrol ve çözüm</b><p>${esc(solution)}</p></section>${x.modelNote?`<section><b>Model kapsamı</b><p>${esc(x.modelNote)}</p></section>`:''}<div class="tvx-fault-source-line">${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Üretici kaynağını aç ↗</a>`:'<span>Kaynak bağlantısı eklenmemiş</span>'}${x.sourceTitle?`<span>${esc(x.sourceTitle)}</span>`:''}</div><div class="actions"><button class="btn light" type="button" onclick="tvxEditFaultCode('${device}',${i})">Düzenle</button><button class="btn danger" type="button" onclick="tvxDeleteFaultCode('${device}',${i})">Sil</button></div></div></details>`;
      }).join('')}</div></details>`;
    }).join('')}</div></details>`;
  }).join('');
  const brandsAll=[...new Set(all.map(x=>x.brand).filter(Boolean))],modelsAll=[...new Set(all.map(x=>x.model).filter(Boolean))];
  return `<div class="tvx-fault-page-head"><button class="btn light" type="button" onclick="tvxOpenFaultDevice('')">← Cihaz seçimine dön</button><span class="badge">${device} arıza kataloğu</span></div><h1>${device} Arıza Kodları</h1><div class="tvx-fault-safety-note"><strong>Teknik bilgi uyarısı</strong><span>Arıza kodları model ve ürün serisine göre değişebilir. Önce cihaz etiketinden tam modeli doğrulayın. Gaz, elektrik, yüksek basınç ve soğutucu akışkan devrelerine müdahale yalnızca yetkin/sertifikalı teknisyen tarafından yapılmalıdır.</span></div><div class="panel tvx-fault-catalog-panel"><h2>Marka ve model kataloğu</h2><p class="muted">Marka bloğunu, ardından model bloğunu açın. Her arıza kodunun açıklaması, kontrol notu ve üretici kaynağı ayrı açılır.</p><div class="search"><input placeholder="Marka, model, kod veya açıklamada ara..." value="${esc(tvxFaultFilter)}" oninput="tvxFaultFilter=this.value;const y=this.selectionStart;render();const n=document.querySelector('.tvx-fault-page .search input');if(n){n.focus();n.setSelectionRange(y,y)}"></div>${groups?`<div class="tvx-fault-tree">${groups}</div>`:'<div class="empty">Bu aramada kayıt bulunamadı.</div>'}<p class="tvx-fault-source-foot">Katalog üretici kılavuzları ve destek sayfalarından derlenen başlangıç kayıtlarını içerir. Model kapsamını cihaz etiketinden ve ilgili servis kılavuzundan teyit edin. Yeni marka/model ve arıza kodlarını aşağıdan ekleyebilirsiniz.</p></div><div class="panel"><h2>Yeni ${device.toLocaleLowerCase('tr-TR')} arıza kodu ekle</h2><form onsubmit="tvxAddFaultCode(event,'${device}')"><div class="tvx-fault-form-grid"><div class="field"><label>Marka</label><input name="brand" list="tvxFaultBrands" placeholder="Örn. Bosch" required><datalist id="tvxFaultBrands">${brandsAll.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div class="field"><label>Model</label><input name="model" list="tvxFaultModels" placeholder="Örn. Condens 2500 W" required><datalist id="tvxFaultModels">${modelsAll.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div class="field"><label>Arıza kodu</label><input name="code" placeholder="Örn. E9 / F.28" required></div></div><div class="field"><label>Arıza açıklaması</label><input name="description" placeholder="Kısa arıza başlığı" required></div><div class="field"><label>Muhtemel neden / açıklama</label><textarea name="cause" rows="3" placeholder="Üretici dokümanında belirtilen neden..."></textarea></div><div class="field"><label>Kontrol ve çözüm</label><textarea name="solution" rows="4" placeholder="Model kılavuzuna uygun kontrol ve çözüm notu..."></textarea></div><div class="field"><label>Üretici kaynak bağlantısı (isteğe bağlı)</label><input name="sourceUrl" type="url" placeholder="https://..."></div><button class="btn gold" type="submit">Arıza kodunu kaydet</button></form></div>`;
}
function tvxAddFaultCode(event,device){
  event.preventDefault();if(typeof tvxRequireAction==='function'&&!tvxRequireAction('Arıza Kodları','create'))return;
  const f=event.currentTarget||event.target,read=n=>String(f.elements.namedItem(n)?.value||'').trim(),brand=read('brand'),model=read('model'),code=read('code').toLocaleUpperCase('tr-TR'),description=read('description'),cause=read('cause'),solution=read('solution'),sourceUrl=read('sourceUrl');
  if(!brand||!model||!code||!description){alert('Marka, model, arıza kodu ve açıklama zorunludur.');return;}
  if(sourceUrl&&!/^https:\/\//i.test(sourceUrl)){alert('Kaynak bağlantısı https:// ile başlamalıdır.');return;}
  const rows=tvxFaultData()[tvxFaultKey(device)],norm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
  const existing=rows.find(x=>norm(x.brand)===norm(brand)&&norm(x.model)===norm(model)&&norm(x.code)===norm(code));
  if(existing){if(!confirm('Bu marka, model ve arıza kodu zaten kayıtlı. Bilgileri güncellemek ister misiniz?'))return;Object.assign(existing,{description,cause,solution,sourceUrl,sourceTitle:sourceUrl?'Kullanıcı tarafından eklenen kaynak':'',updatedAt:syncedNow().toISOString()});}
  else rows.unshift({id:'FAULT-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),brand,model,code,description,cause,solution,sourceUrl,sourceTitle:sourceUrl?'Kullanıcı tarafından eklenen kaynak':'',createdAt:syncedNow().toISOString()});
  tvxFaultFilter='';save();alert('Arıza kodu kaydedildi.');
}
function tvxEditFaultCode(device,index){
  const rows=tvxFaultData()[tvxFaultKey(device)],x=rows[index];if(!x)return;
  const description=prompt('Arıza açıklaması',x.description||'');if(description===null)return;
  const cause=prompt('Muhtemel neden / açıklama',x.cause||'');if(cause===null)return;
  const solution=prompt('Kontrol ve çözüm',x.solution||'');if(solution===null)return;
  const sourceUrl=prompt('Üretici kaynak bağlantısı (https://)',x.sourceUrl||'');if(sourceUrl===null)return;
  if(sourceUrl.trim()&&!/^https:\/\//i.test(sourceUrl.trim())){alert('Kaynak bağlantısı https:// ile başlamalıdır.');return;}
  Object.assign(x,{description:description.trim(),cause:cause.trim(),solution:solution.trim(),sourceUrl:sourceUrl.trim(),updatedAt:syncedNow().toISOString()});save();
}
function tvxDeleteFaultCode(device,index){if(!tvxRequireAction('Arıza Kodları','delete'))return;const rows=tvxFaultData()[tvxFaultKey(device)];if(!rows[index]||!confirm('Bu arıza kodu silinsin mi?'))return;rows.splice(index,1);save();}

// Arıza kodu ekranını render akışına ekle; hızlı işlemlere de erişim kartı koy.
const tvxRenderBefore146=render;
render=function(){
  if(page==='Arıza Kodları'){
    if(tvxCurrentStaffSession&&typeof tvxAllowed==='function'&&!tvxAllowed('Arıza Kodları')){alert('Arıza Kodları bölümünü açma yetkiniz yok. Yöneticiyle görüşün.');page='Özet';}
    else{nav();const app=document.getElementById('app');app.innerHTML=`<div class="tvx-fault-page">${tvxFaultDevice?tvxFaultDeviceHtml(tvxFaultDevice):tvxFaultHomeHtml()}</div>`;return;}
  }
  tvxRenderBefore146();
  if(page==='Özet'){
    const grid=document.querySelector('#app .quick');
    if(grid&&!grid.querySelector('[data-tvx-fault-shortcut]')&&(!tvxCurrentStaffSession||tvxAllowed('Arıza Kodları'))){
      grid.insertAdjacentHTML('beforeend',`<button data-tvx-fault-shortcut="1" onclick="go('Arıza Kodları')"><span class="emoji">🧰</span><span class="qtitle">Arıza Kodları</span></button>`);
    }
  }
};


// TERMOVEX 1.4.10: İlk kurulum güvenli başlatma.
// Başlangıç katalog birleştirmeleri, page/render değişkenleri tanımlanmadan önce
// save() çağırıp TDZ hatasına yol açmamalı. Tüm modüller yüklendikten sonra katalog
// tohumlarını kur ve son render sürümüyle ana sayfayı bir kez çiz.
(function tvxFinalizeFirstBoot(){
  function finish(){
    try {
      if(typeof tvxFaultData==='function') tvxFaultData();
      if(typeof tvxPublishSyncData==='function') tvxPublishSyncData();
      if(typeof render==='function') render();
      document.documentElement.setAttribute('data-tvx-boot-complete','true');
    } catch(err) {
      console.error('TERMOVEX ilk açılış başlatma hatası',err);
      const app=document.getElementById('app');
      if(app) app.innerHTML='<div class="panel" style="margin:18px 0;padding:20px"><h2>TERMOVEX başlatılıyor</h2><p>İlk açılış verileri hazırlanırken bir sorun oluştu.</p><button class="btn gold" type="button" onclick="location.reload()">Yeniden yükle</button></div>';
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',finish,{once:true});
  else setTimeout(finish,0);
})();



/* TERMOVEX 1.4.11: Dönem muhasebesi, devreden bakiyeler ve kompakt alacaklar. */
(function tvxAccounting151(){
  const currentDate=()=>{try{return typeof syncedNow==='function'?syncedNow():new Date()}catch(_){return new Date()}};
  const now=currentDate();
  let saved={};try{saved=JSON.parse(localStorage.getItem('tvx_accounting_period')||'{}')||{}}catch(_){}
  window.tvxAccountingYear=String(saved.year||now.getFullYear());
  window.tvxAccountingMonth=String(saved.month||String(now.getMonth()+1).padStart(2,'0')).padStart(2,'0');
  window.tvxSetAccountingPeriod=function(kind,value){
    if(kind==='year')window.tvxAccountingYear=String(value);
    if(kind==='month')window.tvxAccountingMonth=String(value).padStart(2,'0');
    try{localStorage.setItem('tvx_accounting_period',JSON.stringify({year:window.tvxAccountingYear,month:window.tvxAccountingMonth}))}catch(_){}
    if(typeof render==='function')render();
  };
  const monthNames=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  function period(){
    let y=Number(window.tvxAccountingYear)||now.getFullYear(),m=Math.min(12,Math.max(1,Number(window.tvxAccountingMonth)||now.getMonth()+1));
    let start=`${y}-${String(m).padStart(2,'0')}-01`,next=new Date(y,m,1),end=`${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-01`;
    return {year:y,month:m,start,end,label:`${monthNames[m-1]} ${y}`};
  }
  function sum(rows){return rows.reduce((n,x)=>n+(Number(x.amount)||0),0)}
  function dateOf(x){return String(x?.date||'').slice(0,10)}
  function inPeriod(x,p){let d=dateOf(x);return d>=p.start&&d<p.end}
  function records(){return Array.isArray(db.transactions)?db.transactions:[]}
  function isOwnerExpense(x){return typeof tvxIsOwnerExpense==='function'?tvxIsOwnerExpense(x):x?.type==='Gider'}
  function yearsForSelect(){
    // Geçmiş dönemler ve ileriye dönük planlama için 2000–2040 aralığı.
    let set=new Set();
    for(let y=2000;y<=2040;y++)set.add(y);
    [...records(),...(Array.isArray(db.vatRecords)?db.vatRecords:[])].forEach(x=>{let y=Number(dateOf(x).slice(0,4));if(y>=2000&&y<=2040)set.add(y)});
    return [...set].sort((a,b)=>b-a);
  }
  function card(label,value,color,extra=''){return `<div class="stat ${extra}"><span>${label}</span><b style="color:${color}">${money(value)}</b></div>`}
  function reportRows(rows){
    if(!rows.length)return '<div class="empty">Bu dönemde kayıt bulunmuyor.</div>';
    return `<div class="list tvx-report-list">${rows.map(x=>`<div class="item"><div><strong>${esc(x.title||x.description||x.category||'Muhasebe kaydı')}</strong><div class="sub">${esc(dateOf(x)||'-')} · ${esc(x.category||x.detail||x.type||'')}</div></div><b style="color:${x.type==='Gelir'?'#16834a':'#b33b3b'}">${x.type==='Gelir'?'+':'−'} ${money(x.amount)}</b></div>`).join('')}</div>`;
  }
  function editableMovementSection(label,rows,type){
    const all=records();
    const total=sum(rows);
    const items=rows.map(x=>{
      // Use the original transaction index, not the filtered month-list index.
      // This keeps Edit/Delete attached to the correct stored transaction.
      const index=all.indexOf(x);
      if(index<0)return '';
      const title=x.title||x.name||x.description||x.category||`${label} kaydı`;
      const meta=[dateOf(x)||'Tarih yok',x.category||'',x.paymentMethod?`Ödeme: ${x.paymentMethod}`:''].filter(Boolean).join(' · ');
      const color=type==='Gelir'?'#16834a':'#b33b3b';
      const sign=type==='Gelir'?'+':'−';
      return `<div class="item tvx-period-movement-item"><div class="tvx-period-movement-main"><strong>${esc(title)}</strong><div class="sub">${esc(meta||x.detail||type)}</div></div><div class="tvx-period-movement-actions"><b style="color:${color}">${sign} ${money(x.amount)}</b><div class="actions"><button class="btn light" type="button" onclick="editTransaction(${index})">Düzenle</button><button class="btn danger" type="button" onclick="deleteTransaction(${index})">Sil</button></div></div></div>`;
    }).join('');
    const cssType=type==='Gelir'?'income':'expense';
    return `<details class="tvx-period-movement-group tvx-period-${cssType}"><summary><span><strong>${label} kalemleri</strong><small>${rows.length} kayıt · açmak için dokunun</small></span><b>${money(total)}</b></summary><div class="tvx-period-movement-list">${items||`<div class="empty">Seçilen ayda ${label.toLocaleLowerCase('tr-TR')} kaydı bulunmuyor.</div>`}</div></details>`;
  }
  function reportHtml(p,txRows,vatRows,income,expense,gelen,giden){
    const balance=income-expense;
    const incomeRows=txRows.filter(x=>x.type==='Gelir').sort((a,b)=>dateOf(b).localeCompare(dateOf(a)));
    const expenseRows=txRows.filter(x=>isOwnerExpense(x)).sort((a,b)=>dateOf(b).localeCompare(dateOf(a)));
    return `<details class="panel tvx-accounting-report"><summary><span>📊 Dönem Raporu · ${p.label}</span><span>Raporla　⌄</span></summary><div class="tvx-report-overview"><div><span>Gelir</span><b style="color:#16834a">${money(income)}</b></div><div><span>Gider</span><b style="color:#b33b3b">${money(expense)}</b></div><div><span>Gelir − Gider</span><b>${money(balance)}</b></div></div><h3>${p.label} · Gelir ve gider kalemleri</h3><p class="tvx-period-movement-note">Yalnızca seçili yıl ve aya ait kayıtlar gösterilir. Bir kalemi düzenlediğinizde veya sildiğinizde dönem toplamları yeniden hesaplanır.</p>${editableMovementSection('Gelir',incomeRows,'Gelir')}${editableMovementSection('Gider',expenseRows,'Gider')}</details>`;
  }
  function applyLayout(){
    if(page!=='Muhasebe')return;
    const app=document.getElementById('app');if(!app)return;
    const p=period(),tx=records(),vat=Array.isArray(db.vatRecords)?db.vatRecords:[];
    const txPeriod=tx.filter(x=>inPeriod(x,p));
    const periodIncomeRows=txPeriod.filter(x=>x.type==='Gelir');
    const periodExpenseRows=txPeriod.filter(x=>isOwnerExpense(x));
    const income=sum(periodIncomeRows),expense=sum(periodExpenseRows),totalIncome=income-expense;
    const pendingStaff=(Array.isArray(db.staffAccounts)?db.staffAccounts:[])
      .filter(x=>inPeriod({date:String(x.date||'').slice(0,10)},p))
      .reduce((n,x)=>n+(typeof staffReceivableAmount==='function'?staffReceivableAmount(x):Math.max(0,(Number(x.businessShare)||0)-(Number(x.receivedAmount)||0))),0);
    const pendingOther=(Array.isArray(db.otherReceivables)?db.otherReceivables:[])
      .filter(x=>inPeriod({date:String(x.dueDate||x.date||'').slice(0,10)},p))
      .reduce((n,x)=>n+(typeof otherReceivablePending==='function'?otherReceivablePending(x):Math.max(0,(Number(x.amount)||0)-(Number(x.receivedAmount)||0))),0);
    const pending=pendingStaff+pendingOther;
    const vatPeriod=vat.filter(x=>inPeriod(x,p));
    const gelen=vatPeriod.filter(x=>x.type==='Gelen KDV').reduce((n,x)=>n+(Number(x.vatAmount)||0),0);
    const giden=vatPeriod.filter(x=>x.type==='Giden KDV').reduce((n,x)=>n+(Number(x.vatAmount)||0),0);
    const prior=tx.filter(x=>dateOf(x)&&dateOf(x)<p.start);
    const carryIncome=sum(prior.filter(x=>x.type==='Gelir'));
    const carryExpense=sum(prior.filter(x=>isOwnerExpense(x)));

    // Başlık ve yıl/ay seçimi.
    const h1=[...app.children].find(x=>x.tagName==='H1'&&x.textContent.trim()==='Muhasebe');
    if(h1){
      let head=app.querySelector('.tvx-accounting-heading');
      if(!head){head=document.createElement('div');head.className='tvx-accounting-heading';h1.parentNode.insertBefore(head,h1);head.appendChild(h1)}
      head.querySelector('.tvx-accounting-period-controls')?.remove();
      const years=yearsForSelect();
      const controls=document.createElement('div');controls.className='tvx-accounting-period-controls';
      controls.innerHTML=`<div class="field"><label for="tvxAccountingYear">Yıl</label><select id="tvxAccountingYear" onchange="tvxSetAccountingPeriod('year',this.value)">${years.map(y=>`<option value="${y}" ${y===p.year?'selected':''}>${y}</option>`).join('')}</select></div><div class="field"><label for="tvxAccountingMonth">Ay</label><select id="tvxAccountingMonth" onchange="tvxSetAccountingPeriod('month',this.value)">${monthNames.map((m,i)=>`<option value="${String(i+1).padStart(2,'0')}" ${i+1===p.month?'selected':''}>${m}</option>`).join('')}</select></div>`;
      head.appendChild(controls);
    }
    let carry=app.querySelector('.tvx-accounting-carry');if(carry)carry.remove();
    const stats=app.querySelector('.accounting-stats');
    if(stats){
      carry=document.createElement('div');carry.className='tvx-accounting-carry';
      carry.innerHTML=`<div class="tvx-accounting-carry-card"><span>Önceki dönemden devreden gelir</span><b>${money(carryIncome)}</b></div><div class="tvx-accounting-carry-card"><span>Önceki dönemden devreden gider</span><b>${money(carryExpense)}</b></div>`;
      stats.parentNode.insertBefore(carry,stats);
      stats.classList.add('tvx-accounting-period-stats');
      stats.innerHTML=`<div class="tvx-accounting-card-row primary">${card('Gider',expense,'#b33b3b')}${card('Gelir',income,'#16834a')}${card('Toplam Gelir',totalIncome,totalIncome>=0?'#16834a':'#b33b3b')}</div><div class="tvx-accounting-card-row secondary">${card('Beklenen tahsilat',pending,'#b36b12')}</div>`;
    }

    // Usta ve diğer alacak özetlerini yan yana topla.
    const staffDetails=app.querySelector('.tvx-outer-receivables');
    const otherDetails=app.querySelector('.tvx-other-receivables');
    if(staffDetails&&otherDetails){
      let grid=app.querySelector('.tvx-receivable-grid');
      if(!grid){grid=document.createElement('div');grid.className='tvx-receivable-grid';staffDetails.parentNode.insertBefore(grid,staffDetails)}
      if(staffDetails.parentNode!==grid)grid.appendChild(staffDetails);
      if(otherDetails.parentNode!==grid)grid.appendChild(otherDetails);
    }

    // Kullanıcının istemediği ayrı finans kısayollarını muhasebe ana sayfasından kaldır.
    app.querySelector('.accounting-shortcuts')?.remove();

    // Hızlı muhasebe işlemlerini kapalı bir akordeona dönüştür.
    let quick=app.querySelector('.accounting-quick');
    if(quick&&quick.tagName!=='DETAILS'){
      const d=document.createElement('details');d.className=quick.className+' tvx-quick-accordion';
      d.innerHTML=`<summary><span>⚡ Muhasebe Hızlı İşlemleri</span><small>Gelir / gider kaydı ekle</small></summary><div class="tvx-quick-accounting-body">${quick.innerHTML}</div>`;
      quick.replaceWith(d);quick=d;
    }
    const chips=quick?.querySelector('.inline-actions');
    if(chips){
      chips.classList.add('tvx-quick-category-list');
      const cats=[['🏠','Dükkan Kirası'],['💡','Elektrik'],['🚰','Su'],['🌐','İnternet'],['📱','Telefon'],['🧾','Muhasebe Ücreti'],['🧹','Temizlik'],['🛡️','Sigorta'],['📣','Reklam'],['🏦','Banka Komisyonu'],['🚗','Araç'],['⛽','Yakıt'],['🍽️','Yemek'],['🅿️','Otopark'],['🛣️','HGS / OGS'],['🧰','Malzeme'],['📦','Kargo'],['🔧','Bakım / Onarım'],['📄','Vergi / Harç'],['📌','Diğer']];
      for(const [icon,label] of cats){
        const exists=[...chips.querySelectorAll('button')].some(b=>(b.getAttribute('onclick')||'').includes(`'${label}'`));
        if(exists)continue;
        const btn=document.createElement('button');btn.type='button';btn.className='btn light';btn.textContent=`${icon} ${label}`;btn.setAttribute('onclick',`chooseQuickAccountingCategory(${JSON.stringify(label)},this)`);chips.appendChild(btn);
      }
      const heading=quick.querySelector('h2');if(heading)heading.remove();
      const intro=quick.querySelector('p.muted');if(intro)intro.textContent='Kira, fatura, yakıt, araç ve diğer işletme gelir/giderlerini hızlıca kaydedin.';
    }

    // Seçilen yıl/aya ait filtrelenmiş dönem raporunu sayfanın en altına ekle.
    app.querySelector('.tvx-accounting-report')?.remove();
    const rows=txPeriod.filter(x=>x.type==='Gelir'||isOwnerExpense(x)).sort((a,b)=>dateOf(b).localeCompare(dateOf(a)));
    const report=document.createElement('div');report.innerHTML=reportHtml(p,rows,vatPeriod,income,expense,gelen,giden);
    app.appendChild(report.firstElementChild);
  }
  const prevRender=render;
  render=function(){prevRender();try{applyLayout()}catch(err){console.error('TERMOVEX dönem muhasebesi yerleşimi',err)}};
  // Başlangıç ekranı veya yönlendirme sonradan Muhasebe'ye geldiğinde de aynı düzen uygulanır.
  if(page==='Muhasebe')applyLayout();
})();


/* TERMOVEX 1.4.12: monthly receivables, Settings VAT ledger, clearer fault catalog. */
function tvxReceivableMonthKey(dateValue){
  const m=String(dateValue||'').slice(0,7);
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(m)?m:'tarihsiz';
}
function tvxReceivableMonthLabel(key){
  if(key==='tarihsiz')return 'Tarihi belirtilmemiş';
  const [y,m]=key.split('-').map(Number);
  return new Date(y,m-1,1).toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
}
function tvxGroupRowsByMonth(rows,dateSelector){
  const map=new Map();
  rows.forEach(row=>{
    const key=tvxReceivableMonthKey(dateSelector(row));
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(row);
  });
  return [...map.entries()].sort((a,b)=>{
    if(a[0]==='tarihsiz')return 1;
    if(b[0]==='tarihsiz')return -1;
    return b[0].localeCompare(a[0]);
  });
}

// Usta alacakları aylara göre açılır; her ayın içinde usta ve iş kayıtları ayrı gösterilir.
staffReceivablesHtml=function(){
  const accounts=Array.isArray(db.staffAccounts)?db.staffAccounts:[];
  const rows=accounts.map((x,i)=>({x,i,due:staffReceivableAmount(x)})).filter(r=>r.due>0)
    .sort((a,b)=>(a.x.date||'').localeCompare(b.x.date||'')||(a.x.technician||'').localeCompare(b.x.technician||'','tr-TR'));
  const collected=accounts.map((x,i)=>({x,i,received:Math.min(Number(x.receivedAmount)||0,Number(x.businessShare)||0)}))
    .filter(r=>r.received>0).sort((a,b)=>(b.x.receivedAt||'').localeCompare(a.x.receivedAt||''));
  const total=rows.reduce((n,r)=>n+r.due,0),paid=collected.reduce((n,r)=>n+r.received,0);
  const months=tvxGroupRowsByMonth(rows,r=>r.x.date);
  const monthlyHtml=months.length?months.map(([key,monthRows])=>{
    const monthTotal=monthRows.reduce((n,r)=>n+r.due,0);
    const names=[...new Set(monthRows.map(r=>r.x.technician||'İsimsiz usta'))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
    const people=names.map(name=>{
      const person=monthRows.filter(r=>(r.x.technician||'İsimsiz usta')===name);
      const balance=person.reduce((n,r)=>n+r.due,0);
      const encodedName=encodeURIComponent(name).replace(/'/g,'%27');
      return `<div class="item tvx-pending-person"><div class="tvx-person-top"><div><strong>${esc(name)}</strong><div class="sub">${person.length} iş · ${tvxReceivableMonthLabel(key)}</div></div><b>${money(balance)}</b></div>${person.map(r=>`<div class="tvx-receivable-job"><div><strong>${esc(r.x.description||'Servis işi')}</strong><div class="sub">${esc(r.x.date||'')} · İş: ${money(r.x.total)} · TERMOVEX payı: ${money(r.x.businessShare)} · Bekleyen: ${money(r.due)}</div></div><button class="btn done" type="button" onclick="markStaffPaymentReceived(${r.i})">Ödeme Alındı</button></div>`).join('')}<div class="actions tvx-receivable-actions"><button class="btn light" type="button" onclick="staffReceivablePdf(decodeURIComponent('${encodedName}'),false)">PDF oluştur</button><button class="btn whatsapp" type="button" onclick="staffReceivablePdf(decodeURIComponent('${encodedName}'),true)">Gönder</button></div></div>`;
    }).join('');
    return `<details class="tvx-receivable-month"><summary><span><strong>${esc(tvxReceivableMonthLabel(key))}</strong><small>${monthRows.length} bekleyen iş</small></span><b>${money(monthTotal)}</b></summary><div class="tvx-receivable-month-body">${people}</div></details>`;
  }).join(''):'<div class="empty">Bekleyen usta tahsilatı bulunmuyor.</div>';
  const collectedHtml=collected.length?`<details class="tvx-collected-details"><summary><span>Tahsil edilen ödemeler</span><b>${collected.length} kayıt · ${money(paid)}</b></summary><div class="list">${collected.map(r=>`<div class="item"><div><strong>${esc(r.x.technician||'İsimsiz usta')} · ${esc(r.x.description||'Servis işi')}</strong><div class="sub">Ödeme alındı: ${esc(r.x.receivedAt||'Tarih yok')} · Tahsil edilen: ${money(r.received)}</div></div><div class="actions" style="align-items:center"><span class="badge" style="color:#16834a">Tahsil edildi</span><button class="btn danger" type="button" onclick="undoStaffPaymentReceived(${r.i})">Ödeme Alınmadı</button></div></div>`).join('')}</div></details>`:'';
  return `<details class="tvx-outer-receivables tvx-receivable-box"><summary class="tvx-collapsible-summary tvx-receivable-summary"><span><strong>Ustadan Alacaklar</strong><small>${rows.length} bekleyen iş · aylara göre</small></span><b>${money(total)}</b></summary><div class="panel tvx-receivables-panel"><div class="tvx-panel-heading"><div><h2>Beklenen usta tahsilatları</h2><p class="muted">Açık alacaklar servis tarihine göre aylara ayrılmıştır. Ödeme alınana kadar Gelir'e eklenmez.</p></div><div class="tvx-receivable-total"><span>Toplam bekleyen</span><strong>${money(total)}</strong></div></div><details class="tvx-pending-details"><summary><span>Aylık bekleyen ödemeler</span><b>${months.length} ay · ${rows.length} iş</b></summary><div class="tvx-receivable-month-list">${monthlyHtml}</div></details>${collectedHtml}</div></details>`;
};

// Diğer alacaklar da vade/kayıt tarihine göre aylık açılır gruplar içinde gösterilir.
otherReceivablesHtml=function(){
  const rows=(db.otherReceivables||[]).map((x,i)=>({x,i,pending:otherReceivablePending(x)}));
  const open=rows.filter(r=>r.pending>0).sort((a,b)=>(a.x.dueDate||a.x.date||'9999').localeCompare(b.x.dueDate||b.x.date||'9999'));
  const paid=rows.filter(r=>r.pending===0).sort((a,b)=>(b.x.receivedAt||'').localeCompare(a.x.receivedAt||''));
  const total=open.reduce((n,r)=>n+r.pending,0),months=tvxGroupRowsByMonth(open,r=>r.x.dueDate||r.x.date);
  const grouped=months.length?months.map(([key,monthRows])=>{
    const subtotal=monthRows.reduce((n,r)=>n+r.pending,0);
    return `<details class="tvx-receivable-month"><summary><span><strong>${esc(tvxReceivableMonthLabel(key))}</strong><small>${monthRows.length} alacak</small></span><b>${money(subtotal)}</b></summary><div class="tvx-receivable-month-body"><div class="list">${monthRows.map(r=>`<div class="item"><div><strong>${esc(r.x.debtor)}</strong><div class="sub">${esc(r.x.description)} · Kayıt: ${esc(r.x.date||'-')} · Vade: ${esc(r.x.dueDate||'-')}</div>${r.x.note?`<div class="sub">${esc(r.x.note)}</div>`:''}</div><div class="tvx-other-amount">${money(r.pending)}</div><div class="actions"><button class="btn done" type="button" onclick="markOtherReceivableReceived(${r.i})">Ödeme Alındı</button><button class="btn light" type="button" onclick="editOtherReceivable(${r.i})">Düzenle</button><button class="btn danger" type="button" onclick="deleteOtherReceivable(${r.i})">Sil</button></div></div>`).join('')}</div></div></details>`;
  }).join(''):'<div class="empty">Bekleyen başka alacak bulunmuyor.</div>';
  const paidHtml=`<details class="tvx-other-collected"><summary>Tahsil edilen diğer alacaklar · ${paid.length} kayıt</summary>${paid.length?`<div class="list">${paid.map(r=>`<div class="item"><div><strong>${esc(r.x.debtor)}</strong><div class="sub">${esc(r.x.description)} · Tahsil: ${esc(r.x.receivedAt||'-')}</div></div><b>${money(r.x.amount)}</b></div>`).join('')}</div>`:'<div class="empty">Tahsil edilen diğer alacak kaydı yok.</div>'}</details>`;
  return `<details class="panel tvx-other-receivables tvx-receivable-box"><summary class="tvx-collapsible-summary tvx-receivable-summary"><span><strong>Diğer Alacaklar</strong><small>${open.length} bekleyen kayıt · aylara göre</small></span><b>${money(total)}</b></summary><div class="tvx-other-body"><form class="tvx-other-form" onsubmit="addOtherReceivable(event)"><h3>Yeni diğer alacak ekle</h3><div class="grid"><div class="field"><label>Kişi / Firma</label><input name="debtor" placeholder="Örn. Müşteri / Firma" required></div><div class="field"><label>Açıklama</label><input name="description" placeholder="Alacağın nedeni" required></div></div><div class="grid"><div class="field"><label>Tutar (₺)</label><input name="amount" type="number" min="0.01" step="0.01" placeholder="0" required></div><div class="field"><label>Kayıt tarihi</label><input name="date" type="date" value="${localDateKey(syncedNow())}"></div><div class="field"><label>Vade tarihi</label><input name="dueDate" type="date"></div></div><div class="field"><label>Not</label><textarea name="note" rows="2" placeholder="İsteğe bağlı açıklama"></textarea></div><button class="btn gold" type="submit">Alacak kaydet</button></form><h3>Aylık bekleyen diğer alacaklar</h3><div class="tvx-receivable-month-list">${grouped}</div>${paidHtml}</div></details>`;
};

// Marka, model ve arıza kodları ayrı etiketli açılır bloklardır; yeni kayıt formu da kapalı başlar.
tvxFaultDeviceHtml=function(device){
  const safeDevice=device==='Klima'?'Klima':'Kombi';
  const key=tvxFaultKey(safeDevice),all=tvxFaultData()[key],needle=String(tvxFaultFilter||'').trim().toLocaleLowerCase('tr-TR');
  const rows=all.map((x,i)=>({x,i})).filter(({x})=>!needle||[x.brand,x.model,x.code,x.description,x.cause,x.solution,x.modelNote].join(' ').toLocaleLowerCase('tr-TR').includes(needle));
  const brands=[...new Set(rows.map(({x})=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
  const groups=brands.map(brand=>{
    const br=rows.filter(({x})=>x.brand===brand);
    const models=[...new Set(br.map(({x})=>x.model||'Model belirtilmemiş'))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
    const modelHtml=models.map(model=>{
      const mr=br.filter(({x})=>(x.model||'Model belirtilmemiş')===model);
      const note=mr.map(({x})=>x.modelNote).find(Boolean)||'';
      const codeHtml=mr.map(({x,i})=>{
        const description=x.description||x.title||'Arıza açıklaması';
        const cause=x.cause||x.description||'Bu eski kayda henüz ayrı bir neden alanı eklenmemiş.';
        const solution=x.solution||'Çözüm notu eklenmemiş. Cihazın tam modeline ait üretici servis dokümanından doğrulayın.';
        const url=/^https:\/\//i.test(x.sourceUrl||'')?x.sourceUrl:'';
        return `<details class="tvx-fault-code-detail"><summary><span class="tvx-fault-level-tag">KOD</span><span class="tvx-fault-code-pill">${esc(x.code||'—')}</span><span class="tvx-fault-code-summary">${esc(description)}</span>${x.recordType==='Bilgi'?'<span class="tvx-fault-info-tag">Bilgi</span>':''}</summary><div class="tvx-fault-code-body"><section><b>Arıza açıklaması / muhtemel neden</b><p>${esc(cause)}</p></section><section><b>Kontrol ve çözüm</b><p>${esc(solution)}</p></section>${x.modelNote?`<section><b>Model kapsamı</b><p>${esc(x.modelNote)}</p></section>`:''}<div class="tvx-fault-source-line">${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Üretici kaynağını aç ↗</a>`:'<span>Kaynak bağlantısı eklenmemiş</span>'}${x.sourceTitle?`<span>${esc(x.sourceTitle)}</span>`:''}</div><div class="actions"><button class="btn light" type="button" onclick="tvxEditFaultCode('${safeDevice}',${i})">Düzenle</button><button class="btn danger" type="button" onclick="tvxDeleteFaultCode('${safeDevice}',${i})">Sil</button></div></div></details>`;
      }).join('');
      return `<details class="tvx-fault-model-group"><summary><span class="tvx-fault-level-tag">MODEL</span><span>${esc(model)}</span><span class="tvx-fault-count">${mr.length} kod</span></summary>${note?`<p class="tvx-fault-model-note">${esc(note)}</p>`:''}<div class="tvx-fault-code-list">${codeHtml}</div></details>`;
    }).join('');
    return `<details class="tvx-fault-brand-group"><summary><span class="tvx-fault-level-tag">MARKA</span><span class="tvx-fault-brand-name">${esc(brand)}</span><span class="tvx-fault-count">${models.length} model · ${br.length} kod</span></summary><div class="tvx-fault-model-list">${modelHtml}</div></details>`;
  }).join('');
  const brandsAll=[...new Set(all.map(x=>x.brand).filter(Boolean))],modelsAll=[...new Set(all.map(x=>x.model).filter(Boolean))];
  return `<div class="tvx-fault-page-head"><button class="btn light" type="button" onclick="tvxOpenFaultDevice('')">← Cihaz seçimine dön</button><span class="badge">${safeDevice} arıza kataloğu</span></div><h1>${safeDevice} Arıza Kodları</h1><div class="tvx-fault-safety-note"><strong>Teknik bilgi uyarısı</strong><span>Arıza kodları model ve ürün serisine göre değişebilir. Önce cihaz etiketinden tam modeli doğrulayın. Gaz, elektrik, yüksek basınç ve soğutucu akışkan devrelerine müdahale yalnızca yetkin/sertifikalı teknisyen tarafından yapılmalıdır.</span></div><div class="panel tvx-fault-catalog-panel"><h2>Marka, model ve kod katalogları</h2><p class="muted">MARKA bloğunu açın; içinden MODEL seçin; model altında her KOD ayrı açılır. Böylece aradığınız arızaya adım adım ulaşabilirsiniz.</p><div class="search"><input placeholder="Marka, model, kod veya açıklamada ara..." value="${esc(tvxFaultFilter)}" oninput="tvxFaultFilter=this.value;const y=this.selectionStart;render();const n=document.querySelector('.tvx-fault-page .search input');if(n){n.focus();n.setSelectionRange(y,y)}"></div>${groups?`<div class="tvx-fault-tree">${groups}</div>`:'<div class="empty">Bu aramada kayıt bulunamadı.</div>'}<p class="tvx-fault-source-foot">Katalog üretici kılavuzları ve destek sayfalarından derlenen başlangıç kayıtlarını içerir. Model kapsamını cihaz etiketinden ve ilgili servis kılavuzundan teyit edin.</p></div><details class="tvx-fault-add-details"><summary><span>＋ Yeni ${safeDevice.toLocaleLowerCase('tr-TR')} arıza kodu ekle</span><small>Formu açmak için dokunun</small></summary><div class="tvx-fault-add-content"><div class="panel"><form onsubmit="tvxAddFaultCode(event,'${safeDevice}')"><div class="tvx-fault-form-grid"><div class="field"><label>Marka</label><input name="brand" list="tvxFaultBrands" placeholder="Örn. Bosch" required><datalist id="tvxFaultBrands">${brandsAll.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div class="field"><label>Model</label><input name="model" list="tvxFaultModels" placeholder="Örn. Condens 2500 W" required><datalist id="tvxFaultModels">${modelsAll.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div class="field"><label>Arıza kodu</label><input name="code" placeholder="Örn. E9 / F.28" required></div></div><div class="field"><label>Arıza açıklaması</label><input name="description" placeholder="Kısa arıza başlığı" required></div><div class="field"><label>Muhtemel neden / açıklama</label><textarea name="cause" rows="3" placeholder="Üretici dokümanında belirtilen neden..."></textarea></div><div class="field"><label>Kontrol ve çözüm</label><textarea name="solution" rows="4" placeholder="Model kılavuzuna uygun kontrol ve çözüm notu..."></textarea></div><div class="field"><label>Üretici kaynak bağlantısı (isteğe bağlı)</label><input name="sourceUrl" type="url" placeholder="https://..."></div><button class="btn gold" type="submit">Arıza kodunu kaydet</button></form></div></div></details>`;
};

// KDV formu ve kayıt geçmişi Ayarlar bölümündeki katlanır panele taşınır.
tvxRenderVatPanel=function(){
  if(page!=='Yedekleme')return;
  const app=document.getElementById('app');if(!app)return;
  app.querySelector('.tvx-vat-settings-accordion')?.remove();
  const block=document.createElement('details');block.className='settings-accordion tvx-vat-settings-accordion';
  block.innerHTML=`<summary>KDV Takibi · Gelen / Giden KDV</summary>${tvxVatPanelHtml()}`;
  const backup=[...app.querySelectorAll('.settings-accordion')].find(d=>/Veri yedeği/i.test(d.querySelector(':scope > summary')?.textContent||''));
  if(backup&&backup.parentNode)backup.parentNode.insertBefore(block,backup);else app.appendChild(block);
};

// En son render katmanında Settings KDV panelini yerleştir; Muhasebe ekranında gösterme.
const tvxRenderBefore1412=render;
render=function(){
  tvxRenderBefore1412();
  if(page==='Yedekleme'){try{tvxRenderVatPanel()}catch(err){console.error('TERMOVEX KDV Ayarlar paneli',err)}}
};



/* TERMOVEX 1.4.13: horizontal brand/model/code selectors for fault catalog. */
let tvxFaultSelectedBrand='';
let tvxFaultSelectedModel='';
let tvxFaultSelectedCodeIndex=-1;
function tvxFaultResetSelection(){
  tvxFaultSelectedBrand='';
  tvxFaultSelectedModel='';
  tvxFaultSelectedCodeIndex=-1;
}
function tvxOpenFaultDevice(device){
  tvxFaultDevice=device||'';
  tvxFaultFilter='';
  tvxFaultResetSelection();
  page='Arıza Kodları';
  render();
}
function tvxFaultSearchChanged(value){
  tvxFaultFilter=String(value||'');
  tvxFaultResetSelection();
  render();
  const input=document.querySelector('.tvx-fault-page .tvx-fault-search-input');
  if(input){input.focus();const p=input.value.length;input.setSelectionRange(p,p)}
}
function tvxSelectFaultBrand(value){
  tvxFaultSelectedBrand=String(value||'');
  tvxFaultSelectedModel='';
  tvxFaultSelectedCodeIndex=-1;
  render();
}
function tvxSelectFaultModel(value){
  tvxFaultSelectedModel=String(value||'');
  tvxFaultSelectedCodeIndex=-1;
  render();
}
function tvxSelectFaultCode(index){
  tvxFaultSelectedCodeIndex=Number(index);
  render();
}
(function tvxInstallHorizontalFaultSelectorStyles(){
  const style=document.createElement('style');
  style.id='tvx-fault-horizontal-selector-styles';
  style.textContent=`
    .tvx-fault-horizontal-selectors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;align-items:start;margin:15px 0 12px}
    .tvx-fault-choice-block{min-width:0;border:1px solid #d5e0e9;border-radius:12px;background:#fff;overflow:hidden;box-shadow:0 2px 7px #17354b0a}
    .tvx-fault-choice-block>summary{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;min-height:88px;padding:10px 27px 10px 11px;cursor:pointer;list-style:none;background:linear-gradient(145deg,#f3f7fa,#fff);color:#183b55}
    .tvx-fault-choice-block>summary::-webkit-details-marker{display:none}
    .tvx-fault-choice-block>summary:after{content:'⌄';position:absolute;right:9px;top:50%;transform:translateY(-50%);font-size:18px;font-weight:900;color:#c16b1d}
    .tvx-fault-choice-block[open]>summary:after{content:'⌃'}
    .tvx-fault-choice-block[data-step="brand"]>summary{border-top:4px solid #1f6c9d}
    .tvx-fault-choice-block[data-step="model"]>summary{border-top:4px solid #b77b29}
    .tvx-fault-choice-block[data-step="code"]>summary{border-top:4px solid #3c8061}
    .tvx-fault-choice-kicker{font-size:9px;font-weight:900;letter-spacing:.7px;color:#748492}
    .tvx-fault-choice-value{display:block;max-width:100%;font-size:13px;line-height:1.25;font-weight:900;overflow-wrap:anywhere;color:#173a55}
    .tvx-fault-choice-meta{font-size:10px;font-weight:650;color:#74828d;line-height:1.2}
    .tvx-fault-choice-options{display:flex;flex-direction:column;gap:5px;max-height:260px;overflow:auto;padding:7px;background:#f8fafc;border-top:1px solid #e7edf2}
    .tvx-fault-choice-option{display:flex;align-items:flex-start;justify-content:space-between;gap:5px;width:100%;min-width:0;padding:8px 7px;border:1px solid #dfe7ee;border-radius:8px;background:#fff;color:#183b55;text-align:left;font-size:11px;line-height:1.25;font-weight:750;white-space:normal;overflow-wrap:anywhere}
    .tvx-fault-choice-option:active,.tvx-fault-choice-option.is-selected{border-color:#2a719d;background:#e9f3fa;color:#123a57}
    .tvx-fault-choice-option small{flex:0 0 auto;color:#74828d;font-size:9px;font-weight:700}
    .tvx-fault-choice-empty{padding:10px 7px;color:#778691;font-size:10px;line-height:1.4}
    .tvx-fault-selected-detail{margin-top:12px;border:1px solid #cad8e3;border-radius:13px;background:#fbfcfd;overflow:hidden}
    .tvx-fault-selected-detail-head{display:flex;align-items:center;gap:9px;padding:11px 13px;background:#edf4f8;border-bottom:1px solid #dce6ed}
    .tvx-fault-selected-detail-head strong{color:#173a55;font-size:14px}
    .tvx-fault-selected-detail-body{padding:12px 14px}
    .tvx-fault-selected-detail-body section{margin:0 0 10px}
    .tvx-fault-selected-detail-body section b{display:block;margin-bottom:4px;color:#274a63;font-size:12px}
    .tvx-fault-selected-detail-body section p{margin:0;color:#475966;font-size:13px;line-height:1.55;white-space:pre-line}
    .tvx-fault-selected-detail-body .actions{margin-top:11px}
    @media(max-width:600px){
      .tvx-fault-horizontal-selectors{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
      .tvx-fault-choice-block>summary{min-height:82px;padding:8px 19px 8px 7px;gap:4px}
      .tvx-fault-choice-block>summary:after{right:5px;font-size:15px}
      .tvx-fault-choice-kicker{font-size:8px;letter-spacing:.35px}
      .tvx-fault-choice-value{font-size:11px}
      .tvx-fault-choice-meta{font-size:9px}
      .tvx-fault-choice-options{padding:5px;gap:4px;max-height:230px}
      .tvx-fault-choice-option{padding:6px 5px;font-size:10px}
      .tvx-fault-choice-option small{font-size:8px}
    }
  `;
  document.head.appendChild(style);
})();

tvxFaultDeviceHtml=function(device){
  const safeDevice=device==='Klima'?'Klima':'Kombi';
  const all=tvxFaultData()[tvxFaultKey(safeDevice)];
  const needle=String(tvxFaultFilter||'').trim().toLocaleLowerCase('tr-TR');
  const rows=all.map((x,i)=>({x,i})).filter(({x})=>!needle||[x.brand,x.model,x.code,x.description,x.cause,x.solution,x.modelNote].join(' ').toLocaleLowerCase('tr-TR').includes(needle));
  const brandNames=[...new Set(rows.map(({x})=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
  if(tvxFaultSelectedBrand&&!brandNames.includes(tvxFaultSelectedBrand))tvxFaultResetSelection();
  const brandRows=tvxFaultSelectedBrand?rows.filter(({x})=>x.brand===tvxFaultSelectedBrand):[];
  const modelNames=[...new Set(brandRows.map(({x})=>x.model||'Model belirtilmemiş'))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
  if(tvxFaultSelectedModel&&!modelNames.includes(tvxFaultSelectedModel)){tvxFaultSelectedModel='';tvxFaultSelectedCodeIndex=-1;}
  const modelRows=tvxFaultSelectedModel?brandRows.filter(({x})=>(x.model||'Model belirtilmemiş')===tvxFaultSelectedModel):[];
  const codeRows=modelRows;
  const selected=codeRows.find(({i})=>i===tvxFaultSelectedCodeIndex)||null;
  if(!selected&&tvxFaultSelectedCodeIndex!==-1)tvxFaultSelectedCodeIndex=-1;
  const encode=v=>encodeURIComponent(String(v||''));
  const brandOptions=brandNames.map(name=>{
    const count=rows.filter(({x})=>x.brand===name).length;
    return `<button type="button" class="tvx-fault-choice-option${tvxFaultSelectedBrand===name?' is-selected':''}" onclick="tvxSelectFaultBrand(decodeURIComponent('${encode(name)}'))"><span>${esc(name)}</span><small>${count} kod</small></button>`;
  }).join('');
  const modelOptions=modelNames.map(name=>{
    const count=brandRows.filter(({x})=>(x.model||'Model belirtilmemiş')===name).length;
    return `<button type="button" class="tvx-fault-choice-option${tvxFaultSelectedModel===name?' is-selected':''}" onclick="tvxSelectFaultModel(decodeURIComponent('${encode(name)}'))"><span>${esc(name)}</span><small>${count} kod</small></button>`;
  }).join('');
  const codeOptions=codeRows.map(({x,i})=>`<button type="button" class="tvx-fault-choice-option${tvxFaultSelectedCodeIndex===i?' is-selected':''}" onclick="tvxSelectFaultCode(${i})"><span><b>${esc(x.code||'—')}</b> · ${esc(x.description||x.title||'Arıza açıklaması')}</span>${x.recordType==='Bilgi'?'<small>Bilgi</small>':''}</button>`).join('');
  let detail='';
  if(selected){
    const x=selected.x,url=/^https:\/\//i.test(x.sourceUrl||'')?x.sourceUrl:'';
    const cause=x.cause||x.description||'Bu kayıtta ayrı bir neden bilgisi bulunmuyor.';
    const solution=x.solution||'Çözüm notu eklenmemiş. Cihazın tam modeline ait üretici servis dokümanından doğrulayın.';
    detail=`<section class="tvx-fault-selected-detail"><div class="tvx-fault-selected-detail-head"><span class="tvx-fault-code-pill">${esc(x.code||'—')}</span><strong>${esc(x.description||x.title||'Arıza açıklaması')}</strong></div><div class="tvx-fault-selected-detail-body"><section><b>Arıza açıklaması / muhtemel neden</b><p>${esc(cause)}</p></section><section><b>Kontrol ve çözüm</b><p>${esc(solution)}</p></section>${x.modelNote?`<section><b>Model kapsamı</b><p>${esc(x.modelNote)}</p></section>`:''}<div class="tvx-fault-source-line">${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Üretici kaynağını aç ↗</a>`:'<span>Kaynak bağlantısı eklenmemiş</span>'}${x.sourceTitle?`<span>${esc(x.sourceTitle)}</span>`:''}</div><div class="actions"><button class="btn light" type="button" onclick="tvxEditFaultCode('${safeDevice}',${selected.i})">Düzenle</button><button class="btn danger" type="button" onclick="tvxDeleteFaultCode('${safeDevice}',${selected.i})">Sil</button></div></div></section>`;
  }
  const brandsAll=[...new Set(all.map(x=>x.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
  const modelsAll=[...new Set(all.filter(x=>!tvxFaultSelectedBrand||x.brand===tvxFaultSelectedBrand).map(x=>x.model).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr-TR'));
  const brandOpen=!tvxFaultSelectedBrand?'open':'';
  const modelOpen=tvxFaultSelectedBrand&&!tvxFaultSelectedModel?'open':'';
  const codeOpen=tvxFaultSelectedModel&&!selected?'open':'';
  return `<div class="tvx-fault-page-head"><button class="btn light" type="button" onclick="tvxOpenFaultDevice('')">← Cihaz seçimine dön</button><span class="badge">${safeDevice} arıza kataloğu</span></div><h1>${safeDevice} Arıza Kodları</h1><div class="tvx-fault-safety-note"><strong>Teknik bilgi uyarısı</strong><span>Arıza kodları model ve ürün serisine göre değişebilir. Önce cihaz etiketinden tam modeli doğrulayın. Gaz, elektrik, yüksek basınç ve soğutucu akışkan devrelerine müdahale yalnızca yetkin/sertifikalı teknisyen tarafından yapılmalıdır.</span></div><div class="panel tvx-fault-catalog-panel"><h2>Marka · Model · Kod</h2><p class="muted">Üç seçim bloğu yan yana gösterilir. Önce marka, ardından model ve son olarak arıza kodunu seçin. Kodun açıklaması ve çözüm bilgisi altta açılır.</p><div class="search"><input class="tvx-fault-search-input" placeholder="Marka, model, kod veya açıklamada ara..." value="${esc(tvxFaultFilter)}" oninput="tvxFaultSearchChanged(this.value)"></div><div class="tvx-fault-horizontal-selectors"><details class="tvx-fault-choice-block" data-step="brand" ${brandOpen}><summary><span class="tvx-fault-choice-kicker">01 · MARKA</span><strong class="tvx-fault-choice-value">${esc(tvxFaultSelectedBrand||'Marka seçin')}</strong><small class="tvx-fault-choice-meta">${brandNames.length} marka</small></summary><div class="tvx-fault-choice-options">${brandOptions||'<div class="tvx-fault-choice-empty">Arama sonucu marka bulunamadı.</div>'}</div></details><details class="tvx-fault-choice-block" data-step="model" ${modelOpen}><summary><span class="tvx-fault-choice-kicker">02 · MODEL</span><strong class="tvx-fault-choice-value">${esc(tvxFaultSelectedModel||'Model seçin')}</strong><small class="tvx-fault-choice-meta">${modelNames.length} model</small></summary><div class="tvx-fault-choice-options">${tvxFaultSelectedBrand?(modelOptions||'<div class="tvx-fault-choice-empty">Bu markaya ait model bulunamadı.</div>'):'<div class="tvx-fault-choice-empty">Önce marka seçin.</div>'}</div></details><details class="tvx-fault-choice-block" data-step="code" ${codeOpen}><summary><span class="tvx-fault-choice-kicker">03 · KOD</span><strong class="tvx-fault-choice-value">${selected?esc(selected.x.code||'Kod seçildi'):'Kod seçin'}</strong><small class="tvx-fault-choice-meta">${codeRows.length} kayıt</small></summary><div class="tvx-fault-choice-options">${tvxFaultSelectedModel?(codeOptions||'<div class="tvx-fault-choice-empty">Bu model için kod bulunamadı.</div>'):'<div class="tvx-fault-choice-empty">Önce model seçin.</div>'}</div></details></div>${detail||'<div class="empty">Arıza açıklamasını görmek için marka, model ve kod seçin.</div>'}<p class="tvx-fault-source-foot">Katalog üretici kılavuzları ve destek sayfalarından derlenen başlangıç kayıtlarını içerir. Model kapsamını cihaz etiketinden ve ilgili servis kılavuzundan teyit edin.</p></div><details class="tvx-fault-add-details"><summary><span>＋ Yeni ${safeDevice.toLocaleLowerCase('tr-TR')} arıza kodu ekle</span><small>Formu açmak için dokunun</small></summary><div class="tvx-fault-add-content"><div class="panel"><form onsubmit="tvxAddFaultCode(event,'${safeDevice}')"><div class="tvx-fault-form-grid"><div class="field"><label>Marka</label><input name="brand" list="tvxFaultBrands" placeholder="Örn. Bosch" required><datalist id="tvxFaultBrands">${brandsAll.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div class="field"><label>Model</label><input name="model" list="tvxFaultModels" placeholder="Örn. Condens 2500 W" required><datalist id="tvxFaultModels">${modelsAll.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div><div class="field"><label>Arıza kodu</label><input name="code" placeholder="Örn. E9 / F.28" required></div></div><div class="field"><label>Arıza açıklaması</label><input name="description" placeholder="Kısa arıza başlığı" required></div><div class="field"><label>Muhtemel neden / açıklama</label><textarea name="cause" rows="3" placeholder="Üretici dokümanında belirtilen neden..."></textarea></div><div class="field"><label>Kontrol ve çözüm</label><textarea name="solution" rows="4" placeholder="Model kılavuzuna uygun kontrol ve çözüm notu..."></textarea></div><div class="field"><label>Üretici kaynak bağlantısı (isteğe bağlı)</label><input name="sourceUrl" type="url" placeholder="https://..."></div><button class="btn gold" type="submit">Arıza kodunu kaydet</button></form></div></div></details>`;
};



/* TERMOVEX 1.4.14: compact receivable row and annual monthly income/expense pie report. */
(function tvxAccountingLayout1414(){
  const monthNames=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const moneySafe=(v)=>typeof money==='function'?money(v):`${(Number(v)||0).toLocaleString('tr-TR')} TL`;
  const toDate=x=>String(x&&x.date||'').slice(0,10);
  const isBusinessExpense=x=>{
    if(!x||x.type!=='Gider')return false;
    try{return typeof tvxIsOwnerExpense==='function'?!!tvxIsOwnerExpense(x):true}catch(_){return true}
  };
  function monthlyStats(year){
    const result=monthNames.map((name,index)=>({name,month:index+1,income:0,expense:0}));
    const tx=Array.isArray(db.transactions)?db.transactions:[];
    tx.forEach(x=>{
      const d=toDate(x);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||Number(d.slice(0,4))!==Number(year))return;
      const m=Number(d.slice(5,7));if(m<1||m>12)return;
      if(x.type==='Gelir')result[m-1].income+=(Number(x.amount)||0);
      else if(isBusinessExpense(x))result[m-1].expense+=(Number(x.amount)||0);
    });
    return result;
  }
  window.tvxAccountingMonthlyStats=monthlyStats;
  function totalOpenReceivables(){
    const staff=(Array.isArray(db.staffAccounts)?db.staffAccounts:[]).reduce((n,x)=>n+(typeof staffReceivableAmount==='function'?staffReceivableAmount(x):Math.max(0,(Number(x.businessShare)||0)-(Number(x.receivedAmount)||0))),0);
    const other=(Array.isArray(db.otherReceivables)?db.otherReceivables:[]).reduce((n,x)=>n+(typeof otherReceivablePending==='function'?otherReceivablePending(x):Math.max(0,(Number(x.amount)||0)-(Number(x.receivedAmount)||0))),0);
    return {staff,other,total:staff+other};
  }
  function reportMarkup(year,stats,selectedMonth){
    const income=stats.reduce((n,x)=>n+x.income,0),expense=stats.reduce((n,x)=>n+x.expense,0);
    const current=stats[Math.min(11,Math.max(0,Number(selectedMonth)-1))]||stats[0];
    const cards=stats.map(x=>{
      const all=x.income+x.expense;
      const deg=all>0?Math.max(0,Math.min(360,(x.income/all)*360)):0;
      const bg=all>0?`conic-gradient(#16834a 0deg ${deg.toFixed(2)}deg,#bd3d3d ${deg.toFixed(2)}deg 360deg)`:'conic-gradient(#d8e0e6 0deg 360deg)';
      const cls=x.month===Number(selectedMonth)?' tvx-month-pie-card is-selected':' tvx-month-pie-card';
      return `<div class="${cls}"><strong class="tvx-month-pie-title">${x.name}</strong><div class="tvx-month-pie" style="background:${bg}"><span>${all>0?Math.round(x.income/all*100)+'%':'—'}</span></div><div class="tvx-month-pie-values"><span><i class="income-dot"></i>Gelir <b>${moneySafe(x.income)}</b></span><span><i class="expense-dot"></i>Gider <b>${moneySafe(x.expense)}</b></span></div></div>`;
    }).join('');
    return `<summary><span>📊 ${year} Aylık Gelir / Gider Raporu</span><span>Raporla　⌄</span></summary><div class="tvx-monthly-pie-report"><div class="tvx-report-overview"><div><span>${current.name} Gelir</span><b style="color:#16834a">${moneySafe(current.income)}</b></div><div><span>${current.name} Gider</span><b style="color:#b33b3b">${moneySafe(current.expense)}</b></div><div><span>${year} Toplam Gelir − Gider</span><b>${moneySafe(income-expense)}</b></div></div><div class="tvx-pie-legend"><span><i class="income-dot"></i> Gelir</span><span><i class="expense-dot"></i> Gider</span></div><div class="tvx-year-month-pies">${cards}</div><p class="tvx-report-note">Grafikler seçilen yılın her ayındaki gelir ve işletme gideri dağılımını gösterir. Eski muhasebe kayıtları korunur; yalnızca hareket listeleri bu ekrandan kaldırılmıştır.</p></div>`;
  }
  function apply(){
    if(page!=='Muhasebe')return;
    const app=document.getElementById('app');if(!app)return;
    const stats=app.querySelector('.accounting-stats');
    if(!stats)return;
    const year=Number(window.tvxAccountingYear)||new Date().getFullYear();
    const month=Number(window.tvxAccountingMonth)||new Date().getMonth()+1;
    const open=totalOpenReceivables();

    // Gider, Gelir ve Toplam Gelir üst satırını koru; yazı başlıklarını büyüt.
    const primary=stats.querySelector('.tvx-accounting-card-row.primary');
    if(primary){
      stats.innerHTML='';stats.classList.add('tvx-accounting-period-stats');
      primary.classList.add('primary');stats.appendChild(primary);
    }

    // Beklenen Tahsilat, Ustadan Alacaklar ve Diğer Alacaklar aynı üçlü satırda.
    let staffDetails=app.querySelector('.tvx-outer-receivables');
    let otherDetails=app.querySelector('.tvx-other-receivables');
    let grid=app.querySelector('.tvx-receivable-grid');
    if(!grid){grid=document.createElement('div');grid.className='tvx-receivable-grid';}
    const expected=document.createElement('details');expected.className='tvx-expected-receivable tvx-receivable-box';
    expected.innerHTML=`<summary class="tvx-collapsible-summary tvx-receivable-summary"><span><strong>Beklenen Tahsilat</strong><small>Tüm açık alacaklar</small></span><b>${moneySafe(open.total)}</b></summary><div class="tvx-expected-content"><div><span>Ustadan alacaklar</span><b>${moneySafe(open.staff)}</b></div><div><span>Diğer alacaklar</span><b>${moneySafe(open.other)}</b></div><p>Bu tutar, ustalardan ve diğer kişilerden henüz tahsil edilmemiş toplam alacağı gösterir.</p></div>`;
    if(staffDetails)staffDetails.remove();
    if(otherDetails)otherDetails.remove();
    grid.innerHTML='';
    grid.appendChild(expected);
    if(staffDetails)grid.appendChild(staffDetails);
    if(otherDetails)grid.appendChild(otherDetails);
    stats.insertAdjacentElement('afterend',grid);

    // Muhasebe hareketlerinin ayrı gelir/gider ve tüm hareket listelerini arayüzden kaldır.
    app.querySelectorAll('.accounting-accordion,.accounting-movement-list,.tvx-report-list').forEach(el=>el.remove());

    // Dönem raporunu, seçilen yılın 12 aylık pasta grafiklerinden oluştur.
    const report=app.querySelector('.tvx-accounting-report');
    const statsByMonth=monthlyStats(year);
    if(report){report.innerHTML=reportMarkup(year,statsByMonth,month)}
    else {const d=document.createElement('details');d.className='panel tvx-accounting-report';d.innerHTML=reportMarkup(year,statsByMonth,month);app.appendChild(d)}
  }
  const before=render;
  render=function(){before();try{apply()}catch(err){console.error('TERMOVEX 1.4.14 muhasebe yerleşimi',err)}};
  if(page==='Muhasebe'){try{apply()}catch(err){console.error('TERMOVEX 1.4.14 muhasebe ilk çizim',err)}}
})();

(function tvxAccounting1414Styles(){
  const style=document.createElement('style');style.id='tvx-accounting-layout-1414';
  style.textContent=`
    #app .tvx-accounting-card-row.primary .stat{padding:14px 12px!important}
    #app .tvx-accounting-card-row.primary .stat>span{font-size:15px!important;font-weight:900!important;line-height:1.25}
    #app .tvx-accounting-card-row.primary .stat>b{font-size:clamp(17px,2.3vw,23px)!important}
    #app .tvx-receivable-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:9px!important;align-items:start;margin:0 0 12px!important}
    #app .tvx-receivable-grid>details{min-width:0!important;margin:0!important;border:1px solid #d7e1e9!important;border-radius:12px!important;background:#fff!important;overflow:hidden}
    #app .tvx-receivable-grid .tvx-receivable-summary{min-height:68px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;padding:11px!important;list-style:none;cursor:pointer;background:linear-gradient(145deg,#f2f6f9,#fff)}
    #app .tvx-receivable-grid .tvx-receivable-summary::-webkit-details-marker{display:none}
    #app .tvx-receivable-grid .tvx-receivable-summary strong{font-size:13px!important;font-weight:900;line-height:1.2;color:#1d3b51}
    #app .tvx-receivable-grid .tvx-receivable-summary small{font-size:10px!important;color:#687985;line-height:1.2}
    #app .tvx-receivable-grid .tvx-receivable-summary>b{font-size:15px!important;font-weight:900;color:#183e59;white-space:normal!important;overflow-wrap:anywhere}
    #app .tvx-expected-content{padding:10px 12px;border-top:1px solid #e3eaf0;background:#fbfcfd}
    #app .tvx-expected-content>div{display:flex;justify-content:space-between;gap:8px;padding:5px 0;color:#526574;font-size:11px}
    #app .tvx-expected-content>div b{color:#173b55;white-space:nowrap}
    #app .tvx-expected-content p{margin:6px 0 0;color:#6c7b86;font-size:10px;line-height:1.4}
    #app .tvx-accounting-report{margin-top:12px}
    #app .tvx-accounting-report>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;list-style:none;font-weight:900;color:#20384d}
    #app .tvx-accounting-report>summary::-webkit-details-marker{display:none}
    #app .tvx-accounting-report[open]>summary{margin-bottom:12px}
    #app .tvx-monthly-pie-report{padding-top:4px}
    #app .tvx-pie-legend{display:flex;gap:16px;align-items:center;justify-content:center;margin:8px 0 12px;font-size:11px;color:#52616c;font-weight:750}
    #app .income-dot,#app .expense-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:middle}
    #app .income-dot{background:#16834a}#app .expense-dot{background:#bd3d3d}
    #app .tvx-year-month-pies{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
    #app .tvx-month-pie-card{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;padding:11px 8px;border:1px solid #dce5eb;border-radius:12px;background:#fff}
    #app .tvx-month-pie-card.is-selected{border:2px solid #d58a32;background:#fffaf3;padding:10px 7px}
    #app .tvx-month-pie-title{font-size:12px;color:#253e52;font-weight:900}
    #app .tvx-month-pie{position:relative;width:74px;height:74px;flex:0 0 auto;border-radius:50%;display:grid;place-items:center}
    #app .tvx-month-pie:before{content:'';position:absolute;inset:13px;border-radius:50%;background:#fff}
    #app .tvx-month-pie>span{position:relative;z-index:1;font-size:12px;font-weight:900;color:#24445a}
    #app .tvx-month-pie-values{display:flex;flex-direction:column;gap:4px;width:100%;font-size:10px;color:#64727e}
    #app .tvx-month-pie-values span{display:flex;align-items:center;justify-content:space-between;gap:4px;white-space:nowrap}
    #app .tvx-month-pie-values b{color:#233e52;font-size:10px;overflow:hidden;text-overflow:ellipsis}
    #app .tvx-report-note{margin:12px 0 0;font-size:10px;color:#71808a;line-height:1.45}
    @media(max-width:760px){
      #app .tvx-accounting-card-row.primary .stat>span{font-size:13px!important}
      #app .tvx-receivable-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}
      #app .tvx-receivable-grid .tvx-receivable-summary{padding:8px!important;min-height:67px}
      #app .tvx-receivable-grid .tvx-receivable-summary strong{font-size:11px!important}
      #app .tvx-receivable-grid .tvx-receivable-summary>b{font-size:12px!important}
      #app .tvx-year-month-pies{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
      #app .tvx-month-pie{width:66px;height:66px}
    }
    @media(max-width:420px){
      #app .tvx-accounting-card-row.primary{grid-template-columns:repeat(3,minmax(0,1fr))}
      #app .tvx-accounting-card-row.primary .stat{padding:8px 5px!important}
      #app .tvx-accounting-card-row.primary .stat>span{font-size:11px!important}
      #app .tvx-accounting-card-row.primary .stat>b{font-size:13px!important}
      #app .tvx-receivable-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important}
      #app .tvx-receivable-grid .tvx-receivable-summary{padding:7px 5px!important}
      #app .tvx-receivable-grid .tvx-receivable-summary strong{font-size:10px!important}
      #app .tvx-receivable-grid .tvx-receivable-summary small{font-size:9px!important}
      #app .tvx-receivable-grid .tvx-receivable-summary>b{font-size:11px!important}
      #app .tvx-year-month-pies{grid-template-columns:repeat(2,minmax(0,1fr))}
    }
  `;
  document.head.appendChild(style);
})();


(function tvxServiceCompletionButtonStyles(){
 const style=document.createElement('style');style.id='tvx-service-complete-1417';
 style.textContent=`
  #app .tvx-service-list-item{display:block!important}
  #app .tvx-service-list-info{min-width:0;margin-bottom:12px}
  #app .tvx-service-list-actions{display:flex!important;justify-content:flex-end!important;align-items:center!important;gap:8px;flex-wrap:wrap;width:100%}
  #app .tvx-service-complete-btn{background:#16834a!important;color:#fff!important;border:0!important;border-radius:10px!important;padding:10px 15px!important;font-weight:850!important;min-height:40px;white-space:nowrap}
  #app .tvx-service-complete-btn.is-complete,#app .tvx-service-complete-btn:disabled{background:#e7f3ec!important;color:#26754b!important;border:1px solid #b8ddc8!important;opacity:1!important;cursor:default}
  @media(max-width:520px){#app .tvx-service-list-actions{gap:6px}#app .tvx-service-list-actions .btn{padding:9px 11px!important;font-size:13px}}
 `;
 document.head.appendChild(style);
})();



/* TERMOVEX 1.4.19: Hizmet türü seçimi ve gerçekleşen hizmet sayaçları. */
(function tvxServiceCounters1419(){
  const TVX_SERVICE_CATEGORIES=[
    {key:'petek',label:'Petek Temizliği',device:'Petek'},
    {key:'kombi-service',label:'Kombi Hizmeti',device:'Kombi'},
    {key:'kombi-maintenance',label:'Kombi Bakımı',device:'Kombi'},
    {key:'kombi-install',label:'Kombi Montaj',device:'Kombi'},
    {key:'kombi-remove',label:'Kombi Söküm',device:'Kombi'},
    {key:'klima-service',label:'Klima Hizmeti',device:'Klima'},
    {key:'klima-maintenance',label:'Klima Bakımı',device:'Klima'},
    {key:'gas-fill',label:'Gaz Dolumu',device:'Klima'},
    {key:'klima-install',label:'Klima Montaj',device:'Klima'},
    {key:'klima-remove',label:'Klima Söküm',device:'Klima'}
  ];
  const norm=v=>String(v||'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const byLabel=label=>TVX_SERVICE_CATEGORIES.find(c=>norm(c.label)===norm(label));
  function linkedAppointment(x){
    if(!x)return null;
    return (db.appointments||[]).find((a,i)=>a.serviceRecordId===x.id || (x.appointmentId!=null && (String(a.id||i)===String(x.appointmentId)||String(i)===String(x.appointmentId))))||null;
  }
  function inferCategory(x){
    if(!x)return null;
    const saved=byLabel(x.serviceCategory);if(saved)return saved;
    const ap=linkedAppointment(x);
    const text=norm([x.appointmentNote,x.workDone,x.detail,x.title,x.serviceType,ap?.title,ap?.note,ap?.serviceType,ap?.serviceCategory].filter(Boolean).join(' '));
    const device=norm(x.device||ap?.serviceType||'');
    if(/petek.*temiz|temiz.*petek/.test(text)||device==='petek')return TVX_SERVICE_CATEGORIES[0];
    const family=device.includes('kombi')?'kombi':device.includes('klima')?'klima':(text.includes('kombi')?'kombi':text.includes('klima')?'klima':'');
    if(family==='kombi'){
      if(/sokum|demontaj/.test(text))return byLabel('Kombi Söküm');
      if(/montaj|kurulum/.test(text))return byLabel('Kombi Montaj');
      if(/bakim|periyodik|yillik/.test(text))return byLabel('Kombi Bakımı');
      return byLabel('Kombi Hizmeti');
    }
    if(family==='klima'){
      if(/gaz dolum|gaz bas|sogutucu dolum|freon/.test(text))return byLabel('Gaz Dolumu');
      if(/sokum|demontaj/.test(text))return byLabel('Klima Söküm');
      if(/montaj|kurulum/.test(text))return byLabel('Klima Montaj');
      if(/bakim|periyodik|yillik/.test(text))return byLabel('Klima Bakımı');
      return byLabel('Klima Hizmeti');
    }
    return null;
  }
  window.tvxGetServiceCategory=inferCategory;
  window.tvxServiceCategoryCatalog=TVX_SERVICE_CATEGORIES;
  function optionsFor(device){
    const d=norm(device);
    if(d==='kombi')return TVX_SERVICE_CATEGORIES.filter(x=>x.device==='Kombi'||x.key==='petek');
    if(d==='klima')return TVX_SERVICE_CATEGORIES.filter(x=>x.device==='Klima');
    if(d==='petek')return TVX_SERVICE_CATEGORIES.filter(x=>x.key==='petek');
    return TVX_SERVICE_CATEGORIES;
  }
  function defaultFor(device){const opts=optionsFor(device);return opts[0]?.label||TVX_SERVICE_CATEGORIES[1].label}
  window.tvxUpdateServiceCategoryOptions=function(preferred){
    const f=document.getElementById('serviceForm');if(!f)return;
    const select=f.elements.namedItem('serviceCategory');if(!select)return;
    const opts=optionsFor(f.elements.device?.value||'Kombi');
    const old=preferred||select.value;
    select.innerHTML=opts.map(x=>`<option value="${esc(x.label)}">${esc(x.label)}</option>`).join('');
    select.value=opts.some(x=>x.label===old)?old:defaultFor(f.elements.device?.value||'Kombi');
  };
  function addFormCategoryField(){
    const f=document.getElementById('serviceForm');if(!f||f.elements.namedItem('serviceCategory'))return;
    const anchor=f.querySelector('.service-meta-row');if(!anchor)return;
    anchor.insertAdjacentHTML('beforebegin',`<div class="field tvx-service-category-field"><label>Yapılan hizmet türü</label><select name="serviceCategory" required aria-label="Yapılan hizmet türü"></select><small>Bu seçim, Raporlar bölümündeki hizmet dağılımını servis kayıtlarından otomatik hesaplar.</small></div>`);
    const d=f.elements.device;
    if(d)d.addEventListener('change',()=>window.tvxUpdateServiceCategoryOptions());
    window.tvxUpdateServiceCategoryOptions();
  }
  function countFor(category){
    return (Array.isArray(db.services)?db.services:[]).filter(x=>inferCategory(x)?.key===category.key).length;
  }
  function statsHtml(){
    const rows=TVX_SERVICE_CATEGORIES.map((c,i)=>`<article class="tvx-service-count-card ${c.key==='petek'?'is-petek':''}"><span class="tvx-service-count-label">${esc(c.label)}</span><strong>${countFor(c)}</strong><small>kayıtlı hizmet</small></article>`).join('');
    return `<section class="panel tvx-service-count-panel" id="tvxServiceCountPanel"><div class="tvx-service-count-heading"><div><h2>Yapılan Hizmetler</h2><p>Teknik servis formlarına göre otomatik hesaplanır.</p></div><span class="tvx-service-count-total">${(db.services||[]).length} kayıt</span></div><div class="tvx-service-count-grid">${rows}</div></section>`;
  }
  const priorLoadAppointment=window.loadAppointmentIntoService;
  if(typeof priorLoadAppointment==='function'){
    window.loadAppointmentIntoService=function(i,...args){
      const ap=db.appointments?.[i];const result=priorLoadAppointment.call(this,i,...args);
      const select=document.querySelector('#serviceForm select[name="serviceCategory"]');
      if(select){window.tvxUpdateServiceCategoryOptions();const inferred=inferCategory({device:ap?.serviceType,appointmentNote:ap?.note||ap?.title,workDone:ap?.note,serviceCategory:ap?.serviceCategory});if(inferred&&[...select.options].some(o=>o.value===inferred.label))select.value=inferred.label;}
      return result;
    };
  }
  const priorRender=window.render;
  window.render=function(...args){
    const result=priorRender.apply(this,args);
    try{
      const app=document.getElementById('app');
      if(page==='Özet'&&app){
        const servicePanel=app.querySelector('#tvxServiceCountPanel');
        if(servicePanel)servicePanel.remove();
        const quickHeading=[...app.querySelectorAll('h2')].find(h=>h.textContent.trim()==='Hızlı İşlemler');
        const quickGrid=quickHeading?.nextElementSibling;
        if(quickHeading&&quickGrid?.classList.contains('quick')){
          app.insertBefore(quickGrid,app.firstChild);
          app.insertBefore(quickHeading,quickGrid);
          quickHeading.style.marginTop='0';
        }
      }
      if(page==='Servisler')addFormCategoryField();
    }catch(err){console.error('TERMOVEX hizmet sayaçları çizilemedi',err)}
    return result;
  };
  const style=document.createElement('style');style.id='tvx-service-counters-1419';style.textContent=`
    #app .tvx-service-count-panel{padding:12px;margin-bottom:16px}
    #app .tvx-service-count-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
    #app .tvx-service-count-heading h2{margin:0;font-size:17px;color:#1c3448}
    #app .tvx-service-count-heading p{margin:3px 0 0;color:#70808c;font-size:11px}
    #app .tvx-service-count-total{font-size:10px;color:#526677;background:#edf3f8;border-radius:20px;padding:5px 8px;white-space:nowrap;font-weight:800}
    #app .tvx-service-count-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
    #app .tvx-service-count-card{min-width:0;min-height:75px;border:1px solid #dbe5ed;border-left:4px solid #2b83bd;border-radius:9px;background:#fff;padding:8px 7px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;box-shadow:0 1px 3px #21394a0a}
    #app .tvx-service-count-card:nth-child(5n+2){border-left-color:#d89b27}#app .tvx-service-count-card:nth-child(5n+3){border-left-color:#229b75}#app .tvx-service-count-card:nth-child(5n+4){border-left-color:#8056b3}#app .tvx-service-count-card:nth-child(5n){border-left-color:#d66d35}
    #app .tvx-service-count-card.is-petek{max-width:100%;align-self:start;min-height:60px;padding:6px 7px}#app .tvx-service-count-card.is-petek>strong{font-size:20px}
    #app .tvx-service-count-label{font-size:11px;line-height:1.2;font-weight:800;color:#30485b;min-height:25px;display:flex;align-items:center}
    #app .tvx-service-count-card>strong{font-size:23px;line-height:1.1;color:#173b58;margin-top:3px;font-weight:900}
    #app .tvx-service-count-card>small{font-size:9px;color:#7b8791;margin-top:2px}
    #app .tvx-service-category-field{margin:9px 0 11px}
    #app .tvx-service-category-field select{border:1px solid #cbd8e2;background:#fff;color:#1d3448;font-weight:700}
    #app .tvx-service-category-field small{display:block;margin-top:4px;font-size:10px;color:#75828c}
    #app .tvx-report-service-grid{margin-top:10px}
    #app .tvx-report-service-grid .tvx-service-count-card{min-height:72px}
    @media(max-width:900px){#app .tvx-service-count-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:520px){#app .tvx-service-count-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#app .tvx-service-count-card{min-height:69px;padding:7px 6px}#app .tvx-service-count-label{font-size:10px}#app .tvx-service-count-card>strong{font-size:21px}}
  `;document.head.appendChild(style);
  // İlk yüklemede ana sayfa düzenini de uygula.
  if(typeof window.render==='function')window.render();
})();

/* TERMOVEX 1.4.21: business summary order, wide receivables, common complaints, Excel fault import. */
(function tvxRelease1421(){
  const complaintDefaults={
    Kombi:[
      'Kombi hiç çalışmıyor / açılmıyor',
      'Sıcak su gelmiyor veya geç ısınıyor',
      'Petekler ısınmıyor',
      'Kombi su basıncı sürekli düşüyor',
      'Kombi su akıtıyor',
      'Kombi gürültülü veya titreşimli çalışıyor',
      'Kombi sık sık arızaya geçiyor',
      'Kombi ateşleme yapmıyor',
      'Peteklerin bir kısmı ısınmıyor',
      'Sıcak su sıcaklığı dalgalanıyor',
      'Kombi çalışıyor ancak petekler soğuk kalıyor',
      'Kombi ekranda arıza kodu gösteriyor'
    ],
    Klima:[
      'Klima soğutmuyor',
      'Klima ısıtmıyor',
      'İç üniteden su akıtıyor',
      'Klima kötü koku yapıyor',
      'Klima sesli veya titreşimli çalışıyor',
      'Klima kumandaya yanıt vermiyor',
      'İç ünite çalışıyor ancak dış ünite çalışmıyor',
      'Klima sık sık durup yeniden başlıyor',
      'Klima buzlanma yapıyor',
      'Klima gazı eksiliyor veya performansı düştü',
      'Klima yeterince hava üflemiyor',
      'Elektrik geliyor ancak klima açılmıyor'
    ]
  };
  const complaintKey=device=>device==='Klima'?'commonComplaintsKlima':'commonComplaintsKombi';
  function complaintList(device){
    const key=complaintKey(device),saved=db?.settings?.[key];
    return Array.isArray(saved)?saved:complaintDefaults[device].slice();
  }
  function complaintBlock(device){
    const items=complaintList(device);
    return `<details class="tvx-common-complaints"><summary><span><strong>${device} · Sık Gelen Şikâyetler</strong><small>${items.length} kayıt · açmak için dokunun</small></span><b>⌄</b></summary><div class="tvx-common-complaints-list">${items.length?items.map((item,i)=>`<div class="tvx-common-complaint-row"><span class="tvx-common-complaint-number">${i+1}</span><span>${esc(item)}</span></div>`).join(''):'<div class="empty">Henüz şikâyet eklenmedi. Ayarlar bölümünden ekleyebilirsiniz.</div>'}</div></details>`;
  }
  window.tvxSaveCommonComplaints=function(event){
    event.preventDefault();
    if(typeof tvxRequireAction==='function'&&!tvxRequireAction('Yedekleme','edit'))return;
    const form=event.currentTarget||event.target;
    const parse=name=>String(form.elements.namedItem(name)?.value||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    db.settings.commonComplaintsKombi=parse('commonComplaintsKombi');
    db.settings.commonComplaintsKlima=parse('commonComplaintsKlima');
    save();
    alert('Kombi ve klima sık gelen şikâyet listeleri kaydedildi.');
  };
  function complaintsSettingsPanel(){
    const k=complaintList('Kombi'),c=complaintList('Klima');
    return `<details class="panel settings-accordion tvx-common-complaints-settings"><summary>Sık Gelen Şikâyet Listeleri</summary><div class="tvx-common-complaints-settings-body"><p class="muted">Arıza Kodları sayfasındaki Kombi ve Klima bölümlerinde gösterilecek şikâyetleri buradan düzenleyebilirsiniz. Her satıra bir şikâyet yazın.</p><form onsubmit="tvxSaveCommonComplaints(event)"><div class="grid tvx-complaint-settings-grid"><div class="field"><label>Kombi sık gelen şikâyetleri</label><textarea name="commonComplaintsKombi" rows="10">${esc(k.join('\n'))}</textarea></div><div class="field"><label>Klima sık gelen şikâyetleri</label><textarea name="commonComplaintsKlima" rows="10">${esc(c.join('\n'))}</textarea></div></div><button class="btn gold" type="submit">Şikâyet listelerini kaydet</button></form></div></details>`;
  }
  // Arıza kodu ana sayfasında iki cihazın altında ayrı, katlanabilir şikâyet blokları.
  const originalFaultHome=window.tvxFaultHomeHtml;
  if(typeof originalFaultHome==='function'){
    window.tvxFaultHomeHtml=function(){
      const base=originalFaultHome();
      return base+`<div class="tvx-common-complaints-home"><h2>Sık Gelen Şikâyetler</h2><div class="tvx-common-complaints-stack">${complaintBlock('Kombi')}${complaintBlock('Klima')}</div></div>`;
    };
  }
  // Kombi/klima katalog sayfasında ilgili cihazın şikâyet listesi, arıza kodlarının üstünde görünür.
  const originalFaultDevice=window.tvxFaultDeviceHtml;
  if(typeof originalFaultDevice==='function'){
    window.tvxFaultDeviceHtml=function(device){
      const html=originalFaultDevice.apply(this,arguments);
      const marker='<div class="panel tvx-fault-catalog-panel">';
      return html.includes(marker)?html.replace(marker,complaintBlock(device)+marker):html+complaintBlock(device);
    };
  }

  // Excel .xlsx ve CSV içe aktarma. XLSX dosyası, tarayıcının yerleşik ZIP/Deflate desteğiyle okunur.
  function tvxNormalizeHeader(value){
    return String(value||'').trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'');
  }
  function tvxParseCsv(text){
    text=String(text||'').replace(/^\uFEFF/,'');
    const first=text.split(/\r?\n/,1)[0]||'';
    const candidates=[',',';','\t'];
    const delimiter=candidates.sort((a,b)=>first.split(b).length-first.split(a).length)[0];
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(ch==='"'){
        if(quoted&&text[i+1]==='"'){cell+='"';i++;}
        else quoted=!quoted;
      }else if(ch===delimiter&&!quoted){row.push(cell);cell='';}
      else if((ch==='\n'||ch==='\r')&&!quoted){
        if(ch==='\r'&&text[i+1]==='\n')i++;
        row.push(cell);cell='';
        if(row.some(v=>String(v).trim()!==''))rows.push(row);
        row=[];
      }else cell+=ch;
    }
    row.push(cell);if(row.some(v=>String(v).trim()!==''))rows.push(row);
    return rows;
  }
  function tvxXmlDoc(text){
    const doc=new DOMParser().parseFromString(text,'application/xml');
    if(doc.getElementsByTagName('parsererror').length)throw new Error('Excel çalışma sayfası XML olarak okunamadı.');
    return doc;
  }
  function tvxByLocalName(node,name){return Array.from(node.getElementsByTagName('*')).filter(el=>el.localName===name)}
  function tvxZipNormalize(path){
    const parts=[];
    String(path||'').replace(/^\//,'').split('/').forEach(p=>{if(!p||p==='.')return;if(p==='..')parts.pop();else parts.push(p)});
    return parts.join('/');
  }
  async function tvxReadXlsx(file){
    if(typeof DecompressionStream==='undefined')throw new Error('Bu Android WebView XLSX açmayı desteklemiyor. Excel dosyasını CSV UTF-8 olarak kaydedip yeniden yükleyin.');
    const buffer=await file.arrayBuffer(),view=new DataView(buffer),bytes=new Uint8Array(buffer);
    let eocd=-1;
    for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){if(view.getUint32(i,true)===0x06054b50){eocd=i;break}}
    if(eocd<0)throw new Error('Excel dosyasının ZIP tablosu bulunamadı. Dosyanın .xlsx biçiminde olduğundan emin olun.');
    const count=view.getUint16(eocd+10,true),centralOffset=view.getUint32(eocd+16,true),entries={};
    let offset=centralOffset;
    for(let n=0;n<count;n++){
      if(view.getUint32(offset,true)!==0x02014b50)throw new Error('Excel dosyasında bozuk ZIP kaydı bulundu.');
      const method=view.getUint16(offset+10,true),compressedSize=view.getUint32(offset+20,true),nameLen=view.getUint16(offset+28,true),extraLen=view.getUint16(offset+30,true),commentLen=view.getUint16(offset+32,true),localOffset=view.getUint32(offset+42,true);
      const name=new TextDecoder().decode(bytes.slice(offset+46,offset+46+nameLen));
      const localNameLen=view.getUint16(localOffset+26,true),localExtraLen=view.getUint16(localOffset+28,true),dataStart=localOffset+30+localNameLen+localExtraLen;
      const compressed=bytes.slice(dataStart,dataStart+compressedSize);let content;
      if(method===0)content=compressed;
      else if(method===8){const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));content=new Uint8Array(await new Response(stream).arrayBuffer());}
      else {offset+=46+nameLen+extraLen+commentLen;continue;}
      entries[name]=new TextDecoder('utf-8').decode(content);
      offset+=46+nameLen+extraLen+commentLen;
    }
    const workbookText=entries['xl/workbook.xml'];if(!workbookText)throw new Error('Excel çalışma kitabı bulunamadı.');
    const workbook=tvxXmlDoc(workbookText),firstSheet=tvxByLocalName(workbook,'sheet')[0];if(!firstSheet)throw new Error('Excel dosyasında sayfa bulunamadı.');
    const relId=firstSheet.getAttribute('r:id')||firstSheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
    const relText=entries['xl/_rels/workbook.xml.rels'];if(!relText)throw new Error('Excel sayfa bağlantıları okunamadı.');
    const relDoc=tvxXmlDoc(relText),rel=tvxByLocalName(relDoc,'Relationship').find(x=>x.getAttribute('Id')===relId);if(!rel)throw new Error('Excel ilk sayfasına ulaşılamadı.');
    const rawTarget=String(rel.getAttribute('Target')||'');const sheetPath=rawTarget.startsWith('/')?tvxZipNormalize(rawTarget):tvxZipNormalize('xl/'+rawTarget);
    const sheetText=entries[sheetPath];if(!sheetText)throw new Error('Excel ilk sayfa içeriği bulunamadı.');
    let shared=[];
    if(entries['xl/sharedStrings.xml']){
      const ss=tvxXmlDoc(entries['xl/sharedStrings.xml']);
      shared=tvxByLocalName(ss,'si').map(si=>tvxByLocalName(si,'t').map(t=>t.textContent||'').join(''));
    }
    const sheet=tvxXmlDoc(sheetText),rowNodes=tvxByLocalName(sheet,'row');
    const colIndex=ref=>{const letters=String(ref||'').replace(/[0-9]/g,'').toUpperCase();let n=0;for(const ch of letters)n=n*26+ch.charCodeAt(0)-64;return Math.max(0,n-1)};
    return rowNodes.map(rowNode=>{
      const out=[];
      tvxByLocalName(rowNode,'c').forEach(cell=>{
        const idx=colIndex(cell.getAttribute('r')),type=cell.getAttribute('t'),v=tvxByLocalName(cell,'v')[0]?.textContent||'';
        let value=v;
        if(type==='s')value=shared[Number(v)]??'';
        else if(type==='inlineStr')value=tvxByLocalName(cell,'t').map(t=>t.textContent||'').join('');
        else if(type==='b')value=v==='1'?'Evet':'Hayır';
        out[idx]=value;
      });
      return out;
    }).filter(r=>r.some(v=>String(v??'').trim()!==''));
  }
  function tvxFindHeader(headers,aliases){
    const norm=headers.map(tvxNormalizeHeader);
    for(const alias of aliases){const i=norm.indexOf(tvxNormalizeHeader(alias));if(i>=0)return i;}
    return -1;
  }
  function tvxFaultImportMarkup(device){
    return `<details class="tvx-fault-import-details"><summary><span>📥 Excel'den arıza kodu ekle</span><small>${device} kataloğuna toplu kayıt aktarın</small></summary><div class="tvx-fault-import-body"><p>Excel dosyanızın ilk satırında şu sütun başlıkları bulunmalı: <b>Marka, Model, Arıza Kodu, Arıza Açıklaması, Muhtemel Neden, Kontrol ve Çözüm, Kaynak URL, Model Notu.</b> İsteğe bağlı “Cihaz Türü” sütunu ekleyerek tek dosyada Kombi ve Klima kayıtlarını ayırabilirsiniz.</p><div class="actions"><button class="btn light" type="button" onclick="tvxDownloadFaultTemplate()">Excel şablonunu indir (.xlsx)</button></div><form onsubmit="tvxImportFaultExcel(event,'${device}')"><div class="field"><label>Excel dosyası (.xlsx) veya CSV</label><input type="file" name="faultExcelFile" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required></div><button class="btn gold" type="submit">${device} arıza kodlarını içe aktar</button></form><small class="muted">Eski .xls dosyalarını Excel'de “Farklı Kaydet → .xlsx” olarak kaydedin. Aynı marka/model/kod eşleşirse mevcut kayıt güncellenir.</small></div></details>`;
  }
  window.tvxDownloadFaultTemplate=function(){
    // Android uygulamasında yerel dosya seçicisiyle gerçek XLSX şablonu kaydedilir.
    const nativeBridge=window.TermovexNative;
    if(nativeBridge && typeof nativeBridge.downloadFaultTemplate==='function'){
      try { nativeBridge.downloadFaultTemplate(); return; }
      catch(err) { console.error('TERMOVEX XLSX şablonu',err); }
    }
    // Normal tarayıcı kullanımında Excel ile açılabilen UTF-8 CSV yedeği.
    const csv='\uFEFFCihaz Türü;Marka;Model;Arıza Kodu;Arıza Açıklaması;Muhtemel Neden;Kontrol ve Çözüm;Kaynak URL;Kaynak Adı;Model Notu\r\n';
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='TERMOVEX_Ariza_Kodu_Sablonu.csv';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  window.tvxImportFaultExcel=async function(event,defaultDevice){
    event.preventDefault();
    if(typeof tvxRequireAction==='function'&&!tvxRequireAction('Arıza Kodları','create'))return;
    const form=event.currentTarget||event.target,file=form.elements.namedItem('faultExcelFile')?.files?.[0];if(!file){alert('Önce bir Excel veya CSV dosyası seçin.');return;}
    try{
      const lower=file.name.toLocaleLowerCase('tr-TR');let matrix;
      if(lower.endsWith('.csv'))matrix=tvxParseCsv(await file.text());
      else if(lower.endsWith('.xlsx'))matrix=await tvxReadXlsx(file);
      else throw new Error('Yalnızca .xlsx veya .csv dosyaları destekleniyor. .xls dosyasını .xlsx biçiminde kaydedin.');
      if(!matrix.length)throw new Error('Dosyada içe aktarılacak satır bulunamadı.');
      let headerRow=-1,headers=[],idx={};
      const aliases={brand:['Marka','Brand','Manufacturer'],model:['Model','Model adı','Model adı'],code:['Arıza Kodu','Kod','Hata Kodu','Fault Code','Error Code'],description:['Arıza Açıklaması','Açıklama','Description','Fault Description'],cause:['Muhtemel Neden','Neden','Arıza Nedeni','Cause'],solution:['Kontrol ve Çözüm','Çözüm','Çözüm Önerisi','Solution'],sourceUrl:['Kaynak URL','Kaynak','Link','Source URL'],sourceTitle:['Kaynak Adı','Üretici Kaynağı','Source Title'],modelNote:['Model Notu','Model Kapsamı','Model Note'],device:['Cihaz Türü','Cihaz','Device','Device Type']};
      for(let r=0;r<Math.min(matrix.length,8);r++){
        const candidate=matrix[r].map(v=>String(v??''));
        const test={};Object.keys(aliases).forEach(k=>test[k]=tvxFindHeader(candidate,aliases[k]));
        if(test.brand>=0&&test.model>=0&&test.code>=0){headerRow=r;headers=candidate;idx=test;break;}
      }
      if(headerRow<0)throw new Error('Başlık satırında en az Marka, Model ve Arıza Kodu sütunları bulunmalı. Şablonu indirerek dosyanızı buna göre düzenleyebilirsiniz.');
      const keyNorm=v=>String(v||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
      const imported={kombi:0,klima:0,updated:0,skipped:0};
      const staged=[];
      for(let r=headerRow+1;r<matrix.length;r++){
        const row=matrix[r],get=k=>idx[k]>=0?String(row[idx[k]]??'').trim():'';
        const brand=get('brand'),model=get('model'),code=get('code').toLocaleUpperCase('tr-TR');
        if(!brand||!model||!code){imported.skipped++;continue;}
        let device=defaultDevice;
        const rawDevice=get('device').toLocaleLowerCase('tr-TR');
        if(rawDevice.includes('klima'))device='Klima';else if(rawDevice.includes('kombi'))device='Kombi';
        const key=tvxFaultKey(device);
        staged.push({key,record:{id:'FAULT-XLS-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),brand,model,code,description:get('description')||'Açıklama eklenmemiş',cause:get('cause'),solution:get('solution'),sourceUrl:get('sourceUrl'),sourceTitle:get('sourceTitle')||'Excel içe aktarımı',modelNote:get('modelNote'),recordType:'Arıza',sourceVerified:false,createdAt:syncedNow().toISOString()}});
      }
      if(!staged.length)throw new Error('Geçerli kayıt bulunamadı. Marka, Model ve Arıza Kodu alanlarını kontrol edin.');
      const counts={kombi:0,klima:0,updated:0};
      const current=tvxFaultData();
      const unique=new Map();
      staged.forEach(item=>{const k=item.key+'|'+keyNorm(item.record.brand)+'|'+keyNorm(item.record.model)+'|'+keyNorm(item.record.code);unique.set(k,item)});
      const rows=[...unique.values()];
      const newCounts=rows.reduce((acc,item)=>(acc[item.key]++,acc),{kombi:0,klima:0});
      if(!confirm(`${rows.length} benzersiz kayıt içe aktarılacak.\nKombi: ${newCounts.kombi}\nKlima: ${newCounts.klima}\nEksik zorunlu alanlı satır: ${imported.skipped}\n\nAynı marka/model/kod varsa mevcut kayıt güncellenecek. Devam edilsin mi?`))return;
      rows.forEach(({key,record})=>{
        const list=current[key],existing=list.find(x=>keyNorm(x.brand)===keyNorm(record.brand)&&keyNorm(x.model)===keyNorm(record.model)&&keyNorm(x.code)===keyNorm(record.code));
        if(existing){
          Object.keys(record).forEach(k=>{if(['id','createdAt'].includes(k))return;if(record[k]!==''&&record[k]!==undefined)existing[k]=record[k];});
          existing.updatedAt=syncedNow().toISOString();counts.updated++;
        }else{list.push(record);counts[key]++;}
      });
      tvxFaultFilter='';save();
      alert(`Excel aktarımı tamamlandı.\nYeni Kombi kaydı: ${counts.kombi}\nYeni Klima kaydı: ${counts.klima}\nGüncellenen kayıt: ${counts.updated}\nAtlanan satır: ${imported.skipped}`);
    }catch(err){console.error('TERMOVEX Excel arıza kodu aktarımı',err);alert('Excel aktarımı yapılamadı: '+(err?.message||String(err)));}
  };
  // Sık gelen şikâyet paneli ve Excel içe aktarma formunu son katalog sayfasına ekle.
  const oldDeviceHtml=window.tvxFaultDeviceHtml;
  if(typeof oldDeviceHtml==='function'){
    window.tvxFaultDeviceHtml=function(device){
      let html=oldDeviceHtml.apply(this,arguments);
      const marker='<details class="tvx-fault-add-details">';
      if(html.includes(marker))html=html.replace(marker,tvxFaultImportMarkup(device)+marker);
      else html+=tvxFaultImportMarkup(device);
      return html;
    };
  }
  // Ayarlar ekranına iki şikâyet listesini düzenleme paneli ekle.
  const beforeRender=render;
  render=function(...args){
    const result=beforeRender.apply(this,args);
    try{
      const app=document.getElementById('app');
      if(page==='Yedekleme'&&app&&!app.querySelector('.tvx-common-complaints-settings'))app.insertAdjacentHTML('beforeend',complaintsSettingsPanel());
      if(page==='Özet'&&app){
        const summary=app.querySelector('.summary-heading');
        const headings=[...app.querySelectorAll('h2')];
        const quickHeading=headings.find(h=>h.textContent.trim()==='Hızlı İşlemler');
        const quickGrid=quickHeading?.nextElementSibling;
        if(summary&&quickHeading&&quickGrid?.classList.contains('quick')){
          app.insertBefore(summary,app.firstChild);
          summary.insertAdjacentElement('afterend',quickHeading);
          quickHeading.insertAdjacentElement('afterend',quickGrid);
          quickHeading.style.marginTop='0';
        }
      }
      if(page==='Muhasebe'&&app){
        const stats=app.querySelector('.accounting-stats');
        if(stats){
          let stack=app.querySelector('.tvx-receivable-grid');
          if(!stack){stack=document.createElement('div');stack.className='tvx-receivable-grid tvx-receivable-stack';}
          else stack.classList.add('tvx-receivable-stack');
          const expected=app.querySelector('.tvx-expected-receivable');
          const staff=app.querySelector('.tvx-outer-receivables');
          const other=app.querySelector('.tvx-other-receivables');
          if(!stack.isConnected)stats.insertAdjacentElement('afterend',stack);
          if(expected)stack.appendChild(expected);
          if(staff)stack.appendChild(staff);
          if(other)stack.appendChild(other);
        }
      }
    }catch(err){console.error('TERMOVEX 1.4.21 ekran yerleşimi',err)}
    return result;
  };
  const style=document.createElement('style');style.id='tvx-release-1421-style';style.textContent=`
    #app .tvx-receivable-grid.tvx-receivable-stack{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important;width:100%!important;margin:10px 0 14px!important}
    #app .tvx-receivable-grid.tvx-receivable-stack>details{display:block!important;width:100%!important;max-width:none!important;flex:0 0 auto!important}
    #app .tvx-receivable-grid.tvx-receivable-stack .tvx-receivable-summary{min-height:62px!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:12px!important}
    #app .tvx-common-complaints-home{margin-top:16px}
    #app .tvx-common-complaints-home>h2{font-size:18px;color:#1c3448}
    #app .tvx-common-complaints-stack{display:grid;grid-template-columns:1fr;gap:10px}
    #app .tvx-common-complaints{margin:10px 0;border:1px solid #d8e2ea;border-radius:12px;background:#fff;overflow:hidden}
    #app .tvx-common-complaints>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 15px;background:linear-gradient(120deg,#f0f5f9,#fff);cursor:pointer;color:#183a53}
    #app .tvx-common-complaints>summary::-webkit-details-marker{display:none}
    #app .tvx-common-complaints>summary span{display:flex;flex-direction:column;gap:3px}
    #app .tvx-common-complaints>summary strong{font-size:14px;font-weight:900}
    #app .tvx-common-complaints>summary small{font-size:10px;color:#71818d}
    #app .tvx-common-complaints>summary>b{font-size:18px;color:#52728a}
    #app .tvx-common-complaints-list{padding:5px 12px 12px}
    #app .tvx-common-complaint-row{display:flex;align-items:flex-start;gap:9px;padding:8px 2px;border-bottom:1px solid #edf1f4;font-size:12px;color:#314a5d;line-height:1.35}
    #app .tvx-common-complaint-row:last-child{border-bottom:0}
    #app .tvx-common-complaint-number{display:inline-grid;place-items:center;flex:0 0 21px;width:21px;height:21px;border-radius:50%;background:#edf3f8;color:#315b78;font-size:10px;font-weight:900}
    #app .tvx-common-complaints-settings{margin-top:12px}
    #app .tvx-common-complaints-settings-body{padding-top:12px}
    #app .tvx-complaint-settings-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
    #app .tvx-complaint-settings-grid textarea{min-height:200px;line-height:1.5}
    #app .tvx-fault-import-details{margin:12px 0;border:1px solid #b9d1e1;border-radius:12px;background:#f8fbfd;overflow:hidden}
    #app .tvx-fault-import-details>summary{list-style:none;display:flex;flex-direction:column;gap:3px;padding:13px 15px;cursor:pointer;font-weight:900;color:#1c4865}
    #app .tvx-fault-import-details>summary::-webkit-details-marker{display:none}
    #app .tvx-fault-import-details>summary small{font-size:10px;color:#6c7d89;font-weight:600}
    #app .tvx-fault-import-body{padding:0 14px 14px}
    #app .tvx-fault-import-body p{font-size:12px;line-height:1.5;color:#536777}
    #app .tvx-fault-import-body input[type=file]{width:100%;max-width:100%;padding:10px;background:#fff;border:1px solid #d1dce4;border-radius:9px}
    #app .tvx-fault-import-body .muted{display:block;margin-top:8px;font-size:10px;line-height:1.45}
    @media(max-width:540px){#app .tvx-complaint-settings-grid{grid-template-columns:1fr}#app .tvx-receivable-grid.tvx-receivable-stack .tvx-receivable-summary{align-items:flex-start!important}}
  `;document.head.appendChild(style);
})();


/* TERMOVEX 1.4.23: polished fault catalogue, Settings and Outlook shortcut */
(function(){
 const style=document.createElement('style');
 style.textContent=`
 .top .gear{width:auto;min-width:104px;padding:0 15px;border-radius:14px;font-size:15px;font-weight:850;letter-spacing:.2px;white-space:nowrap;background:linear-gradient(135deg,#24577c,#1676ae);box-shadow:0 5px 14px #071b2c55}
 .top .gear:active{transform:translateY(1px)}
 #app .tvx-fault-page{--fault-navy:#17364e;--fault-blue:#1877b8}
 #app .tvx-fault-page>h1{font-size:clamp(25px,3vw,34px);font-weight:900;letter-spacing:-.5px;color:#17364e;margin:15px 0 18px}
 #app .tvx-fault-page-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:4px 0 14px}
 #app .tvx-fault-page-head .badge{background:#e8f2fa;color:#17547c;border:1px solid #c9dfef;padding:8px 13px;border-radius:30px;font-weight:850}
 #app .tvx-fault-safety-note{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;margin:0 0 16px;border:1px solid #f0d8a8;border-left:5px solid #df9b28;border-radius:14px;background:linear-gradient(120deg,#fff9ed,#fff);color:#684c1d;line-height:1.5;font-size:13px}
 #app .tvx-fault-safety-note strong{white-space:nowrap;color:#8b5a0d;font-size:13px}
 #app .tvx-fault-catalog-panel{padding:19px;border-radius:19px;border:1px solid #d6e2eb;box-shadow:0 8px 25px #17364e0c}
 #app .tvx-fault-catalog-panel>h2{font-size:19px;font-weight:900;color:#183c56;margin:0 0 6px}
 #app .tvx-fault-catalog-panel>.muted{line-height:1.5;margin:0 0 14px}
 #app .tvx-fault-page .search input,#app .tvx-fault-search-input{height:48px;border:1px solid #cbd9e3;border-radius:13px;padding:0 15px;background:#f9fbfd;font-size:14px;box-shadow:inset 0 1px 2px #17364e08}
 #app .tvx-fault-page .search input:focus{outline:3px solid #d8ebf9;border-color:#4a9bd0;background:white}
 #app .tvx-fault-tree{display:grid;gap:10px;margin-top:13px}
 #app .tvx-fault-brand-group,#app .tvx-fault-model-group,#app .tvx-fault-code-detail{border:1px solid #dce5ec;border-radius:13px;background:#fff;overflow:hidden}
 #app .tvx-fault-brand-group{box-shadow:0 3px 10px #19374b0a}
 #app .tvx-fault-brand-group>summary{background:linear-gradient(110deg,#edf5fb,#fff);padding:15px 16px;font-weight:900;color:#173b55}
 #app .tvx-fault-brand-group[open]>summary{border-bottom:1px solid #dce7ef;background:linear-gradient(110deg,#e3f1fb,#f8fbfe)}
 #app .tvx-fault-model-list{padding:10px;display:grid;gap:8px;background:#f8fafc}
 #app .tvx-fault-model-group>summary{padding:12px 13px;color:#314d60;font-weight:800;background:#fff}
 #app .tvx-fault-code-list{padding:8px;display:grid;gap:7px;background:#f4f7fa}
 #app .tvx-fault-code-detail>summary{padding:11px 12px;gap:9px;min-height:48px}
 #app .tvx-fault-code-pill{min-width:54px;text-align:center;border-radius:8px;background:#173e5c;color:#fff;padding:6px 9px;font-weight:900;letter-spacing:.3px}
 #app .tvx-fault-code-body{padding:14px;background:#fff;line-height:1.55}
 #app .tvx-fault-code-body section{padding:10px 12px;margin:0 0 8px;border-radius:10px;background:#f6f9fb;border:1px solid #e5edf2}
 #app .tvx-fault-code-body section>b{font-size:12px;color:#31566e;text-transform:uppercase;letter-spacing:.35px}
 #app .tvx-fault-code-body section p{margin:5px 0 0;font-size:14px;color:#344b5a;white-space:pre-line}
 #app .tvx-fault-source-line{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:12px;margin:10px 0;color:#71818d}
 #app .tvx-fault-source-line a{color:#1676b8;font-weight:800;text-decoration:none}
 #app .tvx-fault-add-details{margin:14px 0;border:1px dashed #9bb7ca;border-radius:15px;background:#f8fbfd;overflow:hidden}
 #app .tvx-fault-add-details>summary{padding:15px 17px;color:#155b88;font-weight:900}
 #app .tvx-fault-add-content{padding:0 12px 12px}
 #app .tvx-fault-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
 #app .tvx-fault-count{font-size:11px;background:#eaf1f6;color:#527084;padding:5px 8px;border-radius:20px;font-weight:800}
 #app .tvx-settings-personnel-card{border:1px solid #c9dce9;background:linear-gradient(130deg,#f1f7fb,#fff);border-radius:17px;margin:14px 0;box-shadow:0 5px 16px #17364e0b;overflow:hidden}
 #app .tvx-settings-personnel-summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 17px;color:#173b55;font-size:18px;font-weight:900;cursor:pointer}
 #app .tvx-settings-personnel-summary::-webkit-details-marker{display:none}
 #app .tvx-settings-personnel-summary:after{content:'＋';font-size:20px;color:#176c9d;margin-left:8px}
 #app .tvx-settings-personnel-card[open]>.tvx-settings-personnel-summary:after{content:'−'}
 #app .tvx-settings-personnel-summary small{font-size:12px;font-weight:700;color:#62798a;margin-left:auto}
 #app .tvx-settings-personnel-content{padding:0 17px 17px;border-top:1px solid #d9e6ee}
 #app .tvx-settings-personnel-content>p{margin:12px 0;line-height:1.5}
 #app .tvx-settings-personnel-card .btn{min-height:44px}
 @media(max-width:520px){#app .tvx-settings-personnel-summary{align-items:flex-start;flex-wrap:wrap}#app .tvx-settings-personnel-summary small{margin-left:0}}
 #app .tvx-outlook-settings{border:1px solid #cbddec;background:#f8fbff;border-radius:16px;padding:16px;margin:14px 0}
 #app .tvx-outlook-settings h2{margin:0 0 6px;color:#174d78}
 #app .tvx-outlook-tile{border-top-color:#1676b8!important;background:linear-gradient(145deg,#f0f7ff,#fff)!important}
 @media(max-width:700px){#app .tvx-fault-form-grid{grid-template-columns:1fr}#app .tvx-fault-safety-note{display:block}#app .tvx-fault-safety-note strong{display:block;margin-bottom:4px}#app .tvx-fault-catalog-panel{padding:13px}#app .tvx-fault-brand-group>summary{padding:13px}#app .tvx-fault-code-detail>summary{align-items:flex-start} .top .gear{min-width:90px;padding:0 10px;font-size:13px}}
 `;
 document.head.appendChild(style);
})();
function tvxPaymentDate(d){return d?new Date(d+'T12:00:00').toLocaleDateString('tr-TR',{day:'2-digit',month:'long',year:'numeric'}):'Tarih yok'}
function tvxPaymentNextDate(p){let d=new Date((p.dueDate||'')+'T12:00:00');return !p.dueDate||Number.isNaN(d.getTime())?null:d}
function tvxPaymentDateMode(){const f=document.querySelector('form[onsubmit="tvxPaymentAdd(event)"]');if(!f)return;const r=f.elements.repeat,d=f.elements.dueDate,indefinite=r.value==='indefinite';d.required=!indefinite;d.disabled=indefinite;if(indefinite)d.value='';}
function tvxPaymentAdd(e){e.preventDefault();const f=e.currentTarget;const title=String(f.elements.title.value||'').trim(),amount=Number(f.elements.amount.value||0),repeat=f.elements.repeat.value,dueDate=repeat==='indefinite'?'':f.elements.dueDate.value;if(!title||!(amount>0)||(repeat!=='indefinite'&&!dueDate)){alert('Başlık ve tutar zorunludur. Süresiz olmayan ödemelerde son ödeme tarihi de girilmelidir.');return;}db.upcomingPayments=db.upcomingPayments||[];db.upcomingPayments.unshift({id:'PAY-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),title,category:f.elements.category.value,group:f.elements.paymentGroup.value,amount,dueDate,repeat,note:String(f.elements.note.value||'').trim(),paid:false,createdAt:new Date().toISOString()});save();}
function tvxPaymentPaid(i){const p=(db.upcomingPayments||[])[i];if(!p)return;if(p.repeat==='monthly'||p.repeat==='yearly'){p.lastPaidAt=new Date().toISOString().slice(0,10);let d=new Date((p.dueDate||'')+'T12:00:00');if(p.repeat==='monthly'){do{d.setMonth(d.getMonth()+1)}while(d<=new Date(new Date().toDateString()));}else{do{d.setFullYear(d.getFullYear()+1)}while(d<=new Date(new Date().toDateString()));}p.dueDate=d.toISOString().slice(0,10);p.paid=false;}else{p.paid=true;p.paidAt=new Date().toISOString().slice(0,10);}save();}
function tvxPaymentDelete(i){if(confirm('Bu ödeme kaydı silinsin mi?')){db.upcomingPayments.splice(i,1);save();}}
function tvxRenderUpcomingPayments(){
 const a=document.getElementById('app');if(!a)return;db.upcomingPayments=db.upcomingPayments||[];
 const today=new Date();today.setHours(0,0,0,0);
 const all=db.upcomingPayments.map((p,i)=>({...p,_i:i,_date:tvxPaymentNextDate(p)}));
 const active=all.filter(p=>!p.paid),dated=active.filter(p=>!!p.dueDate),indefinite=active.filter(p=>!p.dueDate||p.repeat==='indefinite');
 const sortDue=(x,y)=>(x._date||new Date(8640000000000000))-(y._date||new Date(8640000000000000));dated.sort(sortDue);indefinite.sort((x,y)=>(x.title||'').localeCompare(y.title||'','tr'));
 const general=dated.filter(p=>p.group!=='office'&&p.group!=='social');
 const office=dated.filter(p=>p.group==='office');const social=dated.filter(p=>p.group==='social');
 const row=p=>{const late=p._date&&p._date<today;return `<div class="item tvx-payment-row"><div class="tvx-payment-info"><strong>${esc(p.title)}</strong><div class="sub">${esc(p.category||'Genel')} · Son ödeme: ${tvxPaymentDate(p.dueDate)} · ${p.repeat==='monthly'?'Her ay':p.repeat==='yearly'?'Her yıl':'Tek seferlik'}</div>${p.note?`<div class="sub">${esc(p.note)}</div>`:''}${p.lastPaidAt?`<div class="sub">Son ödeme işlendi: ${tvxPaymentDate(p.lastPaidAt)}</div>`:''}</div><div class="actions tvx-payment-actions"><b>${money(p.amount)}</b>${late?'<span class="badge" style="color:#b33b3b">Gecikmiş</span>':''}<button class="btn done" onclick="tvxPaymentPaid(${p._i})">Ödendi</button><button class="btn danger" onclick="tvxPaymentDelete(${p._i})">Sil</button></div></div>`};
 const list=(items,empty)=>`<div class="list">${items.map(row).join('')||`<div class="empty">${empty}</div>`}</div>`;
 const paid=all.filter(p=>p.paid).sort((x,y)=>(y.paidAt||'').localeCompare(x.paidAt||''));
 const paidRows=paid.map(p=>`<div class="item tvx-payment-row"><div class="tvx-payment-info"><strong>${esc(p.title)}</strong><div class="sub">${esc(p.category||'Genel')} · ${tvxPaymentDate(p.paidAt)} · ${money(p.amount)}</div></div><div class="actions"><span class="badge" style="color:#16834a">Ödendi</span><button class="btn light" onclick="db.upcomingPayments[${p._i}].paid=false;db.upcomingPayments[${p._i}].paidAt='';save()">Geri al</button><button class="btn danger" onclick="tvxPaymentDelete(${p._i})">Sil</button></div></div>`).join('');
 a.innerHTML=`<style>
 #app .tvx-payment-columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start}
 #app .tvx-payment-lower{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start;margin-top:2cm}
 #app .tvx-payment-column{min-width:0;padding:12px;margin:0}
 #app .tvx-payment-column h2{font-size:18px;line-height:1.25;font-weight:850;margin:0 0 10px}
 #app .tvx-payment-title-general{color:#1769aa}
 #app .tvx-payment-title-office{color:#16834a}
 #app .tvx-payment-title-social{color:#8a4db5}
 #app .tvx-payment-title-indefinite{color:#c07818}
 #app .tvx-payment-row{padding:9px 11px;margin:0;display:flex;gap:9px;align-items:center;justify-content:space-between;border-radius:10px}
 #app .tvx-payment-row strong{font-size:14px}
 #app .tvx-payment-row .sub{font-size:11px;line-height:1.25;margin-top:3px}
 #app .tvx-payment-actions{gap:5px;align-items:center;flex-wrap:wrap}
 #app .tvx-payment-actions .btn{padding:6px 8px;font-size:11px}
 #app .tvx-payment-row .actions b{font-size:13px;white-space:nowrap}
 #app .tvx-payment-column .list{gap:6px}
 #app .tvx-payment-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
 @media(max-width:700px){#app .tvx-payment-columns,#app .tvx-payment-lower{grid-template-columns:1fr}#app .tvx-payment-lower{margin-top:2cm}#app .tvx-payment-form-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 </style>
 <h1>Yaklaşan Ödemeler</h1><div class="panel"><h2>＋ Yeni ödeme ekle</h2><p class="muted">Ödeme türünü ve hangi listede gösterileceğini seçerek kaydedebilirsin.</p><form onsubmit="tvxPaymentAdd(event)"><div class="tvx-payment-form-grid">
 <div class="field"><label>Ödeme başlığı</label><input name="title" required placeholder="Örn. Dükkân kirası"></div>
 <div class="field"><label>Ödeme türü</label><select name="category"><option>Kira</option><option>Araç Sigortası</option><option>Araç Muayenesi</option><option>Vergi Ödemesi</option><option>Araç Arızası</option><option>Genel</option></select></div>
 <div class="field"><label>Ödeme listesi</label><select name="paymentGroup"><option value="general">Genel Ödenecekler</option><option value="office">Ofis Ödemeleri</option><option value="social">Sosyal Medya Ödemeleri (Ofis altı)</option></select></div>
 <div class="field"><label>Tutar (₺)</label><input name="amount" type="number" min="0.01" step="0.01" required placeholder="0,00"></div>
 <div class="field"><label>Son ödeme tarihi</label><input name="dueDate" type="date" required></div>
 <div class="field"><label>Tekrarlama</label><select name="repeat" onchange="tvxPaymentDateMode()"><option value="none">Tek seferlik</option><option value="monthly">Her ay</option><option value="yearly">Her yıl</option><option value="indefinite">Süresiz (son tarih yok)</option></select></div>
 <div class="field"><label>Not</label><input name="note" placeholder="İsteğe bağlı açıklama"></div></div><button class="btn gold" type="submit">Ödemeyi kaydet</button></form></div>
 <div class="tvx-payment-columns"><section class="panel tvx-payment-column"><h2 class="tvx-payment-title-general">Ödenecekler</h2>${list(general,'Son ödeme tarihi olan genel ödeme yok.')}</section>
 <section class="panel tvx-payment-column"><h2 class="tvx-payment-title-office">Ofis Ödemeleri</h2>${list(office,'Ofis ödemesi bulunmuyor.')}</section></div>
 <div class="tvx-payment-lower"><section class="panel tvx-payment-column"><h2 class="tvx-payment-title-social">Sosyal Medya Ödemeleri</h2>${list(social,'Sosyal medya ödemesi bulunmuyor.')}</section>
 <section class="panel tvx-payment-column"><h2 class="tvx-payment-title-indefinite">Süresiz Ödemeler</h2>${list(indefinite,'Süresiz ödeme kaydı yok.')}</section></div>
 <h2>Ödenenler</h2><div class="list">${paidRows||'<div class="empty">Henüz ödenmiş kayıt yok.</div>'}</div>`;
}
const tvxRenderWithPayments=render;
render=function(){tvxRenderWithPayments();if(page==='Yaklaşan Ödemeler')tvxRenderUpcomingPayments();};
function tvxOpenOutlook(){
 const email=String(db.settings?.outlookEmail||'').trim();
 // Android'de yüklü Microsoft Outlook uygulamasını doğrudan aç; uygulama yoksa Play Store'a yönlendir.
 if(window.TermovexNative?.openOutlookApp){TermovexNative.openOutlookApp(email);return;}
 window.location.href=email?'mailto:'+encodeURIComponent(email):'https://outlook.office.com/mail/';
}
function tvxSaveOutlookSettings(e){
 e.preventDefault();const f=e.currentTarget||e.target;db.settings=db.settings||{};db.settings.outlookEmail=String(f.elements.outlookEmail?.value||'').trim();localStorage.setItem('tvpro_db',JSON.stringify(db));alert('Outlook hesabı bilgisi kaydedildi. Outlook düğmesi Microsoft oturum açma ekranını açar.');render();
}
const tvxNavBeforeSettingsLabel=nav;
nav=function(){tvxNavBeforeSettingsLabel();const t=document.getElementById('tabs');if(t)[...t.querySelectorAll('button')].forEach(b=>{if(b.textContent.trim()==='Yedekleme')b.textContent='Ayarlar'});};
const tvxRenderBeforeSettingsExtras=render;
render=function(){
 tvxRenderBeforeSettingsExtras();
 if(page==='Yedekleme'){
  const app=document.getElementById('app');
  if(app&&!app.querySelector('.tvx-settings-personnel-card')){
   const panel=document.createElement('details');panel.className='tvx-settings-personnel-card';panel.id='tvxPersonnelDetails';
   const wasOpen=localStorage.getItem('tvx_personnel_settings_open')==='1';if(wasOpen)panel.open=true;
   panel.innerHTML=`<summary class="tvx-settings-personnel-summary"><span>🔐 Personel Yetki ve Ata</span><small>${(db.staff||[]).length} personel · Aç / Kapat</small></summary><div class="tvx-settings-personnel-content"><p class="muted">Usta hesapları, giriş şifreleri, bölüm ve işlem izinleri ile telefon-tablet internet bağlantısı bu Ayarlar bölümünden yönetilir.</p>${tvxStaffAccessPanelHtml()}${tvxInternetSyncPanelHtml()}<div class="tvx-sync-guide"><h3>Telefon ve tablet bağlantısı</h3><p class="muted">Ana cihazda işletme bağlantı kodunu oluşturup personel cihazına güvenli şekilde aktarın. Her iki cihazda aynı HTTPS sunucu adresi ve bağlantı kodu kayıtlı olmalı. Ardından “Şimdi internet üzerinden senkronize et” düğmesini iki cihazda da kullanın. Aynı Wi-Fi ağı gerekmez. Senkronizasyon manuel başlatılır.</p><p class="muted">Güvenlik: bağlantı kodu tam işletme verisine erişim sağlar. Yalnızca güvendiğiniz personele verin. Düzenli olarak ayrıca JSON yedeği alın.</p></div></div>`;
   panel.addEventListener('toggle',()=>localStorage.setItem('tvx_personnel_settings_open',panel.open?'1':'0'));
   app.appendChild(panel);
  }
 }
};

