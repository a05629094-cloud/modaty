(function(){
  "use strict";
  var MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var PAGE=document.body.getAttribute("data-page")||"home";
  var PAGES={mods:{t:"مودات (أدونات)",s:"أدونات بتضيف موبات وأدوات وميكانيكا جديدة."},
             skins:{t:"اسكنات",s:"باقات سكنات .mcpack بتتفعّل من بروفايلك."},
             maps:{t:"مابات وعوالم",s:"خرايط وعوالم .mcworld تستوردها وتلعب فيها."},
             packs:{t:"ريسورس باك وشيدرز",s:"تكسشر وواجهات وشيدرز بتغيّر شكل اللعبة."}};
  var STEPS={
    addon:["نزّل الملف من زر <b>تحميل</b>.",
           "لما التنزيل يخلص، افتحه من الإشعار أو من <b>Files ← Downloads</b>.",
           "ماين كرافت هيفتح لوحده ويقول <b>Import</b> — دوس عليه.",
           "ادخل العالم: <b>Edit World ← Behavior Packs</b> و<b>Resource Packs</b> وفعّل المود.",
           "لو المود محتاج أدون تاني، نزّله وفعّله الأول قبل ما تلعب."],
    pack:["نزّل الملف من زر <b>تحميل</b>.",
          "افتحه من التنزيلات — ماين كرافت هيستورده.",
          "من جوه اللعبة: <b>Settings ← Global Resources</b> وفعّله (أو من إعدادات العالم)."],
    shader:["نزّل ملف الشيدر من زر <b>تحميل</b>.",
            "افتحه واستورده — الشيدرز على بيدروك بتتعبّر <b>Resource Pack</b>.",
            "من جوه اللعبة: <b>Settings ← Global Resources</b> وفعّله.",
            "لو Vibrant Visuals مقفول، فعّله من إعدادات الفيديو عشان الشيدر يبان."],
    world:["نزّل ملف العالم (.mcworld) من زر <b>تحميل</b>.",
           "افتحه — ماين كرافت هيستورد العالم.",
           "من قائمة <b>Worlds</b> اختار العالم والعب."],
    skin:["نزّل ملف باقة السكنات من زر <b>تحميل</b>.",
          "افتحه — ماين كرافت هيستورد الباقة.",
          "من <b>Profile ← Skins</b> اختار السكن اللي تحبه."]
  };

  var state={q:"",cat:"الكل",ver:"",mine:"",arabic:false,sort:"dl",favsOnly:false};
  var ALL=[], grid=document.getElementById("grid");
  var PUB={};            /* التعليقات المنشورة من reviews.json */
  var LATEST=[];
  var NEW_CUTOFF=(function(){try{return new Date(Date.now()-30*864e5).toISOString().slice(0,10);}catch(e){return "2026-01-01";}})();

  /* ===== المفضلة ===== */
  var FAV_KEY="modaty_favs_v1";
  var FAVS=load(FAV_KEY,[]);
  if(!Array.isArray(FAVS)) FAVS=[];
  FAVS=FAVS.filter(function(x){return typeof x==="string";});
  function load(k,dflt){try{var v=JSON.parse(localStorage.getItem(k));return v==null?dflt:v;}catch(e){return dflt;}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}

  /* ===== تقييمي وتعليقي (على الجهاز) ===== */
  var MY_KEY="modaty_myreview_v1";
  var MY=load(MY_KEY,{});
  if(!MY||typeof MY!=="object"||Array.isArray(MY)) MY={};
  var OLD_RAT=load("modaty_ratings_v1",{});   /* تقييمات النجمة القديمة */
  if(OLD_RAT&&typeof OLD_RAT==="object"){
    Object.keys(OLD_RAT).forEach(function(s){
      var r=OLD_RAT[s];
      if(typeof r==="number"&&r>=1&&r<=5&&!MY[s]) MY[s]={r:r,n:"",t:"",d:""};
    });
  }
  function myReview(slug){var v=MY[slug];return (v&&typeof v==="object")?v:null;}
  function myStars(slug){var v=myReview(slug);return (v&&v.r>=1&&v.r<=5)?v.r:0;}

  /* ===== تنبيه التحديثات ===== */
  var SEEN_KEY="modaty_seen_v2";
  var SEEN=load(SEEN_KEY,null);
  var UPDATED=[];   /* {m, oldVer, oldDate} */
  var ADDEDNEW=[];

  var HEART='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.7c-.3 0-.6-.1-.8-.3C7.1 17 3 13.5 3 9.4 3 6.5 5.2 4.3 8 4.3c1.6 0 3.1.7 4 1.9 1-1.2 2.4-1.9 4-1.9 2.8 0 5 2.2 5 5.1 0 4.1-4.1 7.6-8.2 11-.2.2-.5.3-.8.3z"/></svg>';

  /* ===== أدوات نص وبحث ===== */
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function arDigits(s){return String(s||"").replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[\u06F0-\u06F9]/g,function(c){return String(c.charCodeAt(0)-0x06F0);});}
  function norm(s){
    s=arDigits(String(s==null?"":s)).toLowerCase();
    s=s.replace(/[\u064B-\u0652\u0670\u0640]/g,"");        /* تشكيل وتطويل */
    s=s.replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي");
    s=s.replace(/[^\w\u0621-\u064A0-9 ]/g," ");
    s=s.replace(/\s+/g," ").trim();
    return s.split(" ").map(function(w){return w.replace(/^ال(?=.{2,})/,"");}).join(" ");
  }
  /* كلمات عربية → كلمات إنجليزية والعكس، عشان البحث بالعربي يلاقي أسماء إنجليزية */
  var SYN={
    "تنين":["dragon"],"دراجون":["dragon"],"دراغون":["dragon"],
    "سلاح":["gun","weapon","tacz"],"اسلحه":["gun","weapon","tacz"],"بندقيه":["gun","weapon"],"مسدس":["gun"],
    "سيف":["sword"],"قتال":["pvp","fight","weapon"],
    "اثاث":["furniture"],"رعب":["horror","stalker","scary"],"مرعب":["horror","stalker"],
    "زومبي":["zombie"],"بوكيمون":["pokemon"],"سكن":["skin"],"سكنات":["skin"],"بدله":["skin"],
    "شيدر":["shader"],"شيدرز":["shader"],"باك":["pack","texture"],"تكسشر":["texture","pack"],"تكتشر":["texture"],
    "عالم":["world","map"],"خريطه":["map","world"],"ماب":["map"],"مابات":["map","world"],
    "رؤيه ليليه":["night vision","fullbright"],"فل برايت":["fullbright","night vision"],"ضلمه":["night","dark"],
    "اكس راي":["x-ray","xray","glow"],"رمضان":["ramadan"],"عربي":["arabic"],"ترجمه":["translation","arabic"],
    "فيلاجر":["villager"],"قريه":["village"],"ادوات":["tool"],"تعدين":["mining","vein","ore"],
    "خامات":["ore","mining"],"اضاءه":["light","shader","glow","bright"],"ميه":["water"],"شمس":["sun","solar"],
    "اداء":["fps","performance","optimizer","boost"],"فريمات":["fps","boost"],"تحسين":["optimizer","boost"],
    "كلاب":["dog"],"حيوانات":["dog","mob"],"موب":["mob"],"موبات":["mob"],
    "باركور":["parkour"],"سباق":["race"],"بفب":["pvp"],"نجاه":["survive","survival"],
    "واجهه":["ui"],"جو":["sky","fog"],"ليل":["night"],"كهوف":["cave"],"انمي":["anime"],
    "ميمز":["meme"],"حظ":["lucky"],"غنائم":["loot","lucky"],"رركوب":["ride"]
  };
  var SYN_KEYS=Object.keys(SYN);
  function altFor(tok){
    var out=[tok];
    if(SYN[tok]) out=out.concat(SYN[tok]);
    for(var i=0;i<SYN_KEYS.length;i++){
      var k=SYN_KEYS[i];
      if(k!==tok&&(k.indexOf(tok)===0||tok.indexOf(k)===0)&&Math.min(k.length,tok.length)>=3) out=out.concat([k],SYN[k]);
    }
    return out;
  }
  function haystack(m){
    if(m._hay) return m._hay;
    var parts=[m.name,m.desc,m.what,m.needs,m.cat,m.type,m.slug,m.ver].concat(m.tags||[]);
    m._hay=norm(parts.join(" "));
    return m._hay;
  }
  function searchHit(m,q){
    if(!q) return true;
    var hay=haystack(m);
    return q.split(" ").every(function(w){
      if(!w) return true;
      var alts=altFor(w);
      for(var i=0;i<alts.length;i++){ if(hay.indexOf(norm(alts[i]))!==-1) return true; }
      return false;
    });
  }

  /* ===== أرقام وإصدارات ===== */
  function numDownloads(s){s=(s||"").replace(/,/g,"").trim();var m=s.match(/^([\d.]+)\s*([KM]?)/);if(!m)return 0;var v=parseFloat(m[1]);if(m[2]==="M")v*=1e6;else if(m[2]==="K")v*=1e3;return v;}
  function fmtDownloads(s){return s?s.replace(/K$/," ألف").replace(/M$/," مليون"):"";}
  function fmtDate(iso){if(!iso)return"";var d=new Date(iso+"T00:00:00Z");return isNaN(d)?iso:MONTHS[d.getUTCMonth()]+" "+d.getUTCFullYear();}
  function verNum(v){var p=String(v||"").split(".").map(function(x){return parseInt(x,10)||0;});while(p.length<3)p.push(0);return p[0]*1e6+p[1]*1e3+p[2];}
  function isShader(m){return m.typeKey==="shader"||m.cat==="شيدرز";}
  function stepsOf(m){return (STEPS[m.typeKey]||STEPS.addon).length;}

  /* ===== التوافق: شغالة مع بعض ===== */
  function family(m){
    if(isShader(m)) return "shader";
    return m.typeKey||"addon";
  }
  function pairVerdict(a,b){
    var fa=family(a), fb=family(b);
    if(fa==="shader"&&fb==="shader") return {ok:false,why:"شيدرين مع بعض — واحد بس بيشتغل في نفس الوقت، اختار واحد."};
    if(fa==="world"&&fb==="world") return {ok:false,why:"عالمين — كل عالم بيتفتح لوحده، مش هتلعب الاتنين مع بعض."};
    if(fa==="pack"&&fb==="pack") return {ok:"maybe",why:"باكين ريسورس — لو الاتنين بيغيّروا نفس الحاجة (واجهة/تكسشر) ممكن واحد يغطّي التاني."};
    if(fa==="addon"&&fb==="addon") return {ok:true,why:"أدونين — عادةً بيشتغلوا مع بعض لو كل واحد بيضيف حاجة مختلفة."};
    return {ok:true,why:"نوعين مختلفين — مفيش تعارض بينهم."};
  }
  function compatWith(m,list){
    var ok=[],maybe=[],bad=[];
    list.forEach(function(o){
      if(o.slug===m.slug) return;
      var v=pairVerdict(m,o);
      if(v.ok===true) ok.push(o); else if(v.ok==="maybe") maybe.push(o); else bad.push({m:o,why:v.why});
    });
    return {ok:ok,maybe:maybe,bad:bad};
  }
  function bundleVerdict(){
    var items=state.bundle.map(byId).filter(Boolean), bad=[];
    for(var i=0;i<items.length;i++)for(var j=i+1;j<items.length;j++){
      var v=pairVerdict(items[i],items[j]);
      if(v.ok===false) bad.push({a:items[i],b:items[j],why:v.why});
    }
    return {items:items,bad:bad};
  }
  function byId(slug){for(var i=0;i<ALL.length;i++) if(ALL[i].slug===slug) return ALL[i];return null;}

  /* ===== الطقم ===== */
  var BUNDLE_KEY="modaty_bundle_v1";
  state.bundle=(load(BUNDLE_KEY,[])||[]).filter(function(x){return typeof x==="string";});
  function saveBundle(){save(BUNDLE_KEY,state.bundle);}
  function inBundle(slug){return state.bundle.indexOf(slug)!==-1;}
  function toggleBundle(slug){
    var i=state.bundle.indexOf(slug);
    if(i===-1) state.bundle.push(slug); else state.bundle.splice(i,1);
    saveBundle(); renderBundleBar(); syncBundleBtns();
  }
  /* ===== تقييمات منشورة ===== */
  function pubList(slug){var a=PUB[slug];return Array.isArray(a)?a:[];}
  function pubAvg(slug){
    var a=pubList(slug); if(!a.length) return null;
    var s=0,c=0;
    a.forEach(function(r){var v=parseFloat(r.r);if(v>=1&&v<=5){s+=v;c++;}});
    if(!c) return null;
    return {avg:Math.round((s/c)*10)/10,n:c};
  }
  function starsHTML(slug,cls){
    var r=myStars(slug),out="";
    for(var i=1;i<=5;i++){
      out+='<button class="star'+(i<=r?" on":"")+'" data-rate="'+esc(slug)+'" data-star="'+i+'" aria-label="'+i+' من 5" title="'+i+' من 5">★</button>';
    }
    return '<span class="rate'+(cls?" "+cls:"")+'" role="group" aria-label="تقييمك">'+out+'</span>';
  }
  function pubBadgeHTML(slug){
    var p=pubAvg(slug);
    if(!p) return "";
    return '<span class="pubbadge" title="متوسط تقييمات منشورة">★ '+p.avg+' <small>('+p.n+')</small></span>';
  }
  function setRating(slug,n){
    var cur=myReview(slug)||{n:"",t:"",d:""};
    if(cur.r===n){cur.r=0;} else {cur.r=n;}
    if(!cur.r&&!cur.t&&!cur.n) delete MY[slug]; else MY[slug]=cur;
    save(MY_KEY,MY);
    render();
    refreshModalRating(slug);
  }
  function refreshModalRating(slug){
    var box=document.getElementById("rateBox");
    if(box&&box.getAttribute("data-slug")===slug) box.innerHTML=rateBoxInner(slug);
    var list=document.getElementById("revList");
    if(list&&list.getAttribute("data-slug")===slug) list.innerHTML=revListInner(slug);
  }
  function rateBoxInner(slug){
    var r=myStars(slug);
    return '<div class="rate-head"><b>تقييمك للمود</b>'+starsHTML(slug,"big")+'</div>'
      +'<div class="rtext">'+(r?("قيّمت "+r+" من 5 — دوس نجمة تانية تغيّره"):"دوس على النجمة اللي تستاهلها")+'</div>';
  }
  function revListInner(slug){
    var a=pubList(slug),mine=myReview(slug),p=pubAvg(slug),h="";
    if(p) h+='<div class="rev-avg"><b>★ '+p.avg+'</b><span>من '+p.n+' تقييم منشور</span></div>';
    if(a.length){
      h+='<ul class="rev-items">'+a.slice(0,12).map(function(r){
        return '<li><div class="rev-top"><b>'+esc(r.n||"لاعب")+'</b>'
          +'<span class="rev-stars">'+'★'.repeat(Math.max(0,Math.min(5,parseInt(r.r,10)||0)))+'</span>'
          +'<span class="rev-date">'+esc(r.d||"")+(r.v?' · '+esc(r.v):'')+'</span></div>'
          +(r.t?'<p>'+esc(r.t)+'</p>':'')+'</li>';
      }).join("")+'</ul>';
    } else {
      h+='<div class="rev-empty">لسه مفيش تعليق منشور على المود ده. لو جرّبته، اكتب تقييمك تحت.</div>';
    }
    if(mine&&(mine.t||mine.r)){
      h+='<div class="rev-mine"><div class="rev-top"><b>تقييمك'+(mine.n?" ("+esc(mine.n)+")":"")+'</b>'
        +'<span class="rev-stars">'+'★'.repeat(Math.max(0,Math.min(5,parseInt(mine.r,10)||0)))+'</span>'
        +'<span class="rev-date">محفوظ على جهازك</span></div>'
        +(mine.t?'<p>'+esc(mine.t)+'</p>':'')+'</div>';
    }
    return h;
  }

  /* ===== كلمات مقترحة للبحث ===== */
  function topWords(n){
    var counts={},list=pageItems();
    list.forEach(function(m){(m.tags||[]).forEach(function(t){counts[t]=(counts[t]||0)+1;});});
    var words=Object.keys(counts).filter(function(w){
      return list.some(function(m){return searchHit(m,norm(w));});
    }).sort(function(a,b){return counts[b]-counts[a];});
    return words.slice(0,n||5);
  }

  /* ===== كروت ===== */
  function cardHTML(m){
    var square=(m.typeKey==="pack"||m.typeKey==="shader"||m.typeKey==="skin");
    var img=m.img?('<img loading="lazy" decoding="async" src="'+esc(m.img)+'" alt="'+esc(m.name)+'" onerror="this.style.display=\'none\'">'):"";
    var isUpd=UPDATED.some(function(u){return u.m.slug===m.slug;});
    var badge=isUpd?'<span class="tbadge updb">اتحدّث</span>':'<span class="tbadge">'+esc(m.type)+'</span>';
    return '<div class="card" data-slug="'+esc(m.slug)+'" role="button" tabindex="0" aria-label="'+esc(m.name)+'">'
      +'<div class="thumb'+(square?' square':'')+'">'+img+badge
      +'<button class="fav'+(isFav(m.slug)?' on':'')+'" data-fav="'+esc(m.slug)+'" aria-pressed="'+(isFav(m.slug)?'true':'false')+'" aria-label="'+favLabel(m.slug)+'" title="'+favLabel(m.slug)+'">'+HEART+'</button></div>'
      +'<div class="cbody"><h3 class="cname">'+esc(m.name)+'</h3><p class="cdesc">'+esc(m.desc)+'</p>'
      +'<div class="meta"><span class="tag ver'+(m.ver?'':' unknown')+'"'+(m.ver?'':' title="مش معروف يشغل على أي نسخة"')+'>'+(m.ver?esc(m.ver):'نسخته مش معروفة')+'</span><span class="tag">'+esc(m.size)+' ميجا</span>'
      +'<span class="tag steps" title="خطوات التركيب">'+stepsOf(m)+' خطوات</span>'+pubBadgeHTML(m.slug)+starsHTML(m.slug)+'</div>'
      +'<div class="cfoot"><span class="dl">تحميل <b>'+esc(fmtDownloads(m.downloads))+'</b></span>'
      +'<a class="get" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">تحميل</a></div></div></div>';
  }
  function latestCard(m){
    var square=(m.typeKey==="pack"||m.typeKey==="shader"||m.typeKey==="skin");
    var img=m.img?('<img loading="lazy" decoding="async" src="'+esc(m.img)+'" alt="'+esc(m.name)+'" onerror="this.style.display=\'none\'">'):"";
    var isNew=(m.updated||"")>=NEW_CUTOFF;
    return '<div class="card latest-card" data-slug="'+esc(m.slug)+'" role="button" tabindex="0" aria-label="'+esc(m.name)+'">'
      +'<div class="thumb'+(square?' square':'')+'">'+img
      +(isNew?'<span class="tbadge newb">جديد</span>':'<span class="tbadge">'+esc(m.type)+'</span>')+'</div>'
      +'<div class="lbody"><b>'+esc(m.name)+'</b><span>'+esc(m.type)+' · '+esc(m.ver)+'</span></div></div>';
  }
  function buildLatest(){
    var sec=document.getElementById("latest"), strip=document.getElementById("latestStrip");
    if(!sec||!strip) return;
    var newest=ALL.slice().sort(function(a,b){return (b.updated||"").localeCompare(a.updated||"");}).slice(0,8);
    LATEST=newest.map(function(m){return m.slug;});
    strip.innerHTML=newest.map(latestCard).join("");
    sec.hidden=false;
  }
  function isFav(slug){return FAVS.indexOf(slug)!==-1;}
  function favLabel(slug){return isFav(slug)?"شيل من المفضلة":"أضف للمفضلة";}
  function favBtnHTML(slug){return isFav(slug)?(HEART+" في المفضلة"):"+ أضف للمفضلة";}
  function toggleFav(slug){
    var i=FAVS.indexOf(slug);
    if(i===-1) FAVS.push(slug); else FAVS.splice(i,1);
    save(FAV_KEY,FAVS); render(); syncFavUI();
  }
  function syncFavUI(){
    var c=document.getElementById("favCount"); if(c) c.textContent=FAVS.length;
    var b=document.querySelector(".chip.fav-chip"); if(b) b.setAttribute("aria-pressed",state.favsOnly?"true":"false");
    var s=document.getElementById("favBtn2");
    if(s){var sl=s.getAttribute("data-slug"); if(sl){s.innerHTML=favBtnHTML(sl);s.setAttribute("aria-pressed",isFav(sl)?"true":"false");s.className="alt fav-toggle"+(isFav(sl)?" on":"");}}
  }
  function syncBundleBtns(){
    var b=document.getElementById("bundleBtn2");
    if(b){var sl=b.getAttribute("data-slug");if(sl){b.textContent=inBundle(sl)?"✓ في طقمك":"+ ضيفه للطقم";b.className="alt bundle-toggle"+(inBundle(sl)?" on":"");}}
    var r=document.getElementById("bundleBtn3");
    if(r){var s2=r.getAttribute("data-slug");if(s2){r.textContent=inBundle(s2)?"✓ في طقمك":"+ للطقم";r.className="mini-b"+(inBundle(s2)?" on":"");}}
  }
  function syncFilterUI(){
    [].forEach.call(document.querySelectorAll(".chip[data-cat]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-cat")===state.cat);});
    var vsel=document.getElementById("verSel"); if(vsel) vsel.value=state.ver;
    var msel=document.getElementById("mineSel"); if(msel) msel.value=state.mine;
    var mb=document.getElementById("mineBtn"); if(mb) mb.setAttribute("aria-pressed",!!state.mine);
    var ab=document.getElementById("arabicBtn"); if(ab) ab.setAttribute("aria-pressed",state.arabic);
  }
  function pageItems(){return PAGE==="home"?ALL:ALL.filter(function(m){return m.pageKey===PAGE;});}
  function passes(m){
    if(state.cat!=="الكل"&&m.cat!==state.cat) return false;
    if(state.ver&&m.ver!==state.ver) return false;
    if(state.mine){ if(!m.ver) return false; if(verNum(m.ver)>verNum(state.mine)) return false; }
    if(state.arabic&&!m.arabic) return false;
    return true;
  }
  function sorted(list){
    var s=list.slice();
    if(state.sort==="dl") s.sort(function(a,b){return numDownloads(b.downloads)-numDownloads(a.downloads);});
    else if(state.sort==="new") s.sort(function(a,b){return (b.updated||"").localeCompare(a.updated||"");});
    else s.sort(function(a,b){return a.name.localeCompare(b.name,"en");});
    return s;
  }
  function render(){
    var q=norm(state.q);
    var base=state.favsOnly?ALL.filter(function(m){return isFav(m.slug);}):pageItems();
    var list=sorted(base.filter(function(m){return (state.favsOnly||passes(m))&&searchHit(m,q);}));
    if(PAGE==="home"&&!state.favsOnly&&!q){
      list=list.filter(function(m){return LATEST.indexOf(m.slug)===-1;}).slice(0,12);
    }
    grid.innerHTML=list.map(cardHTML).join("");
    var em=document.getElementById("empty");
    if(em){
      if(list.length===0){
        em.hidden=false;
        if(state.favsOnly){
          em.innerHTML="لسه مفيش مودات في المفضلة. دوس على القلب اللي على أي مود تحبه، وهتلاقيه هنا وهيفضل محفوظ بعد ما تقفل التطبيق.";
        } else if(q){
          em.innerHTML='<b>مفيش نتايج لـ«'+esc(state.q)+'».</b><div class="sugg">جرّب كلمة زي: '
            +topWords(6).map(function(w){
              return '<button class="mini-b" data-try="'+esc(w)+'">'+esc(w)+'</button>';
            }).join(" ")+'</div>';
        } else if(state.mine){
          em.innerHTML="مفيش مودات متسجلة على إصدار <b>"+esc(state.mine)+"</b> أو أقدم. جرّب إصدار أعلى أو شيل الفلتر.";
        } else {
          em.innerHTML="مفيش حاجة بالشروط دي. جرّب تشيل فلتر.";
        }
      } else em.hidden=true;
    }
    var note=document.getElementById("verNote");
    if(note){
      if(state.mine){
        var unk=base.filter(function(m){return !m.ver&&searchHit(m,q);}).length;
        note.hidden=false;
        note.innerHTML="بتشوف المودات اللي اتعملت على إصدار <b>"+esc(state.mine)+"</b> أو أقدم — دي اللي بتشتغل عادةً على نسختك. ("+list.length+" مود)"
          +(unk?(" وفيه <b>"+unk+"</b> مود نسختهم مش معروفة، فمش بقولك إنهم شغالين على نسختك — دول بيظهروا لما تشيل الفلتر."):"");
      } else note.hidden=true;
    }
    syncFavUI(); syncBundleBtns(); renderBundleBar();
  }
  function buildControls(){
    var items=pageItems();
    var cats=[]; items.forEach(function(m){if(cats.indexOf(m.cat)===-1)cats.push(m.cat);});
    var counts={}; items.forEach(function(m){counts[m.cat]=(counts[m.cat]||0)+1;});
    var favChip='<button class="chip fav-chip" data-favfilter="1" aria-pressed="'+(state.favsOnly?'true':'false')+'">'+HEART+'<span>المفضلة</span> <small id="favCount">'+FAVS.length+'</small></button>';
    var fb=document.getElementById("favbar");
    if(fb) fb.innerHTML=favChip;
    var cw=document.getElementById("cats");
    if(cw){
      cw.innerHTML=(fb?"":favChip)
        +[["الكل",items.length]].concat(cats.map(function(c){return [c,counts[c]];})).map(function(p){
        return '<button class="chip" data-cat="'+esc(p[0])+'" aria-pressed="'+(p[0]===state.cat)+'">'+esc(p[0])+' <small>'+p[1]+'</small></button>';
      }).join("");
    }
    var uniq={}; items.forEach(function(m){if(m.ver)uniq[m.ver]=1;});
    var vs=Object.keys(uniq).sort(function(a,b){return verNum(b)-verNum(a);});
    var vsel=document.getElementById("verSel");
    if(vsel){
      var vcount={}; items.forEach(function(m){if(m.ver)vcount[m.ver]=(vcount[m.ver]||0)+1;});
      vsel.innerHTML='<option value="">كل الإصدارات</option>'+vs.map(function(v){
        return '<option value="'+esc(v)+'">'+esc(v)+' ('+(vcount[v]||0)+')</option>';
      }).join("");
      vsel.value=state.ver;
    }
    /* فلتر «إصداري» + ملاحظة النتائج */
    var filters=document.querySelector(".filters");
    if(filters&&!document.getElementById("mineSel")){
      var grp=document.createElement("div");
      grp.className="fgroup mine-grp";
      grp.innerHTML='<span class="flabel">شغال على نسختك</span><select class="fsel" id="mineSel" aria-label="شغال على نسختك من ماين كرافت">'
        +'<option value="">اختار نسختك</option>'+vs.map(function(v){return '<option value="'+esc(v)+'">'+esc(v)+'</option>';}).join("")
        +'</select>';
      filters.appendChild(grp);
      var sel=document.getElementById("mineSel");
      sel.value=state.mine;
      sel.addEventListener("change",function(e){
        state.mine=e.target.value; state.favsOnly=false; syncFilterUI(); render();
      });
      var vn=document.createElement("div");
      vn.className="vernote"; vn.id="verNote"; vn.hidden=true;
      filters.parentNode.insertBefore(vn,filters.nextSibling);
    }
    var ab=document.getElementById("arabicBtn");
    if(ab) ab.setAttribute("aria-pressed",state.arabic);
  }
  /* ===== لافتة التحديثات ===== */
  function todayISO(){try{return new Date().toISOString().slice(0,10);}catch(e){return "";}}
  function detectUpdates(){
    UPDATED=[]; ADDEDNEW=[];
    var hadSnapshot=!!SEEN;
    ALL.forEach(function(m){
      var prev=SEEN&&SEEN[m.slug];
      if(prev&&typeof prev==="object"){
        if((prev.v&&prev.v!==m.ver)||(prev.u&&prev.u!==m.updated)){
          UPDATED.push({m:m,oldVer:prev.v||"",oldDate:prev.u||""});
        }
      } else if(hadSnapshot&&(m.added||"")>((SEEN&&SEEN.__added)||"")){
        ADDEDNEW.push(m);
      }
    });
    UPDATED.sort(function(a,b){return (b.m.updated||"").localeCompare(a.m.updated||"");});
  }
  function saveSnapshot(){
    var snap={__added:todayISO()};
    ALL.forEach(function(m){snap[m.slug]={v:m.ver,u:m.updated||""};});
    SEEN=snap; save(SEEN_KEY,snap);
  }
  function buildUpdateBanner(){
    if(!UPDATED.length&&!ADDEDNEW.length) return;
    if(document.getElementById("updbar")) return;
    var bar=document.createElement("div");
    bar.className="updbar"; bar.id="updbar";
    var txt;
    if(UPDATED.length&&ADDEDNEW.length) txt="<b>"+UPDATED.length+"</b> مود اتحدّث و<b>"+ADDEDNEW.length+"</b> جديد من آخر زيارة";
    else if(UPDATED.length) txt="<b>"+UPDATED.length+"</b> مود اتحدّث لنسخة جديدة من آخر زيارة";
    else txt="<b>"+ADDEDNEW.length+"</b> مود جديد ضفناه من آخر زيارة";
    bar.innerHTML='<span class="upd-ico">↑</span><span class="upd-txt">'+txt+'</span>'
      +'<button class="upd-btn" id="updShow">شوف إيه اللي اتغيّر</button>'
      +'<button class="upd-x" id="updClose" aria-label="إغلاق">✕</button>';
    var main=document.querySelector("main.wrap");
    if(main) main.insertBefore(bar,main.firstChild); else document.body.insertBefore(bar,document.body.firstChild);
    document.getElementById("updClose").onclick=function(){bar.remove();};
    document.getElementById("updShow").onclick=openUpdatesSheet;
  }
  function openUpdatesSheet(){
    var h='<button class="close" id="closeBtn" aria-label="إغلاق">✕</button><div class="sheet-body">'
      +'<h2 id="mTitle">إيه اللي اتغيّر</h2>'
      +'<div class="sub">مقارنة بنسخة آخر زيارة من نفس الجهاز</div>';
    if(UPDATED.length){
      h+='<div class="note"><b>مودات اتحدّثت</b><ul class="upd-list">'+UPDATED.map(function(u){
        return '<li><b>'+esc(u.m.name)+'</b><span class="verflow">'+esc(u.oldVer||"؟")+' <i>→</i> '+esc(u.m.ver)+'</span>'
          +'<a class="mini-b" href="'+esc(u.m.url)+'" target="_blank" rel="noopener noreferrer">حمّل الجديدة</a></li>';
      }).join("")+'</ul></div>';
    }
    if(ADDEDNEW.length){
      h+='<div class="note"><b>مودات جديدة</b><ul class="upd-list">'+ADDEDNEW.map(function(m){
        return '<li><b>'+esc(m.name)+'</b><span class="verflow">'+esc(m.ver)+'</span>'
          +'<button class="mini-b" data-open="'+esc(m.slug)+'">شوفه</button></li>';
      }).join("")+'</ul></div>';
    }
    h+='<div class="note small">التنبيه بيقارن بنسخة آخر زيارة محفوظة على جهازك — لو فتحت الموقع من جهاز تاني أو مسحت بيانات المتصفح، المقارنة بتبدأ من جديد.</div>'
      +'<div class="actions"><button class="alt" id="closeBtn2">تمام</button></div></div>';
    var sheet=document.getElementById("sheet");
    sheet.innerHTML=h;
    document.getElementById("overlay").classList.add("open");
    document.body.style.overflow="hidden";
    document.getElementById("closeBtn").onclick=closeMod;
    document.getElementById("closeBtn2").onclick=closeMod;
    [].forEach.call(sheet.querySelectorAll("[data-open]"),function(b){
      b.onclick=function(){openMod(b.getAttribute("data-open"));};
    });
  }

  /* ===== بار الطقم ===== */
  function renderBundleBar(){
    var host=document.getElementById("bundlebar");
    if(!host){
      host=document.createElement("div");
      host.className="bundlebar"; host.id="bundlebar"; host.hidden=true;
      var main=document.querySelector("main.wrap");
      var anchor=document.getElementById("grid");
      if(main&&anchor) main.insertBefore(host,anchor); else if(main) main.appendChild(host);
      else return;
    }
    var v=bundleVerdict();
    if(!v.items.length){host.hidden=true;host.innerHTML="";return;}
    host.hidden=false;
    var bad=v.bad.length;
    host.innerHTML='<span class="bb-count">طقمك: <b>'+v.items.length+'</b></span>'
      +'<span class="bb-state '+(bad?"bad":"good")+'">'+(bad?(bad+" تعارض"):"متوافقين")+'</span>'
      +'<button class="bb-btn" id="bbOpen">شوف الطقم</button>'
      +'<button class="bb-x" id="bbClear" aria-label="فضّي الطقم" title="فضّي الطقم">✕</button>';
    document.getElementById("bbOpen").onclick=openBundleSheet;
    document.getElementById("bbClear").onclick=function(){state.bundle=[];saveBundle();render();};
  }
  function openBundleSheet(){
    var v=bundleVerdict();
    var h='<button class="close" id="closeBtn" aria-label="إغلاق">✕</button><div class="sheet-body">'
      +'<h2 id="mTitle">طقمك</h2><div class="sub">'+v.items.length+' عنصر — '
      +(v.bad.length?('<b class="bad-t">'+v.bad.length+' تعارض</b>'):'<b class="good-t">مفيش تعارض بينهم</b>')+'</div>';
    if(!v.items.length){
      h+='<div class="note">الطقم فاضي. من أي مود دوس <b>+ ضيفه للطقم</b>، وهنجمعلك اللي بيشتغل مع بعض وتحمّلهم كلهم مرة واحدة.</div>';
    } else {
      h+='<div class="note"><b>اللي في الطقم</b><ul class="upd-list">'+v.items.map(function(m){
        return '<li><b>'+esc(m.name)+'</b><span class="verflow">'+esc(m.type)+' · '+esc(m.ver)+'</span>'
          +'<a class="mini-b" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">تحميل</a>'
          +'<button class="mini-b x" data-unbundle="'+esc(m.slug)+'">شيل</button></li>';
      }).join("")+'</ul></div>';
      if(v.bad.length){
        h+='<div class="note warn"><b>تعارضات</b><ul class="conflicts">'+v.bad.map(function(c){
          return '<li><b>'+esc(c.a.name)+'</b> + <b>'+esc(c.b.name)+'</b><span>'+esc(c.why)+'</span></li>';
        }).join("")+'</ul></div>';
      }
      h+='<div class="note small">التوافق هنا محسوب على نوع كل ملف ومحتواه في الكتالوج (شيدر، باك، أدون، عالم) — مش كل تركيبة متجرّبة على اللعبة. لو حصلت مشكلة، شيل واحد منهم وجرّب تاني.</div>';
      h+='<div class="actions"><button class="get" id="bbDlAll">حمّل الطقم كله</button><button class="alt" id="closeBtn2">رجوع</button></div>';
    }
    var sheet=document.getElementById("sheet");
    sheet.innerHTML=h;
    document.getElementById("overlay").classList.add("open");
    document.body.style.overflow="hidden";
    document.getElementById("closeBtn").onclick=closeMod;
    var c2=document.getElementById("closeBtn2"); if(c2) c2.onclick=closeMod;
    [].forEach.call(sheet.querySelectorAll("[data-unbundle]"),function(b){
      b.onclick=function(){var s=b.getAttribute("data-unbundle");var i=state.bundle.indexOf(s);if(i!==-1)state.bundle.splice(i,1);saveBundle();render();openBundleSheet();};
    });
    var dl=document.getElementById("bbDlAll");
    if(dl) dl.onclick=function(){
      v.items.forEach(function(m,i){setTimeout(function(){window.open(m.url,"_blank");},i*700);});
      setNote("<b>بنجرب نفتح التحميلات كلها.</b> لو المتصفح منع واحدة، افتحها من الطقم لوحدها.");
    };
  }

  /* ===== المود ===== */
  function isAndroid(){ return /android/i.test(navigator.userAgent); }
  function inAppBrowser(){
    var ua=navigator.userAgent||"";
    return isAndroid() && (/; wv\)/.test(ua) || /SHAREit|Instagram|FBAN|FBAV|Line\//i.test(ua));
  }
  function importArg(name){
    var n=(name||"").toLowerCase();
    if(/\.mcaddon$/.test(n)) return "importaddon";
    if(/\.mcpack$/.test(n)) return "importpack";
    if(/\.mctemplate$/.test(n)) return "importtemplate";
    if(/\.mcworld$/.test(n)) return "import";
    return "importaddon";
  }
  function setNote(html){
    var note=document.getElementById("installNote");
    if(note){ note.hidden=false; note.innerHTML=html; }
  }
  function downloadItem(url){
    setNote("<b>الملف بينزل.</b> استنى لحد ما يخلص (هيظهر إشعار التنزيل)، وبعدها دوس <b>افتح في ماين كرافت</b> أو افتحه من <b>Files ← Downloads</b>.");
    window.location.href=url;
  }
  function openInMinecraft(name){
    var path="/storage/emulated/0/Download/"+(name||"");
    var uri="minecraft://?"+importArg(name)+"="+encodeURI(path);
    setNote("بنجرب نفتح ماين كرافت…");
    window.location.href=uri;
    setTimeout(function(){
      if(document.visibilityState==="visible"){
        setNote("لو ماين كرافت قالت <b>Not a valid zip archive</b>: اتأكد إن الملف اللي في Downloads اسمه بالظبط <b>"+(name||"")+"</b> (من غير «(1)»)، وإن <b>Minecraft ← Permissions ← Files and media ← Allow management of all files</b> مفعّلة. <button class=\"alt\" id=\"altImport\" style=\"padding:4px 10px;font-size:13px\">جرّب صيغة تانية</button>");
        var ab=document.getElementById("altImport");
        if(ab) ab.onclick=function(){
          var u2="minecraft://?import="+encodeURI(path);
          setNote("بنجرب الصيغة التانية…");
          window.location.href=u2;
        };
      }
    },1800);
  }
  function compatHTML(m){
    return '<div class="note compat" id="compatBox" data-slug="'+esc(m.slug)+'">'+compatInner(m)+'</div>';
  }
  function shortWhy(a,b){
    var fa=family(a),fb=family(b);
    if(fa==="addon"&&fb==="addon") return "أدون تاني — بيضيف حاجة مختلفة";
    if(fa==="pack"&&fb==="pack") return "باك تاني — ممكن يغطّي عليه لو بيغيّر نفس الحاجة";
    if(fa!==fb) return "نوع مختلف — مفيش تعارض";
    return "متوافق";
  }
  function compatInner(m){
    var cand=ALL.filter(function(o){return o.slug!==m.slug&&(o.cat===m.cat||family(o)===family(m));});
    var c=compatWith(m,cand);
    var pick=c.ok.slice().sort(function(a,b){return numDownloads(b.downloads)-numDownloads(a.downloads);}).slice(0,4);
    var h='<b>شغالة مع بعض</b>';
    if(!pick.length){
      h+='<p class="small">مفيش مودات تانية في نفس القسم دلوقتي. أي مود من نوع مختلف (شيدر + باك + أدون) عادةً بيشتغل مع بعض.</p>';
    } else {
      h+='<p class="small">دول من نفس القسم ومفيش بينهم تعارض في النوع — دوس <b>+ للطقم</b> تجمعهم مع بعض:</p><ul class="compat-list">'
        +pick.map(function(o){
          return '<li><button class="mini-b open-mini" data-open="'+esc(o.slug)+'">'+esc(o.name)+'</button>'
            +'<button class="mini-b'+(inBundle(o.slug)?" on":"")+'" data-addbundle="'+esc(o.slug)+'">'+(inBundle(o.slug)?"✓ في طقمك":"+ للطقم")+'</button>'
            +'<span class="cwhy">'+esc(shortWhy(m,o))+'</span></li>';
        }).join("")+'</ul>';
    }
    if(c.bad.length){
      h+='<div class="warnline"><b>متعارض مع:</b> '+c.bad.slice(0,3).map(function(b){
        return '<span class="cbad">'+esc(b.m.name)+'</span>';
      }).join(" ")+'<div class="small">'+esc(c.bad[0].why)+'</div></div>';
    }
    h+='<p class="small dim">التوافق محسوب على نوع الملف ومحتواه — مش ضمان إن كل حاجة هتشتغل مع بعض جوه اللعبة.</p>';
    return h;
  }
  function reviewsHTML(m){
    return '<div class="note revbox" id="revBox" data-slug="'+esc(m.slug)+'">'
      +'<b>تقييمات وتعليقات</b>'
      +'<div id="revList" data-slug="'+esc(m.slug)+'">'+revListInner(m.slug)+'</div>'
      +'<div class="rev-form" id="revForm" data-slug="'+esc(m.slug)+'">'
      +'<div class="rf-row"><input id="revName" type="text" maxlength="24" placeholder="اسمك (اختياري)" aria-label="اسمك">'
      +'<input id="revVer" type="text" maxlength="10" placeholder="إصدارك" aria-label="إصدارك" value="'+esc(m.ver)+'"></div>'
      +'<textarea id="revText" maxlength="280" rows="2" placeholder="جرّبته؟ اكتب باختصار: شغال معاك ولا فيه مشكلة؟" aria-label="تعليقك"></textarea>'
      +'<button class="get" id="revSave">احفظ تقييمي</button>'
      +'<p class="small dim">التعليقات المشتركة محتاجة سيرفر ولسه مش متاح، فتقييمك بيتحفظ على جهازك بس. تقدر تنسخه وتبعته لصاحب الموقع.</p>'
      +'</div></div>';
  }
  function openMod(slug){
    var m=byId(slug);
    if(!m) return;
    var square=(m.typeKey==="pack"||m.typeKey==="shader"||m.typeKey==="skin");
    var img=m.img?('<img src="'+esc(m.img)+'" alt="'+esc(m.name)+'">'):"";
    var upd=null; UPDATED.forEach(function(u){if(u.m.slug===m.slug) upd=u;});
    var steps=STEPS[m.typeKey]||STEPS.addon;
    document.getElementById("sheet").innerHTML=
      '<button class="close" id="closeBtn" aria-label="إغلاق">✕</button>'
      +'<div class="hero-img'+(square?' square':'')+'">'+img+'</div>'
      +'<div class="sheet-body"><h2 id="mTitle">'+esc(m.name)+'</h2>'
      +'<div class="sub">'+esc(m.type)+' · '+esc(m.cat)+'</div>'
      +'<p class="desc">'+esc(m.desc)+'</p>'
      +(upd?('<div class="note updnote"><b>فيه نسخة جديدة:</b> عندك '+esc(upd.oldVer||"نسخة قديمة")+' — الجديدة <b>'+esc(m.ver)+'</b></div>'):'')
      +'<div class="note explain">'
        +'<div class="ex-h">بيعمل إيه</div><p>'+esc(m.what||m.desc)+'</p>'
        +'<div class="ex-h">محتاج إيه</div><p>'+esc(m.needs||"")+'</p>'
        +'<div class="ex-h">إزاي يتركب</div><ol class="steps">'+steps.map(function(s){return '<li>'+s+'</li>';}).join("")+'</ol>'
        +'<a href="./guide.html">دليل التركيب كامل</a> · <a href="./install.html">تركيب يدوي</a>'
      +'</div>'
      +'<div class="actions"><button class="get" id="dlBtn2">تحميل</button>'
      +'<button class="get" id="openBtn2">افتح في ماين كرافت</button>'
      +'<button class="alt bundle-toggle'+(inBundle(m.slug)?' on':'')+'" id="bundleBtn2" data-slug="'+esc(m.slug)+'">'+(inBundle(m.slug)?"✓ في طقمك":"+ ضيفه للطقم")+'</button>'
      +'<a class="alt" href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">صفحة المصدر</a>'
      +'<button class="alt fav-toggle'+(isFav(m.slug)?' on':'')+'" id="favBtn2" data-slug="'+esc(m.slug)+'" aria-pressed="'+(isFav(m.slug)?'true':'false')+'">'+favBtnHTML(m.slug)+'</button>'
      +'<button class="alt" id="closeBtn2">رجوع</button></div>'
      +'<div class="note" id="installNote" hidden></div>'
      +'<div class="note ratebox" id="rateBox" data-slug="'+esc(m.slug)+'">'+rateBoxInner(m.slug)+'</div>'
      +compatHTML(m)
      +reviewsHTML(m)
      +'<dl class="kv"><dt>نسخة بيدروك</dt><dd>'+esc(m.ver||"—")+'</dd>'
      +'<dt>حجم الملف</dt><dd>'+esc(m.size)+' ميجا</dd>'
      +'<dt>آخر تحديث</dt><dd>'+esc(fmtDate(m.updated))+'</dd>'
      +'<dt>التحميلات</dt><dd>'+esc(fmtDownloads(m.downloads)||"—")+'</dd>'
      +'<dt>اسم الملف</dt><dd style="direction:ltr;text-align:right;word-break:break-all">'+esc(m.file)+'</dd></dl>'
      +'<div class="note" id="hintLine">دوس <b>تحميل</b>، وبعد ما التنزيل يخلص دوس <b>افتح في ماين كرافت</b>.</div>'
      +'</div>';
    var overlay=document.getElementById("overlay");
    overlay.classList.add("open");
    overlay.scrollTop=0;
    document.body.style.overflow="hidden";
    try{history.replaceState(null,"","#"+m.slug);}catch(e){}
    document.getElementById("closeBtn").onclick=closeMod;
    document.getElementById("closeBtn2").onclick=closeMod;
    var fv=document.getElementById("favBtn2");
    if(fv) fv.onclick=function(){ toggleFav(m.slug); };
    var bb=document.getElementById("bundleBtn2");
    if(bb) bb.onclick=function(){ toggleBundle(m.slug); };
    var hl=document.getElementById("hintLine");
    if(hl && inAppBrowser()) hl.innerHTML="أنت فاتح الصفحة من متصفح جوّه تطبيق. افتحها في <b>كروم</b> عشان التنزيل يشتغل صح.";
    var dl=document.getElementById("dlBtn2");
    if(dl) dl.onclick=function(){ downloadItem(m.url); };
    var ob=document.getElementById("openBtn2");
    if(ob) ob.onclick=function(){ openInMinecraft(m.file); };
    [].forEach.call(document.querySelectorAll("#sheet [data-open]"),function(b){
      b.onclick=function(){openMod(b.getAttribute("data-open"));};
    });
    var rs=document.getElementById("revSave");
    if(rs) rs.onclick=function(){
      var nm=(document.getElementById("revName").value||"").trim().slice(0,24);
      var tx=(document.getElementById("revText").value||"").trim().slice(0,280);
      var vr=(document.getElementById("revVer").value||"").trim().slice(0,10);
      var cur=myReview(m.slug)||{r:0};
      if(!tx&&!cur.r){ alert("اختار نجمة أو اكتب سطرين الأول."); return; }
      MY[m.slug]={r:cur.r||0,n:nm,t:tx,d:todayISO(),v:vr};
      save(MY_KEY,MY);
      refreshModalRating(m.slug);
      render();
      var btn=document.getElementById("revSave");
      if(btn){btn.textContent="اتحفظ على جهازك ✓";setTimeout(function(){btn.textContent="احفظ تقييمي";},2200);}
      var rf=document.getElementById("revForm");
      if(rf){
        var extra=document.createElement("p");
        extra.className="small";
        extra.innerHTML='<button class="mini-b" id="revCopy">انسخ تقييمي</button>';
        rf.appendChild(extra);
        document.getElementById("revCopy").onclick=function(){
          var txt="تقييمي على «"+m.name+"»: "+(cur.r||0)+"/5"+(nm?" — "+nm:"")+(tx?" — "+tx:"");
          try{navigator.clipboard.writeText(txt);}catch(e){}
          document.getElementById("revCopy").textContent="اتنسخ ✓";
        };
      }
    };
  }
  function closeMod(){
    document.getElementById("overlay").classList.remove("open");
    document.body.style.overflow="";
    try{history.replaceState(null,"",location.pathname+location.search);}catch(e){}
  }
  /* ===== أحداث ===== */
  document.addEventListener("click",function(e){
    var t=e.target;
    if(t.closest&&t.closest(".get")) return;
    var st=t.closest?t.closest(".star"):null;
    if(st){ e.preventDefault(); e.stopPropagation(); setRating(st.getAttribute("data-rate"), parseInt(st.getAttribute("data-star"),10)); return; }
    var fbt=t.closest?t.closest(".fav"):null;
    if(fbt){ e.preventDefault(); e.stopPropagation(); toggleFav(fbt.getAttribute("data-fav")); return; }
    var fch=t.closest?t.closest(".chip.fav-chip"):null;
    if(fch){
      state.favsOnly=!state.favsOnly;
      if(state.favsOnly){ state.cat="الكل"; state.ver=""; state.mine=""; state.arabic=false; syncFilterUI(); }
      render(); return;
    }
    var tryB=t.closest?t.closest("[data-try]"):null;
    if(tryB){
      var w=tryB.getAttribute("data-try");
      var qi=document.getElementById("q");
      if(qi){qi.value=w;state.q=w;render();}
      return;
    }
    var opB=t.closest?t.closest("[data-open]"):null;
    if(opB){ openMod(opB.getAttribute("data-open")); return; }
    var ab2=t.closest?t.closest("[data-addbundle]"):null;
    if(ab2){
      toggleBundle(ab2.getAttribute("data-addbundle"));
      var cb=document.getElementById("compatBox");
      if(cb){var mm=byId(cb.getAttribute("data-slug"));if(mm) cb.innerHTML=compatInner(mm);}
      return;
    }
    var c=t.closest?t.closest(".card"):null;
    if(c){openMod(c.getAttribute("data-slug"));return;}
    if(t.id==="overlay"){closeMod();return;}
    var ch=t.closest?t.closest(".chip"):null;
    if(ch&&ch.getAttribute("data-cat")){
      state.cat=ch.getAttribute("data-cat");
      state.favsOnly=false;
      syncFilterUI();
      render();return;
    }
    var fc=t.closest?t.closest(".fchip"):null;
    if(fc&&fc.getAttribute("data-ver")!==null&&fc.getAttribute("data-ver")!==undefined){
      state.ver=fc.getAttribute("data-ver");
      state.favsOnly=false;
      syncFilterUI();
      render();return;
    }
    if(t.id==="arabicBtn"){
      state.arabic=!state.arabic;
      state.favsOnly=false;
      syncFilterUI();
      render();
    }
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape")closeMod();
    if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("card")){
      e.preventDefault();openMod(e.target.getAttribute("data-slug"));
    }
  });
  var qEl=document.getElementById("q"), tmr=null;
  if(qEl) qEl.addEventListener("input",function(){clearTimeout(tmr);tmr=setTimeout(function(){state.q=qEl.value;render();},120);});
  var so=document.getElementById("sort");
  if(so) so.addEventListener("change",function(e){state.sort=e.target.value;render();});
  var vselEl=document.getElementById("verSel");
  if(vselEl) vselEl.addEventListener("change",function(e){
    state.ver=e.target.value;
    state.favsOnly=false;
    syncFilterUI();
    render();
  });
  function setOnline(){var o=document.getElementById("offline");if(o)o.classList.toggle("show",!navigator.onLine);}
  window.addEventListener("online",setOnline);window.addEventListener("offline",setOnline);setOnline();
  var installPrompt=null;
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();installPrompt=e;var b=document.getElementById("installBtn");if(b)b.classList.add("show");});
  var ib=document.getElementById("installBtn");
  if(ib) ib.addEventListener("click",function(){if(!installPrompt)return;installPrompt.prompt();installPrompt.userChoice.then(function(){installPrompt=null;ib.classList.remove("show");});});

  /* تلميح البحث */
  (function(){
    var sb=document.querySelector(".searchbar");
    if(!sb||document.getElementById("qHint")) return;
    var p=document.createElement("p");
    p.className="qhint"; p.id="qHint";
    p.id="qHint"; p.innerHTML="اكتب عربي أو إنجليزي — المود اللي اسمه إنجليزي هتلاقيه بالعربي برضه.";
    sb.parentNode.insertBefore(p,sb.nextSibling);
  })();

  /* ===== تحميل البيانات ===== */
  function updateHint(){
    var p=document.getElementById("qHint");
    if(!p) return;
    var w=topWords(5);
    if(!w.length){p.innerHTML="اكتب عربي أو إنجليزي — البحث بيلاقي المود بالاسم أو بالكلمة العربية.";return;}
    p.innerHTML="اكتب عربي أو إنجليزي — مثلاً: "+w.map(function(x){return "<b>"+esc(x)+"</b>";}).join(" · ");
  }
  function afterData(){
    updateHint();
    buildControls();
    render();
    buildUpdateBanner();
    saveSnapshot();
  }
  var revReq=fetch("./reviews.json",{cache:"no-cache"}).then(function(r){return r.json();}).then(function(d){
    PUB=(d&&d.items&&typeof d.items==="object")?d.items:{};
  }).catch(function(){PUB={};});

  if(grid) grid.innerHTML='<div class="skel-card"></div><div class="skel-card"></div><div class="skel-card"></div><div class="skel-card"></div>';
  fetch("./mods.json",{cache:"no-cache"}).then(function(r){return r.json();}).then(function(d){
    ALL=d.items||[];
    ALL.forEach(function(m){
      if(!m.source){var c=m.typeKey==="skin"?"skins":(m.typeKey==="world"?"maps":(m.typeKey==="addon"?"addons":"texture-packs"));m.source="https://www.curseforge.com/minecraft-bedrock/"+c+"/"+m.slug;}
      if(!m.tags) m.tags=[];
    });
    detectUpdates();
    if(PAGE==="home"){
      var counts={}; ALL.forEach(function(m){counts[m.pageKey]=(counts[m.pageKey]||0)+1;});
      var ew=document.getElementById("entries");
      if(ew) ew.innerHTML=["mods","skins","maps","packs"].map(function(k){
        return '<a class="entry" href="./'+k+'.html"><b>'+esc(PAGES[k].t)+'</b><span>'+esc(PAGES[k].s)+'</span><i>'+counts[k]+' عنصر</i></a>';
      }).join("");
      var st=document.getElementById("stats");
      if(st) st.innerHTML='<span class="stat">'+ALL.length+' عنصر</span><span class="stat">4 أقسام</span><span class="stat">شرح وتركيب لكل مود</span>';
      buildLatest();
    }
    return revReq.then(function(){
      afterData();
      var h=location.hash.replace("#","");
      if(h&&ALL.some(function(m){return m.slug===h;})) openMod(h);
    });
  }).catch(function(){
    grid.innerHTML='<div class="empty">مش قادر أحمّل القائمة. اتأكد من النت وجرّب تحدّث الصفحة.</div>';
  });

  if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("./sw.js").catch(function(){});});}
})();
