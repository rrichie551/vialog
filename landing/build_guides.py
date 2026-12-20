"""Turn marketing/seo/*.md into /guides/*.html (EN) and /es/guias/*.html (ES), then write sitemap.xml.
Usage: pip install markdown && python3 build_guides.py   (run build.py first if you changed the domain)"""
import glob, html, os, re, json
import markdown

D = 'https://vialog.app'  # keep in sync with build.py
SRC = os.path.join(os.path.dirname(__file__), '..', 'marketing', 'seo')

def front(text):
    m = re.match(r'^---\n(.*?)\n---\n', text, re.S)
    meta, key = {}, None
    for line in (m.group(1).splitlines() if m else []):
        if re.match(r'^\s+- ', line) and key:
            meta.setdefault(key, []).append(line.strip()[2:].strip('"'))
        elif ':' in line:
            key, v = line.split(':', 1); v = v.strip().strip('"')
            meta[key] = v if v else []
    return meta, text[m.end():] if m else text

pages = []
for f in sorted(glob.glob(os.path.join(SRC, '*.md'))):
    if f.endswith('README.md'): continue
    meta, body = front(open(f, encoding='utf-8').read())
    lang = meta.get('lang', 'en'); slug = meta['slug']
    out = f"guides/{slug}.html" if lang == 'en' else f"es/guias/{slug}.html"
    pre = '../' if lang == 'en' else '../../'
    content = markdown.markdown(body, extensions=['tables'])
    content = content.replace('href="https://vialog.app/', f'href="{D}/')
    parts = re.split(r'<h2>[^<]*(?:FAQ|frecuentes)[^<]*</h2>', content, flags=re.I)
    faq_html = parts[1].split('<h2>')[0] if len(parts) > 1 else ''
    faqs = re.findall(r'<p><strong>(.*?)</strong>\s*(.*?)</p>', faq_html, re.S) or re.findall(r'<h3>(.*?)</h3>\s*<p>(.*?)</p>', faq_html, re.S)
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": meta['title'], "inLanguage": lang,
          "description": meta.get('meta_description', ''), "publisher": {"@type": "Organization", "name": "Vialog"}}
    schemas = [ld]
    if faqs:
        schemas.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": re.sub('<.*?>', '', q), "acceptedAnswer": {"@type": "Answer", "text": re.sub('<.*?>', '', a)}} for q, a in faqs]})
    home = '/' if lang == 'en' else '/es/'
    page = f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(meta['title'])} · Vialog</title><meta name="description" content="{html.escape(meta.get('meta_description',''))}">
<link rel="canonical" href="{D}/{out}"><link rel="icon" href="/img/favicon.png"><link rel="stylesheet" href="/style.css">
<script type="application/ld+json">{json.dumps(schemas, ensure_ascii=False)}</script></head><body>
<div class="wrap"><nav><a class="brand" href="{home}"><img src="/img/mark.svg" alt="">Vialog</a><div class="links"><a class="lang" href="{home}#calculator">{'Calculator' if lang=='en' else 'Calculadora'}</a></div></nav></div>
<article class="doc">{content}</article>
<footer><div class="wrap"><div>© 2026 Vialog</div><div><a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a></div></div></footer></body></html>'''
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(page)
    pages.append(out)

static = ['', 'es/', 'calculator.html', 'es/calculadora.html', 'privacy.html', 'terms.html']
urls = ''.join(f'<url><loc>{D}/{p}</loc></url>' for p in static + pages)
open('sitemap.xml', 'w').write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\nSitemap: {D}/sitemap.xml\n')
print('\n'.join(pages))
