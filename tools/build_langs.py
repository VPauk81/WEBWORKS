"""
Builds the seven language pages of the WEBWORKS site:

    en/index.html  pl/index.html  de/index.html  fr/index.html
    it/index.html  es/index.html  ru/index.html

ONE source page  : src/page-template.html   (English text, normal markup)
ONE set of texts : the TRANSLATIONS object in js/script.js
SHARED resources : css/, js/, images/, videos/, demos/ stay in the site root;
                   every language page links to them as ../css/... etc.

Each generated page already contains its own language's text, <html lang>,
<title>, description, canonical / hreflang links and Open Graph tags, so
search engines and link previews see the right language without running JS.
The JS still runs applyLanguage(<page language>) on load (same texts — it only
syncs the intro video and the few strings built at runtime).

After changing the template or any translation, run from the site root:

    python tools/build_langs.py

and commit the regenerated xx/index.html files together with the change.
Never edit xx/index.html by hand — the next build overwrites it.
"""

import html
import importlib.util
import json
import os
import re
import sys
from html.parser import HTMLParser

sys.dont_write_bytecode = True      # the legal-text modules are loaded from files: leave no tools/__pycache__ behind

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATE = os.path.join(ROOT, "src", "page-template.html")
SCRIPT = os.path.join(ROOT, "js", "script.js")
CONFIG = os.path.join(ROOT, "tools", "site.config.json")
SITE = json.load(open(CONFIG, encoding="utf-8"))["base_url"]      # single source of the site address
if not SITE.startswith("https://") or not SITE.endswith("/"):
    sys.exit("build_langs: base_url in tools/site.config.json must start with https:// and end with /")
GITHUB_PROFILE = "https://github.com/VPauk81"                       # real public profile, used in sameAs
# Privacy Policy / Legal Notice pages (xx/privacy/, xx/impressum/): while false they are noindex and not in sitemap.xml
LEGAL_READY = bool(json.load(open(CONFIG, encoding="utf-8")).get("legal_pages_ready", False))
LEGAL_DOCS = ("privacy", "impressum")

LANGS = ["en", "pl", "de", "fr", "it", "es", "ru"]
OG_LOCALE = {"en": "en_GB", "pl": "pl_PL", "de": "de_DE", "fr": "fr_FR",
             "it": "it_IT", "es": "es_ES", "ru": "ru_RU"}

# attribute-translation markers -> the attribute they fill (same as ATTR_MAP in js/script.js)
ATTR_MAP = [
    ("data-i18n-placeholder", "placeholder"),
    ("data-i18n-alt", "alt"),
    ("data-i18n-title", "title"),
    ("data-i18n-aria", "aria-label"),
    ("data-i18n-label", "data-label"),
]
LANGUAGE_NAMES = [("en", "English"), ("pl", "Polish"), ("de", "German"), ("fr", "French"),
                  ("it", "Italian"), ("es", "Spanish"), ("ru", "Russian")]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "source", "track", "wbr"}
SHARED_DIRS = "css|js|images|videos|demos"


def fail(msg):
    sys.exit("build_langs: " + msg)


# ---------------------------------------------------------------- translations
def load_translations():
    js = open(SCRIPT, encoding="utf-8").read()
    start = js.index("var TRANSLATIONS = {")
    body = js[start:js.index("\n  };", start)]
    out = {}
    for i, lang in enumerate(LANGS):
        m = re.search(r"\n    %s: \{\n(.*?)\n    \}" % lang, body, re.S)
        if not m:
            fail("language block '%s' not found in js/script.js" % lang)
        block = re.sub(r"^\s*//.*$", "", m.group(1), flags=re.M)
        pairs = re.findall(r'(?:^|[,{\s])"?([A-Za-z_][\w]*)"?\s*:\s*"((?:[^"\\]|\\.)*)"', block)
        d = {}
        for k, v in pairs:
            # the texts use no escapes except possibly \" and \\ ; decode those
            d[k] = re.sub(r"\\(.)", r"\1", v)
        out[lang] = d
    keys = set(out["en"])
    for lang in LANGS:
        if set(out[lang]) != keys:
            fail("key sets differ: %s missing %s / extra %s" % (
                lang, sorted(keys - set(out[lang]))[:10], sorted(set(out[lang]) - keys)[:10]))
    return out


# ---------------------------------------------------------------- template scan
class Scanner(HTMLParser):
    """Records where every translatable element / attribute sits in the raw text."""

    def __init__(self, text):
        super().__init__(convert_charrefs=False)
        self.text = text
        self.line_starts = [0]
        for m in re.finditer("\n", text):
            self.line_starts.append(m.end())
        self.starttags = []      # (offset, raw start tag, attrs dict)
        self.contents = []       # (content_start, content_end, key)
        self.open = []           # [tag, key, content_start, depth]

    def abs_pos(self):
        line, col = self.getpos()
        return self.line_starts[line - 1] + col

    def handle_starttag(self, tag, attrs):
        raw = self.get_starttag_text()
        pos = self.abs_pos()
        a = dict(attrs)
        if any(k in a for k, _ in ATTR_MAP) or "data-i18n" in a:
            self.starttags.append((pos, raw, a))
        for o in self.open:
            if o[0] == tag:
                o[3] += 1
        if "data-i18n" in a and tag not in VOID:
            self.open.append([tag, a["data-i18n"], pos + len(raw), 1])

    def handle_startendtag(self, tag, attrs):
        raw = self.get_starttag_text()
        a = dict(attrs)
        if any(k in a for k, _ in ATTR_MAP) or "data-i18n" in a:
            self.starttags.append((self.abs_pos(), raw, a))

    def handle_endtag(self, tag):
        pos = self.abs_pos()
        for o in reversed(self.open):
            if o[0] == tag:
                o[3] -= 1
                if o[3] == 0:
                    self.contents.append((o[2], pos, o[1]))
                    self.open.remove(o)
                break


def set_attr(tag_text, name, value):
    value = html.escape(value, quote=True)
    pat = re.compile(r'(\s%s=")[^"]*(")' % re.escape(name))
    if pat.search(tag_text):
        return pat.sub(lambda m: m.group(1) + value + m.group(2), tag_text, count=1)
    end = len(tag_text) - (2 if tag_text.endswith("/>") else 1)
    return tag_text[:end].rstrip() + ' %s="%s"' % (name, value) + tag_text[end:]


# ---------------------------------------------------------------- one page
def build_page(tpl, scan, lang, dicts):
    d = dicts[lang]
    edits = []   # (start, end, replacement)

    for start, end, key in scan.contents:
        if key not in d:
            continue
        inner = tpl[start:end]
        if "<" in inner:
            fail("data-i18n=\"%s\" has child elements — the JS would wipe them; fix the template" % key)
        edits.append((start, end, html.escape(d[key], quote=False)))

    for pos, raw, a in scan.starttags:
        new = raw
        if "data-i18n" in a and raw.lower().startswith("<meta") and a["data-i18n"] in d:
            new = set_attr(new, "content", d[a["data-i18n"]])
        for marker, target in ATTR_MAP:
            if marker in a and a[marker] in d:
                new = set_attr(new, target, d[a[marker]])
        if new != raw:
            edits.append((pos, pos + len(raw), new))

    edits.sort()
    for i in range(1, len(edits)):
        if edits[i][0] < edits[i - 1][1]:
            fail("overlapping edits near offset %d" % edits[i][0])
    out = []
    last = 0
    for s, e, r in edits:
        out.append(tpl[last:s])
        out.append(r)
        last = e
    out.append(tpl[last:])
    page = "".join(out)

    # <html lang>
    page = page.replace('<html lang="en"', '<html lang="%s"' % lang, 1)

    page = page.replace("{{BASE}}", SITE)

    # the gallery shows each example in the language of the page (the live project has ru / pl / en / de)
    page = re.sub(r"(images/shots/([a-z-]+))-en\.jpg",
                  lambda m: "%s-%s.jpg" % (m.group(1), "en" if m.group(2) == "arduino" and lang not in ("ru", "pl", "de") else lang), page)

    # shared resources live one level up
    page = re.sub(r'((?:src|href)=")(?=(?:%s)/)' % SHARED_DIRS, r"\1../", page)
    page = page.replace('fetch("version.json', 'fetch("../version.json')

    # address of this page + its six translations
    url = SITE + lang + "/"
    page = page.replace('<meta property="og:url" content="%s">' % SITE,
                        '<meta property="og:url" content="%s">' % url)
    # og:locale = this page's language; og:locale:alternate = every OTHER language of the site (all seven written here)
    page = re.sub(r'<meta property="og:locale:alternate" content="[a-z]{2}_[A-Z]{2}">\n', "", page)
    others = "".join('<meta property="og:locale:alternate" content="%s">\n' % OG_LOCALE[l] for l in LANGS if l != lang)
    page, n = re.subn(r'<meta property="og:locale" content="[a-z]{2}_[A-Z]{2}">\n',
                      lambda m: '<meta property="og:locale" content="%s">\n%s' % (OG_LOCALE[lang], others), page, count=1)
    if n != 1:
        fail("og:locale not found in the template")
    alts = "".join('<link rel="alternate" hreflang="%s" href="%s%s/">\n' % (l, SITE, l) for l in LANGS)
    alts += '<link rel="alternate" hreflang="x-default" href="%sen/">\n' % SITE
    page = page.replace('<link rel="canonical" href="%s">\n' % SITE,
                        '<link rel="canonical" href="%s">\n%s' % (url, alts))

    # Schema.org ProfessionalService (JSON-LD) in this page's language — real facts only:
    # name, what is offered, area (Europe), languages, address of the page, public GitHub profile.
    # Deliberately NOT included: street address, phone, e-mail, ratings, reviews, prices (none confirmed / public).
    schema = {
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "@id": SITE + "#webworks",
        "name": "WEBWORKS",
        "url": url,
        "image": SITE + "images/og-image.jpg",
        "description": d["meta_description"],
        "inLanguage": lang,
        "areaServed": {"@type": "Place", "name": "Europe"},
        "availableLanguage": [{"@type": "Language", "name": n, "alternateName": c}
                              for c, n in LANGUAGE_NAMES],
        "makesOffer": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": d[k]}}
                       for k in ("srv_1_t", "srv_2_t", "srv_3_t", "srv_4_t")],
        "sameAs": [GITHUB_PROFILE],
    }
    page = page.replace("<!--SCHEMA-->",
                        '<script type="application/ld+json">\n%s\n</script>' % json.dumps(schema, ensure_ascii=False, indent=2))

    # language switcher: ordinary links to the other language pages
    def flag_link(m):
        code, flag, label = m.group(1), m.group(2), m.group(3)
        cur = ' aria-current="page"' if code == lang else ""
        return '<a href="../%s/" hreflang="%s" lang="%s" data-lang="%s"%s>%s%s</a>' % (
            code, code, code, code, cur, flag, label)
    page, n = re.subn(r'<button type="button" data-lang="([a-z]{2})" aria-pressed="(?:true|false)">(<img [^>]*>)([A-Z]{2})</button>',
                      flag_link, page)
    if n != len(LANGS):
        fail("expected %d language buttons in the template, found %d" % (len(LANGS), n))

    # intro video of this language from the start
    page = page.replace('data-key="en"', 'data-key="%s"' % lang, 1)
    page = page.replace("videos/webworks-en.mp4", "videos/webworks-%s.mp4" % lang)

    banner = ("<!-- GENERATED by tools/build_langs.py from src/page-template.html + js/script.js (%s).\n"
              "     Do not edit this file by hand: change the template or the translations and run the build again. -->\n" % lang.upper())
    page = re.sub(r"<!-- SOURCE of the seven language pages.*?-->\n", "", page, count=1, flags=re.S)
    page = page.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n" + banner, 1)
    return page


def main():
    tpl = open(TEMPLATE, encoding="utf-8", newline="").read()
    tpl = tpl.replace("\r\n", "\n")
    dicts = load_translations()
    scan = Scanner(tpl)
    scan.feed(tpl)
    scan.close()
    if scan.open:
        fail("unclosed translatable elements: %s" % [o[1] for o in scan.open])
    used = {k for _, _, k in scan.contents} | {a["data-i18n"] for _, _, a in scan.starttags if "data-i18n" in a}
    missing = sorted(k for k in used if k not in dicts["en"])
    if missing:
        print("warning: keys used in the template but not translated:", missing)
    for lang in LANGS:
        page = build_page(tpl, scan, lang, dicts)
        if not LEGAL_READY:
            # the legal pages are drafts with [REQUIRES OWNER INPUT] placeholders: no footer links to them yet
            # (the links stay in the template and come back by themselves once legal_pages_ready is true)
            page, n = re.subn(r'\n[ \t]*<a href="(?:privacy|impressum)/" data-i18n="footer_(?:privacy|impressum)">[^<]*</a>', "", page)
            if n != 2:
                fail("expected 2 footer links to the legal pages in %s, found %d" % (lang, n))
        folder = os.path.join(ROOT, lang)
        os.makedirs(folder, exist_ok=True)
        with open(os.path.join(folder, "index.html"), "w", encoding="utf-8", newline="\n") as f:
            f.write(page)
        print("built %s/index.html  (%d texts)" % (lang, len(scan.contents)))
    # legal pages: texts in tools/legal_texts*.py, layout in tools/build_legal.py
    spec = importlib.util.spec_from_file_location("build_legal", os.path.join(ROOT, "tools", "build_legal.py"))
    build_legal = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(build_legal)
    built = build_legal.build_all(ROOT, SITE, LANGS, dicts, tpl, LEGAL_READY)
    print("built %d legal pages (%s)  indexable: %s" % (len(built), ", ".join(LEGAL_DOCS), "yes" if LEGAL_READY else "NO - draft, noindex, not in sitemap"))
    write_root_files()


def write_root_files():
    """Root redirect page, sitemap.xml and robots.txt - all take the address from tools/site.config.json."""
    root_tpl = open(os.path.join(ROOT, "src", "root-redirect.html"), encoding="utf-8").read()
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(root_tpl.replace("{{BASE}}", SITE))
    urls = []
    for lang in LANGS:
        links = "".join('    <xhtml:link rel="alternate" hreflang="%s" href="%s%s/"/>\n' % (l, SITE, l) for l in LANGS)
        links += '    <xhtml:link rel="alternate" hreflang="x-default" href="%sen/"/>\n' % SITE
        urls.append("  <url>\n    <loc>%s%s/</loc>\n%s  </url>\n" % (SITE, lang, links))
    if LEGAL_READY:
        for doc in LEGAL_DOCS:
            for lang in LANGS:
                links = "".join('    <xhtml:link rel="alternate" hreflang="%s" href="%s%s/%s/"/>\n' % (l, SITE, l, doc) for l in LANGS)
                links += '    <xhtml:link rel="alternate" hreflang="x-default" href="%sen/%s/"/>\n' % (SITE, doc)
                urls.append("  <url>\n    <loc>%s%s/%s/</loc>\n%s  </url>\n" % (SITE, lang, doc, links))
    sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n'
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
               + "".join(urls) + "</urlset>\n")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write(sitemap)
    robots = ("# Generated by tools/build_langs.py\n"
              "User-agent: *\nAllow: /\n\n"
              "Sitemap: %ssitemap.xml\n" % SITE)
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write(robots)
    print("built index.html (redirect), sitemap.xml, robots.txt  for", SITE)


if __name__ == "__main__":
    main()
