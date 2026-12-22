(function(){
  "use strict";
  var MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var PAGE=document.body.getAttribute("data-page")||"home";
  var PAGES={mods:{t:"مودات (أدونات)",s:"أدونات بتضيف موبات وأدوات وميكانيكا جديدة."},
             skins:{t:"اسكنات",s:"باقات سكنات .mcpack بتتفعّل من بروفايلك."},
             maps:{t:"مابات وعوالم",s:"خرايط وعوالم .mcworld تستوردها وتلعب فيها."},
             packs:{t:"ريسورس باك وشيدرز",s:"تكسشر وواجهات وشيدرز بتغيّر شكل اللعبة."}};
  var INSTALL={
    addon:"اضغط <b>تحميل</b>، الملف بينزل على جهازك. افتحه من الإشعار أو من مجلد التنزيلات، ماين كرافت هيفتح ويقولك <b>Import</b>. بعدها: Edit World ← Behavior Packs و Resource Packs وفعّلهم.",
    pack:"اضغط <b>تحميل</b> وافتح الملف، ماين كرافت هيستورده. فعّله من <b>Settings ← Global Resources</b> أو من إعدادات العالم.",
    shader:"الشيدرز على بيدروك بتتعبّر كـ <b>Resource Pack</b>: حمّل الملف، افتحه واستورده، وفعّله من <b>Settings ← Global Resources</b>.",
    world:"اضغط <b>تحميل</b> وافتح الملف، ماين كرافت هيستورد العالم وهيظهر في قائمة <b>Worlds</b>.",
    skin:"اضغط <b>تحميل</b> وافتح الملف، ماين كرافت هيستورد باقة السكنات. بعدها من <b>Profile ← Skins</b> اختار السكن اللي تحبه."
  };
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
  var state={q:"",cat:"الكل",ver:"",arabic:false,sort:"dl",favsOnly:false};
  var ALL=[], grid=document.getElementById("grid");

  /* ===== المفضلة: محفوظة على الجهاز في localStorage ===== */
  var LATEST=[];
  var NEW_CUTOFF=(function(){try{return new Date(Date.now()-30*864e5).toISOString().slice(0,10);}catch(e){return "2026-01-01";}})();
  var FAV_KEY="modaty_favs_v1";
  var FAVS=(function(){try{var a=JSON.parse(localStorage.getItem(FAV_KEY)||"[]");return Array.isArray(a)?a.filter(function(x){return typeof x==="string";}):[];}catch(e){return [];}})();
  var HEART='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.7c-.3 0-.6-.1-.8-.3C7.1 17 3 13.5 3 9.4 3 6.5 5.2 4.3 8 4.3c1.6 0 3.1.7 4 1.9 1-1.2 2.4-1.9 4-1.9 2.8 0 5 2.2 5 5.1 0 4.1-4.1 7.6-8.2 11-.2.2-.5.3-.8.3z"/></svg>';
  function saveFavs(){try{localStorage.setItem(FAV_KEY,JSON.stringify(FAVS));}catch(e){}}
  /* ===== التقييم بالنجوم: محفوظ على الجهاز ===== */
  var RAT_KEY="modaty_ratings_v1";
  var RATINGS=(function(){try{var o=JSON.parse(localStorage.getItem(RAT_KEY)||"{}");return (o&&typeof o==="object"&&!Array.isArray(o))?o:{};}catch(e){return {};}})();
  function saveRatings(){try{localStorage.setItem(RAT_KEY,JSON.stringify(RATINGS));}catch(e){}}
  function myRating(slug){var v=RATINGS[slug];return (typeof v==="number"&&v>=1&&v<=5)?v:0;}
  function starsHTML(slug,cls){
    var r=myRating(slug),out="";
    for(var i=1;i<=5;i++){
      out+='<button class="star'+(i<=r?" on":"")+'" data-rate="'+esc(slug)+'" data-star="'+i+'" aria-label="'+i+' من 5" title="'+i+' من 5">★</button>';
    }
    return '<span class="rate'+(cls?" "+cls:"")+'" role="group" aria-label="تقييم المود">'+out
      +(r?'<b class="rnum">'+r+'.0</b>':"")+'</span>';
  }
  function rateBoxInner(slug){
    var r=myRating(slug);
    return '<b>تقييمك للمود:</b> '+starsHTML(slug,"big")
      +'<span class="rtext">'+(r?("تقييمك "+r+" من 5 — دوس على نجمة تانية تغيّره"):"لسه مقيّمتهوش — دوس على النجمة")+'</span>';
  }
  function setRating(slug,n){
    if(myRating(slug)===n) delete RATINGS[slug]; else RATINGS[slug]=n;
    saveRatings();
    render();
    var box=document.getElementById("rateBox");
    if(box&&box.getAttribute("data-slug")===slug) box.innerHTML=rateBoxInner(slug);
  }
  function isFav(slug){return FAVS.indexOf(slug)!==-1;}
  function favLabel(slug){return isFav(slug)?"شيل من المفضلة":"أضف للمفضلة";}
  function favBtnHTML(slug){return isFav(slug)?(HEART+" في المفضلة"):"+ أضف للمفضلة";}
  function syncFavUI(){
    var c=document.getElementById("favCount"); if(c) c.textContent=FAVS.length;
    var b=document.querySelector(".chip.fav-chip"); if(b) b.setAttribute("aria-pressed",state.favsOnly?"true":"false");
    var s=document.getElementById("favBtn2");
    if(s){var sl=s.getAttribute("data-slug"); if(sl){s.innerHTML=favBtnHTML(sl);s.setAttribute("aria-pressed",isFav(sl)?"true":"false");s.className="alt fav-toggle"+(isFav(sl)?" on":"");}}
  }
  function toggleFav(slug){
    var i=FAVS.indexOf(slug);
    if(i===-1) FAVS.push(slug); else FAVS.splice(i,1);
    saveFavs(); render(); syncFavUI();
  }
  function syncFilterUI(){
    [].forEach.call(document.querySelectorAll(".chip[data-cat]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-cat")===state.cat);});
    [].forEach.call(document.querySelectorAll(".fchip[data-ver]"),function(b){b.setAttribute("aria-pressed",b.getAttribute("data-ver")===state.ver);});
    var vsel=document.getElementById("verSel"); if(vsel) vsel.value=state.ver;
    var ab=document.getElementById("arabicBtn"); if(ab) ab.setAttribute("aria-pressed",state.arabic);
  }

  function norm(s){return (s||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim();}
  function numDownloads(s){s=(s||"").replace(/,/g,"").trim();var m=s.match(/^([\d.]+)\s*([KM]?)/);if(!m)return 0;var v=parseFloat(m[1]);if(m[2]==="M")v*=1e6;else if(m[2]==="K")v*=1e3;return v;}
  function fmtDownloads(s){return s?s.replace(/K$/," ألف").replace(/M$/," مليون"):"";}
  function fmtDate(iso){if(!iso)return"";var d=new Date(iso+"T00:00:00Z");return isNaN(d)?iso:MONTHS[d.getUTCMonth()]+" "+d.getUTCFullYear();}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function pageItems(){return PAGE==="home"?ALL:ALL.filter(function(m){return m.pageKey===PAGE;});}

  function passes(m){
    if(state.cat!=="الكل"&&m.cat!==state.cat) return false;
    if(state.ver&&m.ver!==state.ver) return false;
    if(state.arabic&&!m.arabic) return false;
    return true;
  }
  function searchHit(m,q){
    if(!q) return true;
    var hay=norm([m.name,m.desc,m.cat,m.type,m.slug,m.ver].join(" "));
    return q.split(" ").every(function(w){return hay.indexOf(w)!==-1;});
  }
  function sorted(list){
    var s=list.slice();
    if(state.sort==="dl") s.sort(function(a,b){return numDownloads(b.downloads)-numDownloads(a.downloads);});
    else if(state.sort==="new") s.sort(function(a,b){return (b.updated||"").localeCompare(a.updated||"");});
    else s.sort(function(a,b){return a.name.localeCompare(b.name,"en");});
    return s;
  }
  function cardHTML(m){
    var square=(m.typeKey==="pack"||m.typeKey==="shader"||m.typeKey==="skin");
    var img=m.img?('<img loading="lazy" decoding="async" src="'+esc(m.img)+'" alt="'+esc(m.name)+'" onerror="this.style.display=\'none\'">'):"";
    return '<div class="card" data-slug="'+esc(m.slug)+'" role="button" tabindex="0" aria-label="'+esc(m.name)+'">'
      +'<div class="thumb'+(square?' square':'')+'">'+img+'<span class="tbadge">'+esc(m.type)+'</span>'
      +'<button class="fav'+(isFav(m.slug)?' on':'')+'" data-fav="'+esc(m.slug)+'" aria-pressed="'+(isFav(m.slug)?'true':'false')+'" aria-label="'+favLabel(m.slug)+'" title="'+favLabel(m.slug)+'">'+HEART+'</button></div>'
      +'<div class="cbody"><h3 class="cname">'+esc(m.name)+'</h3><p class="cdesc">'+esc(m.desc)+'</p>'
      +'<div class="meta"><span class="tag ver">'+esc(m.ver)+'</span><span class="tag">'+esc(m.size)+' ميجا</span>'+starsHTML(m.slug)+'</div>'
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
  function render(){
    var q=norm(state.q);
    var base=state.favsOnly?ALL.filter(function(m){return isFav(m.slug);}):pageItems();
    var list=sorted(base.filter(function(m){return (state.favsOnly||passes(m))&&searchHit(m,q);}));
    if(PAGE==="home"&&!state.favsOnly){
      list=list.filter(function(m){return LATEST.indexOf(m.slug)===-1;}).slice(0,12);
    }
    grid.innerHTML=list.map(cardHTML).join("");
    var em=document.getElementById("empty");
    if(em){
      if(list.length===0){
        em.hidden=false;
        em.textContent=state.favsOnly
          ?"لسه مفيش مودات في المفضلة. دوس على القلب اللي على أي مود تحبه، وهتلاقيه هنا وهيفضل محفوظ بعد ما تقفل التطبيق."
          :"مفيش حاجة بالشروط دي. جرّب تشيل فلتر.";
      } else em.hidden=true;
    }
    syncFavUI();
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
    var vs=Object.keys(uniq).sort(function(a,b){var pa=a.split(".").map(Number),pb=b.split(".").map(Number);for(var i=0;i<Math.max(pa.length,pb.length);i++){var x=pa[i]||0,y=pb[i]||0;if(x!==y)return y-x;}return 0;});
    var vsel=document.getElementById("verSel");
    if(vsel){
      var vcount={}; items.forEach(function(m){if(m.ver)vcount[m.ver]=(vcount[m.ver]||0)+1;});
      vsel.innerHTML='<option value="">كل الإصدارات</option>'+vs.map(function(v){
        return '<option value="'+esc(v)+'">'+esc(v)+' ('+(vcount[v]||0)+')</option>';
      }).join("");
      vsel.value=state.ver;
    }
    var vw=document.getElementById("vers");
    if(vw){
      vw.innerHTML='<span class="flabel">إصدار ماين كرافت</span><button class="fchip" data-ver="" aria-pressed="true">الكل</button>'
        +vs.map(function(v){return '<button class="fchip" data-ver="'+esc(v)+'" aria-pressed="false">'+esc(v)+'</button>';}).join("");
    }
    var ab=document.getElementById("arabicBtn");
    if(ab) ab.setAttribute("aria-pressed",state.arabic);
  }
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
    setNote("<b>الملف بينزل.</b> استنى لحد ما يخلص (هيظهر إشعار التنزيل)، وبعدها دوس <b>افتح في ماين كرافت</b> أو افتحه من <b>Files \u2190 Downloads</b>.");
    window.location.href=url;
  }
  function openInMinecraft(name){
    var path="/storage/emulated/0/Download/"+(name||"");
    var uri="minecraft://?"+importArg(name)+"="+encodeURI(path);
    setNote("بنجرب نفتح ماين كرافت…");
    window.location.href=uri;
    setTimeout(function(){
      if(document.visibilityState==="visible"){
        setNote("لو ماين كرافت قالت <b>Not a valid zip archive</b>: اتأكد إن الملف اللي في Downloads اسمه بالظبط <b>"+(name||"")+"</b> (من غير «(1)»)، وإن <b>Minecraft \u2190 Permissions \u2190 Files and media \u2190 Allow management of all files</b> مفعّلة. <button class=\"alt\" id=\"altImport\" style=\"padding:4px 10px;font-size:13px\">جرّب صيغة تانية</button>");
        var ab=document.getElementById("altImport");
        if(ab) ab.onclick=function(){
          var u2="minecraft://?import="+encodeURI(path);
          window.__lastImport=u2;
          setNote("بنجرب الصيغة التانية…");
          window.location.href=u2;
        };
      }
    },1800);
  }
  function openMod(slug){
    var m=null; for(var i=0;i<ALL.length;i++) if(ALL[i].slug===slug) m=ALL[i];
    if(!m) return;
    var square=(m.typeKey==="pack"||m.typeKey==="shader"||m.typeKey==="skin");
    var img=m.img?('<img src="'+esc(m.img)+'" alt="'+esc(m.name)+'">'):"";
    document.getElementById("sheet").innerHTML=
      '<button class="close" id="closeBtn" aria-label="إغلاق">✕</button>'
      +'<div class="hero-img'+(square?' square':'')+'">'+img+'</div>'
      +'<div class="sheet-body"><h2 id="mTitle">'+esc(m.name)+'</h2>'
      +'<div class="sub">'+esc(m.type)+' · '+esc(m.cat)+'</div>'
      +'<p class="desc">'+esc(m.desc)+'</p>'
      +'<dl class="kv"><dt>نسخة بيدروك</dt><dd>'+esc(m.ver||"—")+'</dd>'
      +'<dt>حجم الملف</dt><dd>'+esc(m.size)+' ميجا</dd>'
      +'<dt>آخر تحديث</dt><dd>'+esc(fmtDate(m.updated))+'</dd>'
      +'<dt>التحميلات</dt><dd>'+esc(fmtDownloads(m.downloads)||"—")+'</dd>'
      +'<dt>اسم الملف</dt><dd style="direction:ltr;text-align:right;word-break:break-all">'+esc(m.file)+'</dd></dl>'
      +'<div class="note"><b>خطوات التثبيت:</b><ol class="steps">'+(STEPS[m.typeKey]||STEPS.addon).map(function(s){return '<li>'+s+'</li>';}).join("")+'</ol><a href="./guide.html">دليل التركيب كامل</a> · <a href="./install.html">تركيب يدوي</a></div>'
      +'<div class="note ratebox" id="rateBox" data-slug="'+esc(m.slug)+'">'+rateBoxInner(m.slug)+'</div>'
      +'<div class="note" id="hintLine">دوس <b>تحميل</b>، وبعد ما التنزيل يخلص دوس <b>افتح في ماين كرافت</b>.</div>'
      +'<div class="actions"><button class="get" id="dlBtn2">تحميل</button>'
      +'<button class="get" id="openBtn2">افتح في ماين كرافت</button>'
      +'<a class="alt" href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">صفحة المصدر</a>'
      +'<button class="alt fav-toggle'+(isFav(m.slug)?' on':'')+'" id="favBtn2" data-slug="'+esc(m.slug)+'" aria-pressed="'+(isFav(m.slug)?'true':'false')+'">'+favBtnHTML(m.slug)+'</button>'
      +'<button class="alt" id="closeBtn2">رجوع</button></div>'
      +'<div class="note" id="installNote" hidden></div></div>';
    document.getElementById("overlay").classList.add("open");
    document.body.style.overflow="hidden";
    try{history.replaceState(null,"","#"+m.slug);}catch(e){}
    document.getElementById("closeBtn").onclick=closeMod;
    document.getElementById("closeBtn2").onclick=closeMod;
    var fv=document.getElementById("favBtn2");
    if(fv) fv.onclick=function(){ toggleFav(m.slug); };
    var hl=document.getElementById("hintLine");
    if(hl && inAppBrowser()) hl.innerHTML="أنت فاتح الصفحة من متصفح جوّه تطبيق. افتحها في <b>كروم</b> عشان التنزيل يشتغل صح.";
    var dl=document.getElementById("dlBtn2");
    if(dl) dl.onclick=function(){ downloadItem(m.url); };
    var ob=document.getElementById("openBtn2");
    if(ob) ob.onclick=function(){ openInMinecraft(m.file); };
  }
  function closeMod(){
    document.getElementById("overlay").classList.remove("open");
    document.body.style.overflow="";
    try{history.replaceState(null,"",location.pathname+location.search);}catch(e){}
  }
  document.addEventListener("click",function(e){
    if(e.target.closest&&e.target.closest(".get")) return;
    var st=e.target.closest?e.target.closest(".star"):null;
    if(st){ e.preventDefault(); e.stopPropagation(); setRating(st.getAttribute("data-rate"), parseInt(st.getAttribute("data-star"),10)); return; }
    var fbt=e.target.closest?e.target.closest(".fav"):null;
    if(fbt){ e.preventDefault(); e.stopPropagation(); toggleFav(fbt.getAttribute("data-fav")); return; }
    var fch=e.target.closest?e.target.closest(".chip.fav-chip"):null;
    if(fch){
      state.favsOnly=!state.favsOnly;
      if(state.favsOnly){ state.cat="الكل"; state.ver=""; state.arabic=false; syncFilterUI(); }
      render(); return;
    }
    var c=e.target.closest?e.target.closest(".card"):null;
    if(c){openMod(c.getAttribute("data-slug"));return;}
    if(e.target.id==="overlay"){closeMod();return;}
    var ch=e.target.closest?e.target.closest(".chip"):null;
    if(ch&&ch.getAttribute("data-cat")){
      state.cat=ch.getAttribute("data-cat");
      state.favsOnly=false;
      syncFilterUI();
      render();return;
    }
    var fc=e.target.closest?e.target.closest(".fchip"):null;
    if(fc&&fc.getAttribute("data-ver")!==null){
      state.ver=fc.getAttribute("data-ver");
      state.favsOnly=false;
      syncFilterUI();
      render();return;
    }
    if(e.target.id==="arabicBtn"){
      state.arabic=!state.arabic;
      state.favsOnly=false;
      syncFilterUI();
      render();
    }
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape")closeMod();
    if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("card")){e.preventDefault();openMod(e.target.getAttribute("data-slug"));}
  });
  var qEl=document.getElementById("q"), t=null;
  if(qEl) qEl.addEventListener("input",function(){clearTimeout(t);t=setTimeout(function(){state.q=qEl.value;render();},120);});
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

  fetch("./mods.json",{cache:"no-cache"}).then(function(r){return r.json();}).then(function(d){
    ALL=d.items||[];
    ALL.forEach(function(m){if(!m.source){var c=m.typeKey==="skin"?"skins":(m.typeKey==="world"?"maps":(m.typeKey==="addon"?"addons":"texture-packs"));m.source="https://www.curseforge.com/minecraft-bedrock/"+c+"/"+m.slug;}});
    if(PAGE==="home"){
      var counts={}; ALL.forEach(function(m){counts[m.pageKey]=(counts[m.pageKey]||0)+1;});
      var ew=document.getElementById("entries");
      if(ew) ew.innerHTML=["mods","skins","maps","packs"].map(function(k){
        return '<a class="entry" href="./'+k+'.html"><b>'+esc(PAGES[k].t)+'</b><span>'+esc(PAGES[k].s)+'</span><i>'+counts[k]+' عنصر</i></a>';
      }).join("");
      var st=document.getElementById("stats");
      if(st) st.innerHTML='<span class="stat">'+ALL.length+' عنصر</span><span class="stat">4 أقسام</span><span class="stat">كل ملف اتفتح واتفحص</span>';
      buildLatest();
    }
    buildControls(); render();
    var h=location.hash.replace("#","");
    if(h&&ALL.some(function(m){return m.slug===h;})) openMod(h);
  }).catch(function(){grid.innerHTML='<div class="empty">مش قادر أحمّل القائمة. اتأكد من النت وجرّب تحدّث الصفحة.</div>';});

  if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("./sw.js").catch(function(){});});}
})();
