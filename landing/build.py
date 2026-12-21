import json, os
D='https://vialog.app'  # replace with your domain
APPSTORE='https://apps.apple.com/app/idREPLACE'; PLAY='https://play.google.com/store/apps/details?id=app.vialog.android'
T={
'en':dict(path='',lang='en',other='/es/',otherlbl='Español',
 title='Vialog · GLP-1 & Injection Tracker with Free Reconstitution Calculator',
 desc='Log every GLP-1 and injectable dose, injection site, side effects and vial inventory. Free mg-to-units reconstitution calculator. Private: no account, data stays on your phone. English & Spanish.',
 nav=['Features','Calculator','Pricing','FAQ'],
 h1='Every shot. Every vial. <em>Logged in two taps.</em>',
 lead='Vialog is the private logbook for GLP-1s and other injectable medications. Track doses, injection sites, side effects and what is left in the vial, with no account and no cloud.',
 ios='Download on the App Store',play='Get it on Google Play',trycalc='Try the free calculator',
 note='Free to start. Pro unlocks reminders, vial inventory, charts and doctor reports.',
 pills=['No account needed','Data stays on your phone','English & Español','mg → syringe units'],
 why='Built for people who actually inject',
 cards=[('lock','Private by design','No sign-up, no email, no server. Your log lives on your device and only leaves when you export it.'),
        ('vial','Knows what is left','Each dose is subtracted from your vial or pen. See doses remaining and the date it runs out.'),
        ('globe','Bilingual from day one','Full English and Spanish, including the doctor report. Switch any time.')],
 f1=('Rotate injection sites without guessing','Tap the body map to log where you injected. Vialog highlights the spot you used least recently and shows a 30‑day heat map, so rotation becomes automatic.'),
 f2=('Side effects and food noise, tracked with every dose','Nausea, fatigue, reflux, poor sleep and a simple 1‑5 hunger score. See patterns across weeks, not just how you feel today.'),
 f3=('Walk into your appointment with data','One tap creates a clean PDF of your medications, dose history, sites, side effects and weight trend for your prescriber. CSV export too.'),
 calch='Free reconstitution calculator',calcsub='Turn mg and mL into U‑100 insulin syringe units. Pure arithmetic: confirm with your pharmacist or prescriber.',
 cl=dict(vial='Powder in vial',water='Water added (mL)',dose='Amount per injection',syr='Syringe size',draw='Draw to',units='units',conc='Concentration',vol='Volume',per='Doses per vial',warn='This volume is larger than the selected syringe.'),
 pricing='Simple pricing',free='Free',freef=['1 medication','Unlimited dose logging','Injection site & side effects','Reconstitution calculator'],
 pro='Pro',prop='$29.99/year · 7‑day free trial',prof=['Unlimited medications','Reminders for any schedule','Vial inventory & run‑out dates','Charts & site rotation map','Doctor PDF & CSV export'],promo='or $5.99/month · $59.99 lifetime',
 faq='Questions',faqs=[('Is Vialog medical advice?','No. Vialog is a personal logbook. It records what you and your prescriber decided and never recommends doses. The calculator only does arithmetic on numbers you type.'),
  ('Where is my data stored?','Only on your phone. There is no account and no Vialog server. Export a PDF or CSV backup whenever you like. Deleting the app deletes your data.'),
  ('Which medications can I track?','Any injectable you take: semaglutide, tirzepatide, liraglutide, B12, insulin and more. Enter the name, the dose your prescriber set and the schedule.'),
  ('How does the units calculator work?','Concentration = powder ÷ water. Volume = amount per injection ÷ concentration. On a U‑100 syringe, 1 mL = 100 units. Always double‑check with your pharmacist.'),
  ('Does it work in Spanish?','Yes. Every screen, reminder and the doctor report are available in English and Spanish.')],
 disc='Vialog is a logbook, not a medical device, and does not provide medical advice, diagnosis or dosing recommendations. Always follow your prescriber and pharmacist. In an emergency call your local emergency number.',
 privacy='Privacy',terms='Terms',contact='Contact',calcpage='/calculator.html'),
'es':dict(path='es/',lang='es',other='/',otherlbl='English',
 title='Vialog · Registro de GLP-1 e inyecciones con calculadora de reconstitución gratis',
 desc='Registra cada dosis de GLP-1 e inyectables, zona de inyección, efectos secundarios e inventario del vial. Calculadora gratis de mg a unidades. Privado: sin cuenta, tus datos se quedan en tu teléfono.',
 nav=['Funciones','Calculadora','Precios','Preguntas'],
 h1='Cada inyección. Cada vial. <em>Registrado en dos toques.</em>',
 lead='Vialog es la bitácora privada para GLP-1 y otros medicamentos inyectables. Registra dosis, zonas de inyección, efectos secundarios y cuánto queda en el vial, sin cuenta y sin nube.',
 ios='Descargar en App Store',play='Disponible en Google Play',trycalc='Probar la calculadora gratis',
 note='Gratis para empezar. Pro desbloquea recordatorios, inventario, gráficas y reportes.',
 pills=['Sin cuenta','Tus datos en tu teléfono','Español e inglés','mg → unidades de jeringa'],
 why='Hecha para quien sí se inyecta',
 cards=[('lock','Privada por diseño','Sin registro, sin correo, sin servidor. Tu registro vive en tu teléfono y solo sale cuando tú lo exportas.'),
        ('vial','Sabe cuánto queda','Cada dosis se resta de tu vial o pluma. Mira cuántas dosis quedan y la fecha en que se acaba.'),
        ('globe','En español de verdad','Toda la app en español e inglés, incluido el reporte para tu médico.')],
 f1=('Rota tus zonas de inyección sin adivinar','Toca el mapa del cuerpo para registrar dónde te inyectaste. Vialog resalta la zona que usaste hace más tiempo y muestra un mapa de los últimos 30 días.'),
 f2=('Efectos secundarios y hambre, con cada dosis','Náusea, cansancio, reflujo, mal sueño y una escala simple de hambre del 1 al 5. Mira patrones de semanas, no solo de hoy.'),
 f3=('Llega a tu cita con datos','Con un toque creas un PDF claro con tus medicamentos, historial de dosis, zonas, efectos y tendencia de peso. También CSV.'),
 calch='Calculadora de reconstitución gratis',calcsub='Convierte mg y mL en unidades de jeringa de insulina U‑100. Solo matemáticas: confirma con tu farmacéutico o médico.',
 cl=dict(vial='Polvo en el vial',water='Agua agregada (mL)',dose='Cantidad por inyección',syr='Tamaño de jeringa',draw='Cargar hasta',units='unidades',conc='Concentración',vol='Volumen',per='Dosis por vial',warn='Este volumen es mayor que la jeringa seleccionada.'),
 pricing='Precios simples',free='Gratis',freef=['1 medicamento','Registro de dosis ilimitado','Zona de inyección y efectos','Calculadora de reconstitución'],
 pro='Pro',prop='US$29.99/año · 7 días gratis',prof=['Medicamentos ilimitados','Recordatorios para cualquier horario','Inventario del vial y fecha de fin','Gráficas y mapa de rotación','Reporte PDF y CSV'],promo='o US$5.99/mes · US$59.99 de por vida (precio local en tu tienda)',
 faq='Preguntas frecuentes',faqs=[('¿Vialog da consejos médicos?','No. Vialog es una bitácora personal. Registra lo que tú y tu médico decidieron y nunca recomienda dosis. La calculadora solo hace operaciones con los números que escribes.'),
  ('¿Dónde se guardan mis datos?','Solo en tu teléfono. No hay cuenta ni servidor de Vialog. Exporta un respaldo en PDF o CSV cuando quieras. Si borras la app se borran tus datos.'),
  ('¿Qué medicamentos puedo registrar?','Cualquier inyectable que uses: semaglutida, tirzepatida, liraglutida, B12, insulina y más. Escribe el nombre, la dosis que indicó tu médico y el horario.'),
  ('¿Cómo funciona la calculadora de unidades?','Concentración = polvo ÷ agua. Volumen = cantidad por inyección ÷ concentración. En una jeringa U‑100, 1 mL = 100 unidades. Confirma siempre con tu farmacéutico.'),
  ('¿Funciona en inglés también?','Sí. Puedes cambiar entre español e inglés en cualquier momento.')],
 disc='Vialog es una bitácora, no un dispositivo médico, y no ofrece consejos médicos, diagnósticos ni recomendaciones de dosis. Sigue siempre a tu médico y farmacéutico. En una emergencia llama al número de emergencias local.',
 privacy='Privacidad',terms='Términos',contact='Contacto',calcpage='/es/calculadora.html'),
}
ICONS={
 'lock':'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>',
 'vial':'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v13a2 2 0 0 0 4 0V3M10 11h4"/></svg>',
 'globe':'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
}

def calc_html(t):
  c=t['cl']
  return f'''<div id="calc"><div>
  <label>{c['vial']}</label><div class="row"><input id="c-vial" inputmode="decimal" placeholder="10"><select id="c-vu"><option>mg</option><option>mcg</option></select></div>
  <label>{c['water']}</label><div class="row"><input id="c-water" inputmode="decimal" placeholder="2"></div>
  <label>{c['dose']}</label><div class="row"><input id="c-dose" inputmode="decimal" placeholder="0"><select id="c-du"><option>mg</option><option>mcg</option></select></div>
  <label>{c['syr']}</label><div class="row"><select id="c-syr"><option value="0.3">0.3 mL · 30 u</option><option value="0.5" selected>0.5 mL · 50 u</option><option value="1">1 mL · 100 u</option></select></div>
  </div><div class="out empty" id="c-out"><div class="small">{c['draw']}</div>
  <div class="res"><div class="big"><span id="c-units">0</span> <small>{c['units']}</small></div>
  <div class="syr"><i id="c-fill" style="width:0"></i></div><div class="small" style="color:#8C96AD;display:flex;justify-content:space-between"><span>0</span><span id="c-cap">50</span></div>
  <div class="stats"><div><span>{c['conc']}</span><b id="c-conc">-</b></div><div><span>{c['vol']}</span><b id="c-vol">-</b></div><div><span>{c['per']}</span><b id="c-per">-</b></div></div>
  <div class="warn" id="c-warn" hidden>{c['warn']}</div></div></div></div>'''
def head(t,title,desc,url,extra=''):
  return f'''<!doctype html><html lang="{t['lang']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{D}/"><link rel="alternate" hreflang="es" href="{D}/es/"><link rel="alternate" hreflang="x-default" href="{D}/">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{D}/img/og-{t['lang']}.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="apple-itunes-app" content="app-id=REPLACE">
<link rel="icon" href="/img/favicon.png"><link rel="stylesheet" href="/style.css">{extra}</head><body>'''
def navbar(t):
  ids=['features','calculator','pricing','faq']
  return f'''<div class="wrap"><nav><a class="brand" href="/{t['path']}"><img src="/img/mark.svg" alt="">Vialog</a><div class="links">{''.join(f'<a href="/{t["path"]}#{i}">{n}</a>' for i,n in zip(ids,t['nav']))}<a class="lang" href="{t['other']}">{t['otherlbl']}</a></div></nav></div>'''
def footer(t):
  pp='/privacy.html' if t['lang']=='en' else '/privacy.html#es'; tt='/terms.html' if t['lang']=='en' else '/terms.html#es'
  return f'''<footer><div class="wrap"><div>© 2026 Vialog · {t['disc'].split('.')[0]}.</div><div><a href="{pp}">{t['privacy']}</a> · <a href="{tt}">{t['terms']}</a> · <a href="mailto:support@vialog.app">{t['contact']}</a></div></div></footer>
<script src="/calc.js"></script></body></html>'''
for L,t in T.items():
  url=f"{D}/{t['path']}"
  ld=json.dumps([{"@context":"https://schema.org","@type":"MobileApplication","name":"Vialog","operatingSystem":"iOS, Android","applicationCategory":"HealthApplication","inLanguage":["en","es"],"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"description":t['desc']},
     {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in t['faqs']]}],ensure_ascii=False)
  extra=f'<script type="application/ld+json">{ld}</script>'
  feat=lambda f,img,rev: f'''<div class="feature {'rev' if rev else ''}" style="margin-top:70px"><div class="txt"><h2>{f[0]}</h2><p class="lead">{f[1]}</p></div><div class="phone" style="width:min(290px,75vw)"><img loading="lazy" src="/img/{L}-{img}.jpg" alt="{f[0]}"></div></div>'''
  html=head(t,t['title'],t['desc'],url,extra)+navbar(t)+f'''
<div class="wrap"><div class="hero"><div><h1>{t['h1']}</h1><p class="lead">{t['lead']}</p>
<div class="cta"><a class="btn" href="{APPSTORE}"> {t['ios']}</a><a class="btn alt" href="{PLAY}">▶ {t['play']}</a></div>
<p class="small">{t['note']}</p><div class="pills">{''.join(f'<span class="pill">{p}</span>' for p in t['pills'])}</div>
<p style="margin-top:22px"><a href="#calculator" style="color:var(--acc);font-weight:700">{t['trycalc']} →</a></p></div>
<div class="phone"><img src="/img/{L}-today.jpg" alt="Vialog"></div></div></div>
<section id="features"><div class="wrap"><h2>{t['why']}</h2><div class="grid3">{''.join(f'<div class="card"><div class="ico">{ICONS[i]}</div><h3>{h}</h3><p>{p}</p></div>' for i,h,p in t['cards'])}</div>
{feat(t['f1'],'dose',False)}{feat(t['f2'],'progress',True)}</div></section>
<section id="calculator" class="dark"><div class="wrap"><h2>{t['calch']}</h2><p class="sub" style="max-width:640px">{t['calcsub']}</p>{calc_html(t)}
<div class="feature" style="margin-top:70px"><div class="txt"><h2>{t['f3'][0]}</h2><p>{t['f3'][1]}</p><div class="cta"><a class="btn acc" href="{APPSTORE}">{t['ios']}</a></div></div><div class="phone" style="width:min(290px,75vw)"><img loading="lazy" src="/img/{L}-log.jpg" alt=""></div></div></div></section>
<section id="pricing"><div class="wrap" style="text-align:center"><h2>{t['pricing']}</h2><div class="price">
<div class="card"><h3>{t['free']}</h3><div class="amt">$0</div><ul>{''.join(f'<li>{x}</li>' for x in t['freef'])}</ul></div>
<div class="card pro"><h3>{t['pro']}</h3><div class="amt" style="font-size:26px">{t['prop']}</div><ul>{''.join(f'<li>{x}</li>' for x in t['prof'])}</ul><p class="small">{t['promo']}</p></div></div></div></section>
<section id="faq"><div class="wrap" style="max-width:820px"><h2>{t['faq']}</h2>{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in t['faqs'])}<div class="disc">{t['disc']}</div></div></section>
'''+footer(t)
  os.makedirs(t['path'] or '.',exist_ok=True); open((t['path'] or '')+'index.html','w').write(html)
  # standalone calculator page (SEO target)
  ct = 'Peptide & GLP-1 Reconstitution Calculator (mg to Units) · Free' if L=='en' else 'Calculadora de reconstitución de péptidos y GLP-1 (mg a unidades) · Gratis'
  cd = t['calcsub']
  how = ('<h2>How the math works</h2><p>1. <b>Concentration</b> = powder in the vial ÷ water added. 10 mg ÷ 2 mL = 5 mg/mL.</p><p>2. <b>Volume</b> = amount per injection ÷ concentration. 1.5 mg ÷ 5 mg/mL = 0.3 mL.</p><p>3. <b>Units</b> on a U‑100 insulin syringe = mL × 100. 0.3 mL = 30 units.</p><p>Remember mcg ÷ 1000 = mg. The example numbers are for showing the arithmetic only, not a suggested amount.</p>'
         if L=='en' else '<h2>Cómo funcionan las cuentas</h2><p>1. <b>Concentración</b> = polvo en el vial ÷ agua agregada. 10 mg ÷ 2 mL = 5 mg/mL.</p><p>2. <b>Volumen</b> = cantidad por inyección ÷ concentración. 1.5 mg ÷ 5 mg/mL = 0.3 mL.</p><p>3. <b>Unidades</b> en una jeringa de insulina U‑100 = mL × 100. 0.3 mL = 30 unidades.</p><p>Recuerda: mcg ÷ 1000 = mg. Los números del ejemplo solo muestran la aritmética, no son una cantidad sugerida.</p>')
  cta = ('<div class="card" style="margin-top:30px"><h3>Log it after you draw it</h3><p>Vialog remembers your vial, subtracts every dose and tells you when it runs out. Free, private, no account.</p><div class="cta"><a class="btn" href="'+APPSTORE+'">'+t['ios']+'</a><a class="btn alt" href="'+PLAY+'">'+t['play']+'</a></div></div>'
         if L=='en' else '<div class="card" style="margin-top:30px"><h3>Regístralo después de cargarlo</h3><p>Vialog recuerda tu vial, resta cada dosis y te avisa cuándo se acaba. Gratis, privado, sin cuenta.</p><div class="cta"><a class="btn" href="'+APPSTORE+'">'+t['ios']+'</a><a class="btn alt" href="'+PLAY+'">'+t['play']+'</a></div></div>')
  page=head(t,ct,cd,D+t['calcpage'])+navbar(t)+f'''<div class="wrap" style="max-width:980px;padding-bottom:60px"><h1 style="font-size:clamp(34px,5vw,52px);margin-top:30px">{t['calch']}</h1><p class="lead">{cd}</p>{calc_html(t)}<div class="doc" style="padding:30px 0 0">{how}</div>{cta}<div class="disc">{t['disc']}</div></div>'''+footer(t)
  open(t['calcpage'].lstrip('/'),'w').write(page)
print('built')
