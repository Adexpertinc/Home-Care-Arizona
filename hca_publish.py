#!/usr/bin/env python3
"""AdExpert Home Care Arizona publisher (v2, 2026-12-11: blog post publish and queue for the blog writer chain; v1 2026-12-11). Modeled on omni_publish.py.
homecarearizona.com is a static site in GitHub (Adexpertinc/Home-Care-Arizona): every push to main is built and served by Railway
(Caddy, see the repo's Caddyfile). It is not WordPress. The repo holds the built pages, so this edits the built pages in place.

Commands:
  edit --page /path/ --old F --new F [--message M] [--dry-run]
        replace exactly one occurrence of the text in file F with the text in file G on one page, check, commit, push
  undo --commit SHA        revert one commit and push
  info                     print the clone path, the current version and the last commits (also clones the repo when missing)
  publish --post FOLDER --dry-run      build the blog post into a temp copy, run every check, change nothing
  publish --post FOLDER [--at "YYYY-MM-DD HH:MM"]
                                       queue it on the scheduled-posts branch (default: tomorrow 9:00 AM Phoenix);
                                       GitHub Actions publishes it at that time, Railway deploys main; the Mac can be off
  publish --post FOLDER --now          build, check, commit and push now
  queue | unqueue --slug SLUG          list queued posts / remove one
  run-due --site DIR --queue DIR       (GitHub Actions only) publish every queued post that is due
A post FOLDER is the blog chain folder: post-info.txt, publish.html, images/*, optional podcast/embed.html.

Every real change bumps the version (YYYY.MM.DD-N · Claude) in the footer "Version ..." line, <meta name="site-version"> and /version.txt.
Any failed check stops before anything is written to the live repo. The repo-only key is _system/github_homecarearizona_token.txt (never printed).
Environment: HCA_SITE (clone path, default ~/hca-site, or /tmp/hca-site when the home disk has under 1.5 GB free).
"""
import argparse, atexit, datetime as dt, glob, html, json, os, re, shutil, subprocess, sys, tempfile
from zoneinfo import ZoneInfo

TZ = ZoneInfo("America/Phoenix")
ORIGIN = "https://homecarearizona.com"
REPO = "https://github.com/Adexpertinc/Home-Care-Arizona.git"
_HERE = os.path.dirname(os.path.abspath(__file__))
_TOKEN = os.path.join(os.path.dirname(_HERE), "github_homecarearizona_token.txt")
if not os.path.isfile(_TOKEN): _TOKEN = os.path.expanduser("~/mnt/AdExpert-Blogs/_system/github_homecarearizona_token.txt")
_dflt = "~/hca-site" if shutil.disk_usage(os.path.expanduser("~")).free > 1.5e9 else "/tmp/hca-site"
SITE = os.path.expanduser(os.environ.get("HCA_SITE", _dflt))
AUTHOR = "Claude"

def die(msg, code=2): print("STOP:", msg); sys.exit(code)
def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s):
    """Write by replacing the file (never writing into it), so hard-linked dry-run copies never touch the clone."""
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = p + ".tmp-hca"
    with open(tmp, "w", encoding="utf-8") as fh: fh.write(s)
    os.replace(tmp, p)

# ---- login with the repo-only key (own clone, outside Sam's folders) ----
if os.path.isfile(_TOKEN) and "run-due" not in sys.argv[1:2]:
    _ap = os.path.expanduser("~/.hca_askpass.sh")
    if not os.path.exists(_ap):
        open(_ap, "w").write('#!/bin/sh\ncase "$1" in *Username*) echo x-access-token;; *) tr -d " \\r\\n" < "%s";; esac\n' % _TOKEN)
        os.chmod(_ap, 0o700)
    os.environ.update(GIT_ASKPASS=_ap, GIT_TERMINAL_PROMPT="0",
                      GIT_AUTHOR_NAME="Adexpertinc (Claude)", GIT_AUTHOR_EMAIL="info@adexpert.io",
                      GIT_COMMITTER_NAME="Adexpertinc (Claude)", GIT_COMMITTER_EMAIL="info@adexpert.io")
    if not os.path.isdir(os.path.join(SITE, ".git")):
        _r = subprocess.run(["git", "clone", "-q", "--depth", "50", REPO, SITE], capture_output=True, text=True)
        if _r.returncode: die("could not clone Home-Care-Arizona with the saved token: " + _r.stderr.strip()[-300:])

def git(d, *a, check=True):
    r = subprocess.run(["git", "-C", d, *a], capture_output=True, text=True)
    if check and r.returncode: die(f"git {' '.join(a)} failed: {(r.stderr or r.stdout).strip()[-400:]}")
    return r.stdout.strip()
def pages(site): return [p for p in glob.glob(os.path.join(site, "**", "*.html"), recursive=True) if "/.git/" not in p]

def check_page(path_label, s):
    """Checks on one page's new content. Returns a list of problems."""
    errs = []
    if s.count("<html") > 1 or "</html>" not in s: errs.append(f"broken page {path_label}")
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try: json.loads(j)
        except Exception as e: errs.append(f"JSON-LD does not parse on {path_label}: {e}")
    if s.count("<h1") > 1 and "<article" in s: errs.append(f"{path_label} would have more than one h1")
    return errs

def stamp(site, author=AUTHOR, prev=None):
    vf = os.path.join(site, "version.txt")
    if prev is None: prev = rd(vf).split("\n")[0].strip() if os.path.exists(vf) else ""
    today = dt.datetime.now(TZ).strftime("%Y.%m.%d")
    n = int(prev.split("-")[1]) + 1 if prev.startswith(today + "-") else 1
    v = f"{today}-{n}"
    for f in pages(site):
        s = rd(f); o = s
        s = re.sub(r'(<p class="site-version"[^>]*>)Version [^<]*(</p>)', rf"\g<1>Version {v} · {author}\2", s)
        if '<meta name="site-version"' in s:
            s = re.sub(r'<meta name="site-version" content="[^"]*">', f'<meta name="site-version" content="{v}">', s)
        if s != o: wr(f, s)
    wr(vf, v + "\n")
    return v

def fresh_site():
    if not os.path.isdir(os.path.join(SITE, ".git")): die(f"{SITE} is not the Home Care Arizona git repo")
    if git(SITE, "status", "--porcelain"): die(f"{SITE} has uncommitted changes - commit or discard them first (someone may be mid-edit)")
    if git(SITE, "rev-parse", "--abbrev-ref", "HEAD") != "main": die("Home Care Arizona repo is not on main")
    git(SITE, "pull", "--rebase", "-q", "origin", "main")

def commit_push(msg):
    git(SITE, "add", "-A")
    git(SITE, "commit", "-q", "-m", msg + "\n\nCo-Authored-By: Claude <noreply@anthropic.com>")
    r = subprocess.run(["git", "-C", SITE, "push", "-q", "origin", "main"], capture_output=True, text=True)
    if r.returncode:
        git(SITE, "reset", "-q", "--hard", "HEAD~1")
        die("push rejected (someone pushed at the same time?) - nothing went live, run the command again: " + r.stderr.strip()[-300:])
    return git(SITE, "rev-parse", "--short", "HEAD")

def page_file(page):
    page = page.strip()
    return os.path.join(SITE, page.lstrip("/")) if page.endswith(".html") else os.path.join(SITE, page.strip("/"), "index.html") if page.strip("/") else os.path.join(SITE, "index.html")

def cmd_edit(a):
    fresh_site()
    f = page_file(a.page)
    if not os.path.isfile(f): die(f"no page {a.page}")
    old, new = rd(a.old), rd(a.new)
    s = rd(f); n = s.count(old)
    if n != 1: die(f"the old text appears {n} times on {a.page}; it must appear exactly once")
    s2 = s.replace(old, new, 1)
    errs = check_page(a.page, s2)
    if errs: die("checks failed, nothing changed:\n  - " + "\n  - ".join(errs))
    if a.dry_run: print("DRY RUN OK:", a.page); return
    wr(f, s2)
    v = stamp(SITE); sha = commit_push(f"{a.message or 'Edit ' + a.page} ({v})")
    print(f"PUSHED {sha}, version {v}. Undo: hca_publish.py undo --commit {sha}")

def cmd_undo(a):
    fresh_site()
    vf = os.path.join(SITE, "version.txt")
    prev = rd(vf).split("\n")[0].strip() if os.path.exists(vf) else ""
    git(SITE, "revert", "--no-edit", a.commit)
    v = stamp(SITE, prev=prev); git(SITE, "add", "-A"); git(SITE, "commit", "-q", "--amend", "--no-edit")
    r = subprocess.run(["git", "-C", SITE, "push", "-q", "origin", "main"], capture_output=True, text=True)
    if r.returncode: git(SITE, "reset", "-q", "--hard", "HEAD~1"); die("push rejected, nothing changed: " + r.stderr[-300:])
    print(f"REVERTED {a.commit}, version {v}")

def cmd_info(a):
    print("site:", SITE); print("version:", rd(os.path.join(SITE, "version.txt")).strip() if os.path.exists(os.path.join(SITE, "version.txt")) else "?")
    print(git(SITE, "log", "--oneline", "-5"))

# ======================================================================================
# v2 (2026-12-11, Sam: "build a publisher"): blog posts for the blog writer chain,
# modeled on omni_publish.py. Builds /blog/SLUG/ from the newest live post as the template,
# adds the post to every list (blog, category, author, home page, sidebars, counts, sitemap),
# and either pushes now or queues it on the scheduled-posts branch; GitHub Actions
# (.github/workflows/publish-scheduled.yml) publishes it when due and Railway deploys main.
# ======================================================================================
QUEUE = os.path.expanduser(os.environ.get("HCA_QUEUE", SITE + "-queue"))
QBRANCH = "scheduled-posts"
BRAND = "Home Care Powered by AUAF"

def slugify(t, n=80):
    t = re.sub(r"[^a-z0-9]+", "-", html.unescape(re.sub(r"<[^>]+>", "", t)).lower()).strip("-")
    return t[:n].strip("-")
def esc(t): return html.escape(t, quote=True)
def long_date(d): return f"{d:%B} {d.day}, {d.year}"

def img_size(path):
    try:
        from PIL import Image
        with Image.open(path) as im: return im.size
    except Exception: pass
    try:
        b = open(path, "rb").read(64)
        if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
            if b[12:16] == b"VP8X": return (1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little"))
            if b[12:16] == b"VP8 ": return (int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF)
            if b[12:16] == b"VP8L":
                v = int.from_bytes(b[21:25], "little"); return ((v & 0x3FFF) + 1, ((v >> 14) & 0x3FFF) + 1)
    except Exception: pass
    return None

def read_info(folder):
    p = os.path.join(folder, "post-info.txt")
    if not os.path.exists(p): die(f"no post-info.txt in {folder}")
    info = {}
    for line in rd(p).splitlines():
        m = re.match(r"^([A-Za-z0-9 ]+):\s*(.*)$", line)
        if m and m.group(1) not in info: info[m.group(1).strip()] = m.group(2).strip()
    need = ["H1", "SEO Title", "Meta Description", "Slug", "Category", "Featured Image", "Featured Image Alt"]
    miss = [k for k in need if not info.get(k)]
    if miss: die("post-info.txt is missing: " + ", ".join(miss))
    strip = lambda s: re.sub(r"\s*\(\d+ chars\)\s*$", "", s)
    cats = [re.sub(r"\s*\(primary\)", "", c).strip() for c in info["Category"].split(",") if c.strip()]
    prim = next((re.sub(r"\s*\(primary\)", "", c).strip() for c in info["Category"].split(",") if "(primary)" in c), cats[0])
    return {"h1": info["H1"], "title": strip(info["SEO Title"]), "desc": strip(info["Meta Description"]),
            "slug": info["Slug"].strip("/").split("/")[-1], "cats": cats, "cat": prim,
            "tags": [re.sub(r"\s*\(new tag\)", "", t).strip() for t in info.get("Tags", "").split(",") if t.strip()],
            "feat": os.path.basename(info["Featured Image"].split()[0]), "feat_alt": info["Featured Image Alt"]}

def convert_body(body):
    """Blog-writer WordPress HTML -> the live homecarearizona.com post markup."""
    b = re.sub(r"<style>.*?</style>\s*", "", body, flags=re.S)
    b = re.sub(r'\s*(<!-- wp:html -->\s*)?<script type="application/ld\+json"[^>]*>.*?</script>(\s*<!-- /wp:html -->)?', "", b, flags=re.S)
    b = re.sub(r"<!-- /?wp:[^>]*-->\s*", "", b)
    def kt(m):
        inner = re.sub(r"<h3[^>]*>", "<h3>", m.group(1)).strip()
        return f'<aside class="key-takeaways">{inner}</aside>'
    b = re.sub(r'<div style="background-color: #f7f7f7;[^"]*">(.*?Key Takeaways.*?)</div>', kt, b, count=1, flags=re.S)
    def faq(m):
        items = re.findall(r'<details class="ax-faq-item"[^>]*>\s*<summary>(.*?)</summary>\s*<div class="ax-faq-answer">(.*?)</div>\s*</details>', m.group(1), re.S)
        if not items: die("FAQ block found but no questions could be read")
        return '<div class="faq-acc">' + "".join(
            f'<details class="faq-item"><summary><span>{re.sub(r"</?h3[^>]*>", "", q).strip()}</span></summary><div class="faq-a">{a.strip()}</div></details>' for q, a in items) + "</div>"
    b = re.sub(r'<div class="ax-faq">(.*?)</div>\s*(?=<h2|$)', faq, b, count=1, flags=re.S)
    if "ax-faq" in b: die("FAQ block could not be converted (layout changed?)")
    def img(m):
        tag = m.group(0)
        src = re.search(r'src="([^"]+)"', tag).group(1)
        new = "/images/blog/content/" + os.path.basename(src.split("?")[0])
        tag = tag.replace(f'src="{src}"', f'src="{new}"')
        tag = re.sub(r'\s(srcset|sizes)="[^"]*"', "", tag)
        tag = re.sub(r'\sloading="[^"]*"', "", tag)
        return tag.replace("<img ", '<img loading="lazy" decoding="async" ', 1)
    b = re.sub(r"<img\b[^>]*>", img, b)
    b = re.sub(r"(?<!<div class=\"tbl\">)(<table\b.*?</table>)", r'<div class="tbl">\1</div>', b, flags=re.S)
    seen = set()
    def h2(m):
        attrs, text = m.group(1), m.group(2)
        if "id=" in attrs: return m.group(0)
        i = slugify(text); base = i; k = 2
        while i in seen: i = f"{base}-{k}"; k += 1
        seen.add(i)
        return f'<h2 id="{i}"{attrs}>{text}</h2>'
    return re.sub(r"<h2([^>]*)>(.*?)</h2>", h2, b.strip(), flags=re.S)

def cards(site):
    """All blog cards on /blog/, newest first: (slug, date, category, li html)."""
    s = rd(os.path.join(site, "blog", "index.html"))
    out = []
    for c in re.findall(r'<li class="bl-card".*?</div></li>', s, re.S):
        slug = re.search(r'href="/blog/([^"/]+)/"', c).group(1)
        d = re.search(r'datetime="([\d-]+)"', c).group(1)
        cat = re.search(r'class="bl-cat"[^>]*>(.*?)</a>', c)
        out.append((slug, d, html.unescape(cat.group(1)) if cat else "", c))
    if not out: die("no blog cards on /blog/ (layout changed?)")
    return sorted(out, key=lambda x: x[1], reverse=True)

def cat_url(site, name):
    s = rd(os.path.join(site, "blog", "index.html"))
    for href, n in re.findall(r'<a href="(/blog/category/[^"]+/)"[^>]*><span class="bc-name">(.*?)</span>', s):
        if html.unescape(n).strip().lower() == name.strip().lower(): return href, html.unescape(n)
    u = f"/blog/category/{slugify(name)}/"
    if os.path.isfile(os.path.join(site, u.strip("/"), "index.html")): return u, name
    die(f"no category '{name}' on homecarearizona.com - use an existing Arizona category in post-info.txt")

def make_card(p, day):
    url = f"/blog/{p['slug']}/"
    data = esc(" ".join([p["h1"], p["desc"]] + p["cats"] + p["tags"]).lower())
    w, h = p["feat_wh"]
    return (f'<li class="bl-card" data-text="{data}"><a class="bl-pic bl-full" href="{url}" tabindex="-1" aria-hidden="true"><img src="{p["feat_src"]}" '
            f'alt="{esc(p["feat_alt"])}" width="{w}" height="{h}" loading="lazy" decoding="async"></a><div class="bl-body"><div class="bl-row">'
            f'<time class="bl-date" datetime="{day:%Y-%m-%d}">{long_date(day)}</time><a class="bl-cat" href="{p["cat_url"]}">{esc(p["cat"])}</a></div>'
            f'<h3><a href="{url}">{esc(p["h1"])}</a></h3><p>{esc(p["desc"])}</p><a class="bl-more" href="{url}" aria-label="Read more: {esc(p["h1"])}">Read more</a></div></li>')

def home_card(p, day, arrow):
    w, h = p["feat_wh"]
    return (f'<a class="bl-card" href="/blog/{p["slug"]}/"><span class="bl-pic"><img src="{p["feat_src"]}" alt="{esc(p["feat_alt"])}" width="{w}" height="{h}" '
            f'loading="lazy" decoding="async"><span class="bl-cat">{esc(p["cat"])}</span></span><span class="bl-body"><span class="bl-date">{long_date(day)}</span>'
            f'<h3>{esc(p["h1"])}</h3><span class="bl-more">Read more{arrow}</span></span></a>')

def faq_qa(body):
    txt = lambda x: re.sub(r"\s+([,.;:!?)])", r"\1", re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x)))).strip()
    qa = [(txt(q), txt(a)) for q, a in re.findall(r'<details class="faq-item"><summary><span>(.*?)</span></summary><div class="faq-a">(.*?)</div></details>', body, re.S)]
    return [x for x in qa if x[0] and x[1]]

def jsonld(p, day, words, body):
    url = f"{ORIGIN}/blog/{p['slug']}/"
    when = dt.datetime.combine(day, dt.time(9, 0), TZ).isoformat()
    g = [{"@type": "BlogPosting", "headline": p["h1"], "datePublished": when, "dateModified": when, "description": p["desc"],
          "image": ORIGIN + p["feat_src"], "keywords": ", ".join(p["tags"]), "articleSection": p["cats"], "wordCount": words, "inLanguage": "en-US",
          "author": {"@type": "Organization", "name": BRAND, "url": ORIGIN + "/blog/author/home-care-auaf/"},
          "publisher": {"@type": "Organization", "name": BRAND, "url": ORIGIN + "/", "logo": {"@type": "ImageObject", "url": ORIGIN + "/brand/apple-touch-icon.png"}},
          "mainEntityOfPage": url},
         {"@type": "BreadcrumbList", "itemListElement": [
             {"@type": "ListItem", "position": 1, "name": "Home", "item": ORIGIN + "/"},
             {"@type": "ListItem", "position": 2, "name": "Blog", "item": ORIGIN + "/blog/"},
             {"@type": "ListItem", "position": 3, "name": p["cat"], "item": ORIGIN + p["cat_url"]},
             {"@type": "ListItem", "position": 4, "name": p["h1"]}]}]
    qa = faq_qa(body)
    if len(qa) >= 2:
        g.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qa]})
    return json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False)

def sub1(pat, rep, s, what, flags=re.S):
    n = len(re.findall(pat, s, flags))
    if n != 1: die(f"template: expected 1 {what}, found {n} (page layout changed?)")
    return re.sub(pat, lambda m: rep, s, count=1, flags=flags)

def build_post(site, folder, day):
    p = read_info(folder)
    if os.path.exists(os.path.join(site, "blog", p["slug"], "index.html")): die(f"/blog/{p['slug']}/ already exists on the site")
    p["cat_url"], p["cat"] = cat_url(site, p["cat"])
    imgs = {os.path.basename(f): f for f in glob.glob(os.path.join(folder, "images", "*")) if os.path.isfile(f)}
    if p["feat"] not in imgs: die(f"featured image {p['feat']} is not in {folder}/images")
    ext = os.path.splitext(p["feat"])[1].lower()
    p["feat_src"] = f"/images/blog/{p['slug']}{ext}"
    p["feat_wh"] = img_size(imgs[p["feat"]]) or (1200, 900)
    body = convert_body(rd(os.path.join(folder, "publish.html")))
    for src in set(re.findall(r'src="(/images/blog/content/[^"]+)"', body)):
        name = os.path.basename(src)
        if name not in imgs and not os.path.exists(os.path.join(site, src.lstrip("/"))):
            die(f"image {name} is not in {folder}/images and not on the site")
    emb = os.path.join(folder, "podcast", "embed.html")
    all_cards = cards(site)
    tpl_slug = all_cards[0][0]
    t = rd(os.path.join(site, "blog", tpl_slug, "index.html"))
    pod = ""
    if os.path.exists(emb):
        e = rd(emb).strip().replace("'", '"')
        mid = re.search(r'id="(buzzsprout-player-\d+)"', e); js = re.search(r'src="([^"]+)"', e)
        if not (mid and js): die("podcast/embed.html is not a Buzzsprout player")
        icon = re.search(r'<p class="bl-pod-t">(<svg.*?</svg>)Podcast</p>', t, re.S)
        pod = (f'<div class="bl-pod"><p class="bl-pod-t">{icon.group(1) if icon else ""}Podcast</p><div id="{mid.group(1)}"></div>'
               f'<script src="{esc(html.unescape(js.group(1)))}" defer></script></div>\n')
    url = f"{ORIGIN}/blog/{p['slug']}/"
    title = p["title"] if BRAND in p["title"] else f"{p['title']} | {BRAND}"
    t = sub1(r"<title>.*?</title>", f"<title>{esc(title)}</title>", t, "title")
    t = sub1(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(p["desc"])}">', t, "meta description")
    t = sub1(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', t, "canonical")
    for k, v in [("og:title", title), ("og:description", p["desc"]), ("og:url", url), ("og:image", ORIGIN + p["feat_src"])]:
        t = sub1(rf'<meta property="{k}" content="[^"]*">', f'<meta property="{k}" content="{esc(v)}">', t, k)
    for k, v in [("twitter:title", title), ("twitter:description", p["desc"]), ("twitter:image", ORIGIN + p["feat_src"])]:
        t = re.sub(rf'<meta name="{k}" content="[^"]*">', lambda m: f'<meta name="{k}" content="{esc(v)}">', t)
    m = re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)
    if len(m) != 1: die("template: expected 1 JSON-LD block")
    words = len(re.sub(r"<[^>]+>", " ", body).split())
    t = t.replace(m[0], jsonld(p, day, words, body), 1)
    t, n = re.subn(r'(<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blog/">Blog</a></li>)<li><a href="[^"]*">.*?</a></li>',
                   lambda mm: mm.group(1) + f'<li><a href="{p["cat_url"]}">{esc(p["cat"])}</a></li>', t, count=1, flags=re.S)
    if n != 1: die("template: breadcrumb not found")
    t = sub1(r"<h1>.*?</h1>", f"<h1>{esc(p['h1'])}</h1>", t, "h1")
    rm = re.search(r"Estimated read:</b>\s*(\d+)", body)
    mins = int(rm.group(1)) if rm else max(1, round(words / 200))
    t, n = re.subn(r'(<p class="post-hero-meta">.*?)<time datetime="[^"]*">[^<]*</time>(.*?<span>)\d+ min read(</span>)',
                   lambda mm: mm.group(1) + f'<time datetime="{day:%Y-%m-%d}">{long_date(day)}</time>' + mm.group(2) + f"{mins} min read" + mm.group(3), t, count=1, flags=re.S)
    if n != 1: die("template: post date / read time not found")
    a = re.search(r'<article class="post-article">(.*?)</article>', t, re.S)
    if not a: die("template: article not found")
    w, h = p["feat_wh"]
    feat = f'<figure class="bl-feat bl-feat-full"><img src="{p["feat_src"]}" alt="{esc(p["feat_alt"])}" width="{w}" height="{h}" fetchpriority="high"></figure>'
    t = t[:a.start(1)] + feat + pod + body + t[a.end(1):]
    toc = "".join(f'<li><a href="#{i}">{re.sub(r"<[^>]+>", "", x)}</a></li>' for i, x in re.findall(r'<h2 id="([^"]+)"[^>]*>(.*?)</h2>', body, re.S))
    t, n = re.subn(r'(<nav class="bl-w bl-toc"[^>]*><h2>Table of contents</h2><ol>).*?(</ol>)', lambda mm: mm.group(1) + toc + mm.group(2), t, count=1, flags=re.S)
    if n != 1: die("template: table of contents not found")
    tags = "".join(f'<a href="/blog/?q={esc(x)}">{esc(x)}</a>' for x in p["tags"])
    t, n = re.subn(r'(<p class="bl-tags">).*?(</p>)', lambda mm: mm.group(1) + tags + mm.group(2), t, count=1, flags=re.S)
    if n != 1: die("template: tags not found")
    t = t.replace(' aria-current="page"><span class="bc-name">', '><span class="bc-name">')
    t = t.replace(f'<a href="{p["cat_url"]}"><span class="bc-name">', f'<a href="{p["cat_url"]}" aria-current="page"><span class="bc-name">', 1)
    rel = [c for c in all_cards if c[2] == p["cat"]][:3]
    rel += [c for c in all_cards if c not in rel][:3 - len(rel)]
    t, n = re.subn(r'(<section class="band bl-related"><div class="wrap"><h2>Related articles</h2><ul class="bl-grid" role="list">).*?(</ul>)',
                   lambda mm: mm.group(1) + "".join(c[3] for c in rel) + mm.group(2), t, count=1, flags=re.S)
    if n != 1: die("template: related articles not found")
    return p, t, imgs, tpl_slug

def apply_post(site, folder, day):
    p, page, imgs, tpl = build_post(site, folder, day)
    wr(os.path.join(site, "blog", p["slug"], "index.html"), page)
    shutil.copyfile(imgs[p["feat"]], os.path.join(site, p["feat_src"].lstrip("/")))
    body = page
    for name, f in imgs.items():
        dst = os.path.join(site, "images", "blog", "content", name)
        if f"/images/blog/content/{name}" in body and not os.path.exists(dst): os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(f, dst)
    card = make_card(p, day)
    for idx in [os.path.join(site, "blog", "index.html"), os.path.join(site, p["cat_url"].strip("/"), "index.html")]:
        s = rd(idx); i = s.find('<li class="bl-card"')
        if i < 0: die(f"no blog cards in {idx}")
        wr(idx, s[:i] + card + s[i:])
    au = os.path.join(site, "blog", "author", "home-care-auaf", "index.html")
    if os.path.exists(au):
        s = rd(au)
        slides = list(re.finditer(r'<div class="au-slide"><div class="bl-card".*?Read more</a></div></div></div>', s, re.S))
        if not slides: die("no article slides on the author page (layout changed?)")
        slide = ('<div class="au-slide">' + card.replace('<li class="bl-card"', '<div class="bl-card"', 1).replace(' loading="lazy"', '', 1)[:-len("</div></li>")] + "</div></div></div>")
        last = slides[-1]
        s = s[:last.start()] + s[last.end():]
        wr(au, s[:slides[0].start()] + slide + s[slides[0].start():])
    hp = os.path.join(site, "index.html"); s = rd(hp)
    mm = re.search(r'(<div class="bl-grid" data-auto-blog>)(.*?)(</div></div></section>)', s, re.S)
    if mm:
        old = re.findall(r'<a class="bl-card".*?</span></span></a>', mm.group(2), re.S)
        arrow = re.search(r'Read more(<svg.*?</svg>)', mm.group(2), re.S)
        new = home_card(p, day, arrow.group(1) if arrow else "") + "".join(old[:max(len(old) - 1, 0)])
        wr(hp, s[:mm.start(2)] + new + s[mm.end(2):])
    item = (f'<li><a href="/blog/{p["slug"]}/"><img src="{p["feat_src"]}" alt="" width="88" height="58" loading="lazy"><span>{esc(p["h1"])}'
            f'<time datetime="{day:%Y-%m-%d}">{long_date(day)}</time></span></a></li>')
    for f in pages(site):
        s = rd(f); o = s
        s = re.sub(r'(<ul class="bl-latest">)(.*?)(</ul>)', lambda m: m.group(1) + item + "".join(re.findall(r"<li>.*?</li>", m.group(2), re.S)[:-1]) + m.group(3), s, flags=re.S)
        s = re.sub(rf'(<a href="{re.escape(p["cat_url"])}"[^>]*><span class="bc-name">[^<]*</span><span class="bc-count">)(\d+)(</span>)',
                   lambda m: m.group(1) + str(int(m.group(2)) + 1) + m.group(3), s)
        if s != o: wr(f, s)
    sm = os.path.join(site, "sitemap-0.xml"); s = rd(sm)
    if f"/blog/{p['slug']}/<" not in s: wr(sm, s.replace("</urlset>", f"<url><loc>{ORIGIN}/blog/{p['slug']}/</loc></url></urlset>", 1))
    return p

def redirect_sources(site):
    f = os.path.join(site, "Caddyfile")
    return {m for m in re.findall(r"^\s*redir\s+(/\S*)\s", rd(f), re.M)} if os.path.exists(f) else set()

def check_site(site, slug=None):
    errs = []
    redirects = redirect_sources(site)
    def exists(path):
        path = path.split("#")[0].split("?")[0]
        if not path or path == "/": return True
        if path in redirects or path.rstrip("/") + "/" in redirects or path.rstrip("/") in redirects: return True
        f = os.path.join(site, path.lstrip("/"))
        return os.path.isfile(f) or os.path.isfile(os.path.join(f, "index.html"))
    if slug:
        f = os.path.join(site, "blog", slug, "index.html"); s = rd(f)
        if s.count("<h1") != 1: errs.append("post must have exactly one h1")
        if f'href="{ORIGIN}/blog/{slug}/"' not in s: errs.append("canonical is wrong")
        for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
            try: json.loads(j)
            except Exception as e: errs.append(f"JSON-LD does not parse: {e}")
        art = s[s.find("<article"):s.find("</article>")]
        if "wp-content" in art: errs.append("article still points at wp-content (old WordPress files)")
        if "<style" in art: errs.append("article has inline <style>")
        if "ax-faq" in art: errs.append("FAQ not converted")
        for src in re.findall(r'src="(/[^"]+)"', art):
            if not exists(src): errs.append(f"missing image {src}")
        for href in re.findall(r'href="(?:https?://(?:www\.)?homecarearizona\.com)?(/[^"]*)"', art):
            if not exists(href): errs.append(f"broken internal link {href}")
        if f"/blog/{slug}/" not in rd(os.path.join(site, "sitemap-0.xml")): errs.append("not in sitemap")
        if f'href="/blog/{slug}/"' not in rd(os.path.join(site, "blog", "index.html")): errs.append("not on /blog/")
    for f in pages(site):
        s = rd(f)
        if "</html>" not in s or len(re.findall(r"<!doctype", s, re.I)) > 1: errs.append(f"broken page {os.path.relpath(f, site)}"); break
    return errs

DRY, KEEP = [], []
atexit.register(lambda: [shutil.rmtree(d, ignore_errors=True) for d in DRY if d not in KEEP])
def dry_copy():
    """Hard-linked copy (fast, little disk); wr() replaces files instead of writing into them, so the clone is never touched."""
    d = tempfile.mkdtemp(prefix="hca-dry-", dir=os.path.dirname(SITE)); DRY.append(d)
    dst = os.path.join(d, "s")
    try: shutil.copytree(SITE, dst, ignore=shutil.ignore_patterns(".git"), copy_function=os.link, symlinks=True)
    except Exception:
        shutil.rmtree(dst, ignore_errors=True); shutil.copytree(SITE, dst, ignore=shutil.ignore_patterns(".git", "media"), symlinks=True)
    return dst

def queue_tree():
    if not os.path.isdir(os.path.join(QUEUE, ".git")):
        if git(SITE, "ls-remote", "--heads", "origin", QBRANCH):
            r = subprocess.run(["git", "clone", "-q", "--single-branch", "-b", QBRANCH, REPO, QUEUE], capture_output=True, text=True)
            if r.returncode: die("could not clone the queue branch: " + r.stderr.strip()[-300:])
        else:
            os.makedirs(QUEUE, exist_ok=True); git(QUEUE, "init", "-q", "-b", QBRANCH); git(QUEUE, "remote", "add", "origin", REPO)
    elif git(QUEUE, "ls-remote", "--heads", "origin", QBRANCH):
        git(QUEUE, "pull", "-q", "--rebase", "origin", QBRANCH)
    return QUEUE

def queue_push(msg):
    q = QUEUE
    shutil.copyfile(os.path.abspath(__file__), os.path.join(q, "hca_publish.py"))
    wr(os.path.join(q, "README.md"), "Home Care Arizona scheduled blog posts. Not deployed. GitHub Actions (publish-scheduled.yml on main) publishes\n"
                                     "each queue/<slug>/ when its publish_at time has passed. Managed by hca_publish.py.\n")
    git(q, "add", "-A")
    if git(q, "status", "--porcelain"):
        git(q, "commit", "-q", "-m", msg)
        git(q, "push", "-q", "origin", f"HEAD:{QBRANCH}")

def parse_at(at):
    if at: return dt.datetime.strptime(at, "%Y-%m-%d %H:%M").replace(tzinfo=TZ)
    d = dt.datetime.now(TZ).date() + dt.timedelta(days=1)
    return dt.datetime(d.year, d.month, d.day, 9, 0, tzinfo=TZ)

def copy_post(folder, dst):
    if os.path.exists(dst): shutil.rmtree(dst)
    os.makedirs(dst)
    for f in ["post-info.txt", "publish.html"]: shutil.copyfile(os.path.join(folder, f), os.path.join(dst, f))
    if os.path.isdir(os.path.join(folder, "images")):
        os.makedirs(os.path.join(dst, "images"))
        for f in glob.glob(os.path.join(folder, "images", "*")):
            if os.path.isfile(f): shutil.copyfile(f, os.path.join(dst, "images", os.path.basename(f)))
    if os.path.exists(os.path.join(folder, "podcast", "embed.html")):
        os.makedirs(os.path.join(dst, "podcast")); shutil.copyfile(os.path.join(folder, "podcast", "embed.html"), os.path.join(dst, "podcast", "embed.html"))

def cmd_publish(a):
    folder = os.path.abspath(a.post)
    fresh_site()
    if a.dry_run or not a.now:
        d = dry_copy()
        when = parse_at(a.at); day = dt.datetime.now(TZ).date() if a.dry_run else when.date()
        p = apply_post(d, folder, day); errs = check_site(d, p["slug"])
        if errs: die("checks failed, nothing changed:\n  - " + "\n  - ".join(errs))
        if a.dry_run:
            KEEP.append(os.path.dirname(d))
            print(f"DRY RUN OK: /blog/{p['slug']}/ builds and passes every check. Preview file: {d}/blog/{p['slug']}/index.html"); return
        q = queue_tree(); copy_post(folder, os.path.join(q, "queue", p["slug"]))
        wr(os.path.join(q, "queue", p["slug"], "schedule.json"), json.dumps({"slug": p["slug"], "publish_at": when.isoformat(), "queued": dt.datetime.now(TZ).isoformat()}, indent=1))
        queue_push(f"Queue {p['slug']} for {when:%Y-%m-%d %H:%M} Phoenix")
        line = f"SCHEDULED: {when:%Y-%m-%d} {when:%-I:%M %p} America/Phoenix (Arizona GitHub queue, /blog/{p['slug']}/)"
        with open(os.path.join(folder, "post-info.txt"), "a", encoding="utf-8") as fh: fh.write("\n" + line + "\n")
        print(line + "\nGitHub Actions publishes it within about 15 to 30 minutes after that time; Railway then deploys. The Mac can be off."); return
    day = dt.datetime.now(TZ).date()
    p = apply_post(SITE, folder, day); errs = check_site(SITE, p["slug"])
    if errs:
        git(SITE, "checkout", "-q", "--", "."); git(SITE, "clean", "-qfd")
        die("checks failed, nothing changed:\n  - " + "\n  - ".join(errs))
    v = stamp(SITE); sha = commit_push(f"Publish blog post /blog/{p['slug']}/ ({v})")
    with open(os.path.join(folder, "post-info.txt"), "a", encoding="utf-8") as fh:
        fh.write(f"\nPUBLISHED: {dt.datetime.now(TZ):%Y-%m-%d %H:%M} America/Phoenix (Arizona GitHub commit {sha}, version {v})\n")
    print(f"PUSHED {sha}, version {v}. Live at {ORIGIN}/blog/{p['slug']}/ after the Railway deploy (a few minutes). Undo: hca_publish.py undo --commit {sha}")

def cmd_queue(a):
    q = queue_tree(); rows = []
    for f in sorted(glob.glob(os.path.join(q, "queue", "*", "schedule.json"))):
        j = json.load(open(f)); rows.append(f"{j['publish_at']}  /blog/{j['slug']}/")
    print("\n".join(rows) or "queue is empty")

def cmd_unqueue(a):
    q = queue_tree(); d = os.path.join(q, "queue", a.slug)
    if not os.path.isdir(d): die(f"{a.slug} is not queued")
    shutil.rmtree(d); git(q, "add", "-A"); git(q, "commit", "-q", "-m", f"Unqueue {a.slug}"); git(q, "push", "-q", "origin", f"HEAD:{QBRANCH}")
    print("removed", a.slug)

def cmd_run_due(a):
    """GitHub Actions: publish every due queued post into --site; the workflow commits and pushes (Railway deploys main)."""
    now = dt.datetime.now(TZ); done = []
    for f in sorted(glob.glob(os.path.join(a.queue, "*", "schedule.json"))):
        j = json.load(open(f)); folder = os.path.dirname(f)
        if dt.datetime.fromisoformat(j["publish_at"]) > now: continue
        if os.path.exists(os.path.join(a.site, "blog", j["slug"], "index.html")):
            print(f"{j['slug']} is already live, removing it from the queue"); shutil.rmtree(folder); continue
        p = apply_post(a.site, folder, now.date()); errs = check_site(a.site, p["slug"])
        if errs: die(f"{j['slug']} failed checks, nothing published:\n  - " + "\n  - ".join(errs))
        done.append(p["slug"]); shutil.rmtree(folder)
    v = stamp(a.site, AUTHOR + " (scheduled)") if done else ""
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a") as fh: fh.write(f"published={' '.join(done)}\nversion={v}\n")
    print("published:", ", ".join(done) or "nothing due")

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sp = ap.add_subparsers(dest="cmd", required=True)
x = sp.add_parser("edit"); x.add_argument("--page", required=True); x.add_argument("--old", required=True); x.add_argument("--new", required=True)
x.add_argument("--message"); x.add_argument("--dry-run", action="store_true")
x = sp.add_parser("undo"); x.add_argument("--commit", required=True)
sp.add_parser("info")
x = sp.add_parser("publish"); x.add_argument("--post", required=True); x.add_argument("--now", action="store_true")
x.add_argument("--at"); x.add_argument("--dry-run", action="store_true")
sp.add_parser("queue"); x = sp.add_parser("unqueue"); x.add_argument("--slug", required=True)
x = sp.add_parser("run-due"); x.add_argument("--site", required=True); x.add_argument("--queue", required=True)
a = ap.parse_args()
{"edit": cmd_edit, "undo": cmd_undo, "info": cmd_info, "publish": cmd_publish, "queue": cmd_queue, "unqueue": cmd_unqueue, "run-due": cmd_run_due}[a.cmd](a)
