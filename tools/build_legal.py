# -*- coding: utf-8 -*-
"""
Builds the legal pages of the WEBWORKS site (called by tools/build_langs.py - run THAT script, not this one):

    xx/privacy/index.html      Privacy Policy        (xx = en pl de fr it es ru)
    xx/impressum/index.html    Legal Notice / Impressum

Texts:  tools/legal_texts.py, tools/legal_texts_de_fr.py, tools/legal_texts_it_es_ru.py
Layout: same header / footer / colours as the main pages (css/style.css) + css/legal.css. No JavaScript is loaded on
        these pages (no visit statistics are sent from them).

While tools/site.config.json has "legal_pages_ready": false the pages are <meta name="robots" content="noindex, follow">
and are NOT listed in sitemap.xml (they still contain [REQUIRES OWNER INPUT] placeholders).
"""

import datetime
import html
import importlib.util
import os
import re
import sys

DOCS = ("privacy", "impressum")
FLAG = {"en": "gb", "pl": "pl", "de": "de", "fr": "fr", "it": "it", "es": "es", "ru": "ru"}
LEGAL_CSS_VERSION = "1"
TODO_LABEL = "[REQUIRES OWNER INPUT]"          # exactly this text, in every language

# the favicon and font links are the same as on the main pages
HEAD_COMMON = """<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%23101A21'/%3E%3Ctext x='32' y='42' font-family='Arial,sans-serif' font-size='30' font-weight='700' fill='%232F7D68' text-anchor='middle'%3EW%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&amp;family=Inter:wght@400;500;600&amp;display=swap">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&amp;family=Inter:wght@400;500;600&amp;display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&amp;family=Inter:wght@400;500;600&amp;display=swap" rel="stylesheet"></noscript>"""

BRAND = """<a href="../" class="brand">
      <svg class="brand-icon" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="8" fill="#101A21"/>
        <path d="M8 11 L12 21 L16 13 L20 21 L24 11" stroke="#2F7D68" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </svg>
      WEBWORKS
    </a>"""


def fail(msg):
    sys.exit("build_legal: " + msg)


# ---------------------------------------------------------------- load + validate the texts
def _load_module(path):
    spec = importlib.util.spec_from_file_location("legal_texts_" + os.path.basename(path)[:-3], path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def load_texts(tools_dir, langs):
    legal = {}
    for name in ("legal_texts.py", "legal_texts_de_fr.py", "legal_texts_it_es_ru.py"):
        mod = _load_module(os.path.join(tools_dir, name))
        for lang, data in mod.LEGAL.items():
            if lang in legal:
                fail("language '%s' is defined twice in the legal texts" % lang)
            legal[lang] = data
    missing = [l for l in langs if l not in legal]
    if missing:
        fail("legal texts missing for: %s" % missing)
    check_texts(legal, langs)
    return legal


def _shape(body):
    """(bullets, placeholders, link tokens) of a section body - must be identical in every language."""
    bullets = len(re.findall(r"(?m)^- ", body))
    todos = len(re.findall(r"\[\[.+?\]\]", body))
    tokens = sorted(re.findall(r"\{(?:ref:[a-z]+|impressum|privacy)\}", body))
    return bullets, todos, tokens


def check_texts(legal, langs):
    en = legal["en"]
    for lang in langs:
        d = legal[lang]
        if set(d["ui"]) != set(en["ui"]):
            fail("%s: ui keys differ" % lang)
        for doc in DOCS:
            if [s[0] for s in d[doc]["sections"]] != [s[0] for s in en[doc]["sections"]]:
                fail("%s/%s: section ids/order differ from English" % (lang, doc))
            ids = {s[0] for s in d[doc]["sections"]}
            for sid, heading, body in d[doc]["sections"]:
                if not heading.strip() or not body.strip():
                    fail("%s/%s/%s: empty heading or body" % (lang, doc, sid))
                for ref in re.findall(r"\{ref:([a-z]+)\}", body):
                    if ref not in ids:
                        fail("%s/%s/%s: {ref:%s} points to a missing section" % (lang, doc, sid, ref))
                if re.search(r"\{[^}]*\}", re.sub(r"\{(?:ref:[a-z]+|impressum|privacy)\}", "", body)):
                    fail("%s/%s/%s: unknown {token}" % (lang, doc, sid))
                if body.count("[[") != body.count("]]"):
                    fail("%s/%s/%s: unbalanced [[ ]]" % (lang, doc, sid))
            for (sid, _, body_en), (_, _, body_l) in zip(en[doc]["sections"], d[doc]["sections"]):
                if _shape(body_en) != _shape(body_l):
                    fail("%s/%s/%s: bullets / placeholders / links differ from English: %s vs %s"
                         % (lang, doc, sid, _shape(body_l), _shape(body_en)))


# ---------------------------------------------------------------- rendering
def _inline(text, lang, legal, doc):
    s = html.escape(text, quote=False)
    s = re.sub(r"\[\[(.+?)\]\]",
               lambda m: '<mark class="owner-todo">%s — %s</mark>' % (TODO_LABEL, m.group(1)), s)

    def ref(m):
        sid = m.group(1)
        heading = dict((i, h) for i, h, _ in legal[lang][doc]["sections"])[sid]
        return '<a href="#sec-%s">%s</a>' % (sid, html.escape(heading, quote=False))   # "sec-" prefix: ids like "contact" would pick up the main site's #contact styles
    s = re.sub(r"\{ref:([a-z]+)\}", ref, s)
    s = s.replace("{impressum}", '<a href="../impressum/">%s</a>' % html.escape(legal[lang]["impressum"]["title"], quote=False))
    s = s.replace("{privacy}", '<a href="../privacy/">%s</a>' % html.escape(legal[lang]["privacy"]["title"], quote=False))
    return s


def _body_html(body, lang, legal, doc):
    out = []
    for block in body.strip().split("\n\n"):
        lines = [l.strip() for l in block.strip().split("\n") if l.strip()]
        if lines and all(l.startswith("- ") for l in lines):
            out.append("<ul>\n" + "\n".join("  <li>%s</li>" % _inline(l[2:], lang, legal, doc) for l in lines) + "\n</ul>")
        else:
            out.append("<p>%s</p>" % _inline(" ".join(lines), lang, legal, doc))
    return "\n".join(out)


def _alternates(site, doc, langs):
    out = "".join('<link rel="alternate" hreflang="%s" href="%s%s/%s/">\n' % (l, site, l, doc) for l in langs)
    out += '<link rel="alternate" hreflang="x-default" href="%sen/%s/">\n' % (site, doc)
    return out


def build_page(site, lang, doc, legal, dicts, langs, ready, main_css_version):
    d = dicts[lang]
    t = legal[lang][doc]
    ui = legal[lang]["ui"]
    title = t["title"]
    url = "%s%s/%s/" % (site, lang, doc)

    langlinks = "\n        ".join(
        '<a href="../../%s/%s/" hreflang="%s" lang="%s" data-lang="%s"%s><img class="lang-flag" src="https://flagcdn.com/24x18/%s.png" alt="">%s</a>'
        % (l, doc, l, l, l, ' aria-current="page"' if l == lang else "", FLAG[l], l.upper()) for l in langs)

    sections = "\n\n".join(
        '<h2 id="sec-%s">%s</h2>\n%s' % (sid, html.escape(heading, quote=False), _body_html(body, lang, legal, doc))
        for sid, heading, body in t["sections"])

    robots = "" if ready else '<meta name="robots" content="noindex, follow">\n'
    year = datetime.date.today().year
    updated = ""
    if doc == "privacy":
        updated = '<p class="legal-meta">%s <mark class="owner-todo">%s — %s</mark></p>' % (
            html.escape(ui["updated"], quote=False), TODO_LABEL, html.escape(ui["date_hint"], quote=False))

    esc = lambda s: html.escape(s, quote=True)
    return """<!DOCTYPE html>
<!-- GENERATED by tools/build_langs.py (tools/build_legal.py) from tools/legal_texts*.py (%(LANG)s, %(doc)s).
     Do not edit this file by hand: change the texts and run the build again.
     DRAFT: the text contains [REQUIRES OWNER INPUT] placeholders for details only the owner can supply. The legal
     requirements depend on the country and the legal status of the provider - have the finished text checked by the
     owner and a qualified specialist before "legal_pages_ready" is set to true in tools/site.config.json. -->
<html lang="%(lang)s" translate="no">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="google" content="notranslate">
%(robots)s<title>%(title_e)s | WEBWORKS</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(url)s">
%(alts)s<meta property="og:type" content="website">
<meta property="og:site_name" content="WEBWORKS">
<meta property="og:title" content="%(title_e)s | WEBWORKS">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(url)s">
%(head_common)s
<link rel="stylesheet" href="../../css/style.css?v=%(cssv)s">
<link rel="stylesheet" href="../../css/legal.css?v=%(legalv)s">
</head>
<body>

<header class="site-header">
  <div class="wrap nav-row">
    %(brand)s

    <nav class="nav-links" aria-label="%(aria_main)s">
      <a href="../#services">%(nav_services)s</a>
      <a href="../#projects">%(nav_projects)s</a>
      <a href="../#process">%(nav_process)s</a>
      <a href="../#contact">%(nav_contact)s</a>
    </nav>

    <div class="nav-right">
      <div class="lang-switch" role="group" aria-label="%(aria_lang)s">
        %(langlinks)s
      </div>
    </div>
  </div>
</header>

<main id="main" class="legal">
  <div class="wrap legal-wrap">
    <p class="legal-back"><a href="../">%(back)s</a></p>
    <h1>%(title_h)s</h1>
    %(updated)s

%(sections)s
  </div>
</main>

<footer class="site-footer">
  <div class="wrap">
    <div class="footer-row">
      <span>&copy; 2015&ndash;%(year)s WEBWORKS.&#32;<span>%(rights)s</span></span>
      <nav class="footer-links" aria-label="%(aria_footer)s">
        <a href="../#services">%(nav_services)s</a>
        <a href="../#projects">%(nav_projects)s</a>
        <a href="../#contact">%(nav_contact)s</a>
        <a href="../privacy/"%(cur_privacy)s>%(f_privacy)s</a>
        <a href="../impressum/"%(cur_impressum)s>%(f_impressum)s</a>
      </nav>
    </div>
  </div>
</footer>

</body>
</html>
""" % {
        "LANG": lang.upper(), "doc": doc, "lang": lang, "robots": robots,
        "title_e": esc(title), "title_h": html.escape(title, quote=False), "desc": esc(t["description"]),
        "url": url, "alts": _alternates(site, doc, langs), "head_common": HEAD_COMMON,
        "cssv": main_css_version, "legalv": LEGAL_CSS_VERSION, "brand": BRAND,
        "aria_main": esc(d["aria_nav_main"]), "aria_lang": esc(d["aria_lang"]), "aria_footer": esc(d["aria_nav_footer"]),
        "nav_services": html.escape(d["nav_services"], quote=False), "nav_projects": html.escape(d["nav_projects"], quote=False),
        "nav_process": html.escape(d["nav_process"], quote=False), "nav_contact": html.escape(d["nav_contact"], quote=False),
        "langlinks": langlinks, "back": html.escape(ui["back"], quote=False), "updated": updated, "sections": sections,
        "year": year, "rights": html.escape(d["footer_rights"], quote=False),
        "f_privacy": html.escape(d["footer_privacy"], quote=False), "f_impressum": html.escape(d["footer_impressum"], quote=False),
        "cur_privacy": ' aria-current="page"' if doc == "privacy" else "",
        "cur_impressum": ' aria-current="page"' if doc == "impressum" else "",
    }


def build_all(root, site, langs, dicts, template_text, ready):
    """Writes xx/privacy/index.html and xx/impressum/index.html. Returns the list of (lang, doc) built."""
    legal = load_texts(os.path.join(root, "tools"), langs)
    m = re.search(r"css/style\.css\?v=(\d+)", template_text)
    if not m:
        fail("css/style.css?v=N not found in src/page-template.html")
    for lang in langs:
        for key in ("aria_nav_main", "aria_lang", "aria_nav_footer", "footer_rights", "footer_privacy", "footer_impressum",
                    "nav_services", "nav_projects", "nav_process", "nav_contact"):
            if key not in dicts[lang]:
                fail("translation key '%s' missing for %s" % (key, lang))
    built = []
    for lang in langs:
        for doc in DOCS:
            page = build_page(site, lang, doc, legal, dicts, langs, ready, m.group(1))
            folder = os.path.join(root, lang, doc)
            os.makedirs(folder, exist_ok=True)
            with open(os.path.join(folder, "index.html"), "w", encoding="utf-8", newline="\n") as f:
                f.write(page)
            built.append((lang, doc))
    return built
