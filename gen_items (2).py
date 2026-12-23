#!/usr/bin/env python3
# يولّد صفحة ثابتة لكل ملف في mods.json + يحدّث sitemap.xml
# يشتغل محليًا: python3 gen_items.py
import json, html, datetime, os

BASE = "https://modaty.pages.dev"
TODAY = datetime.date.today().isoformat()
d = json.load(open("mods.json", encoding="utf-8"))
items = d["items"]

def esc(s):
    return html.escape(str(s or ""), quote=True)

TYPE_NOTE = {
    "addon": "الأدون بيتفعّل على العالم نفسه، فلو شلته بيرجع العالم زي ما كان.",
    "pack": "الباك بيتفعّل على اللعبة كلها مش على عالم واحد، فجرّبه على عالم تجريبي الأول.",
    "skin": "السكن بيغيّر شكل اللاعب بس، ومش بيأثر على طريقة اللعب.",
    "map": "الماب عالم جاهز بيتفتح لوحده، ومش بيتحط على عالم موجود.",
}

def page(it, rel):
    slug = it["slug"]
    title = f"{it['name']} — {it['type']} لماين كرافت بيدروك | موداتي"
    desc = (it.get("what") or it.get("desc") or "")[:150]
    relhtml = "".join(f'<a href="/{esc(r["slug"])}">{esc(r["name"])}</a>' for r in rel)
    facts = [
        ("النوع", it.get("type")),
        ("الإصدار", it.get("ver")),
        ("الحجم", f"{it.get('size')} ميجا" if it.get("size") else ""),
        ("آخر تحديث", it.get("updated")),
        ("التحميلات", it.get("downloads")),
    ]
    factsh = "".join(f"<tr><th>{esc(k)}</th><td>{esc(v)}</td></tr>" for k, v in facts if v)
    tags = "، ".join(it.get("tags") or [])
    return f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{BASE}/{esc(slug)}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#081426">
<link rel="icon" href="./favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="./apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="موداتي">
<meta property="og:locale" content="ar_EG">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{BASE}/{esc(slug)}">
<meta property="og:image" content="{esc(it.get('img') or BASE + '/icon-512.png')}">
<link rel="stylesheet" href="./pages.css">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"SoftwareApplication","name":"{esc(it['name'])}","applicationCategory":"GameApplication","operatingSystem":"Minecraft Bedrock","inLanguage":"ar","url":"{BASE}/{esc(slug)}","description":"{esc(desc)}","offers":{{"@type":"Offer","price":"0","priceCurrency":"USD"}},"isPartOf":{{"@type":"WebSite","name":"موداتي","url":"{BASE}/"}}}}</script>
</head>
<body>
<div class="pg-wrap">
  <a class="pg-brand" href="./"><img src="./icon-192.png" alt="أيقونة موداتي" width="30" height="30">موداتي</a>
  <nav class="pg-nav" aria-label="روابط الموقع">
    <a href="./{esc(it.get('pageKey') or 'mods')}">{esc(it.get('cat') or 'القسم')}</a>
    <a href="./guide">دليل التركيب</a>
    <a href="./about">عن موداتي</a>
    <a href="./faq">أسئلة شائعة</a>
    <a href="./privacy">الخصوصية</a>
  </nav>
  <h1>{esc(it['name'])}</h1>
  <p class="pg-lede">{esc(it.get('what') or it.get('desc'))}</p>
  <table>{factsh}</table>
  <h2>بيعمل إيه</h2>
  <p>{esc(it.get('desc'))}</p>
  {f'<p>الوسوم: {esc(tags)}.</p>' if tags else ''}
  <h2>قبل ما تركّبه</h2>
  <p>{esc(it.get('needs'))}</p>
  <p>{esc(TYPE_NOTE.get(it.get('typeKey'), ''))}</p>
  <p>خد نسخة من العالم قبل التركيب، وتأكد إن إصدار اللعبة عندك متوافق مع الإصدار <bdi>{esc(it.get('ver'))}</bdi>. لو اللعبة قفلت بعد التركيب، شيل الملف من قائمة المودات ورجّع النسخة الاحتياطية. الخطوات كاملة في <a href="./guide">دليل التركيب</a>.</p>
  <h2>التحميل ومن صاحبه</h2>
  <p>الملف ده معمول بواسطة مطور تاني، مش موداتي. موداتي بيعرضه بالعربي وبيوصّلك للمصدر الرسمي، والحقوق لصاحبه.</p>
  <p><a href="{esc(it['url'])}" rel="nofollow noopener">حمّل {esc(it.get('file') or it['name'])} من المصدر الرسمي</a></p>
  <h2>ملفات تانية زيها</h2>
  <div class="pg-next">{relhtml}</div>
  <div class="pg-foot">
    <p style="margin:0"><a href="./">افتح موداتي</a> · <a href="./{esc(it.get('pageKey') or 'mods')}">كل {esc(it.get('cat') or 'الملفات')}</a> · <a href="./guide">دليل التركيب</a> · <a href="./about">عن موداتي</a> · <a href="./faq">أسئلة شائعة</a> · <a href="./contact">اتصل بنا</a> · <a href="./privacy">سياسة الخصوصية</a></p>
    <p style="margin:8px 0 0">موداتي — كتالوج عربي لمحتوى ماين كرافت بيدروك. الملفات لأصحابها.</p>
  </div>
</div>
</body>
</html>
'''

for it in items:
    rel = [r for r in items if r["slug"] != it["slug"] and r.get("typeKey") == it.get("typeKey")][:5]
    open(f"{it['slug']}.html", "w", encoding="utf-8").write(page(it, rel))

# sitemap
static_pages = ["", "guide", "install", "mods", "packs", "skins", "maps", "explain", "about", "faq", "contact", "privacy"]
urls = [(BASE + "/" + p, "1.0" if p == "" else ("0.8" if p in ("guide", "install") else "0.6")) for p in static_pages]
urls += [(f"{BASE}/{it['slug']}", "0.7") for it in items]
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u, pr in urls:
    sm.append(f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>{pr}</priority></url>')
sm.append('</urlset>')
open("sitemap.xml", "w", encoding="utf-8").write("\n".join(sm) + "\n")
print(f"generated {len(items)} item pages, {len(urls)} sitemap urls")
