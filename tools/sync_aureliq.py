#!/usr/bin/env python3
"""
Автоперенос магазина AURELIQ на сайт: PRIMERY/Internet_Magazin (репозиторий VPauk81/AURELIQ)  ->  WEBWORKS/demos/aureliq.

Запускается сам перед каждым `git push` в папке Internet_Magazin (хук .git/hooks/pre-push), а вручную так:

    python tools/sync_aureliq.py            перенести и отправить на GitHub
    python tools/sync_aureliq.py --dry      только показать, что изменится (ничего не пишет)
    python tools/sync_aureliq.py --no-push  перенести и закоммитить, но не отправлять

Как это устроено
  * Берётся то, что закоммичено в AURELIQ (HEAD), а не рабочие файлы: на сайт уходит ровно то, что уходит на GitHub.
  * Копия на сайте доработана (кнопка «Главный сайт», возврат на главный, шлюз портфолио, ?world=…).
    Поэтому файлы не перезаписываются, а СЛИВАЮТСЯ (git merge-file): изменения магазина с прошлого переноса
    накладываются на копию, доработки сайта остаются. Точка прошлого переноса — tools/aureliq-sync.json.
  * Если слияние не прошло гладко (конфликт) или в demos/aureliq есть незакоммиченные правки — ничего не меняется,
    скрипт пишет причину. Пуш самого AURELIQ из-за этого никогда не блокируется.
  * Переносятся: index.html, favicon.svg, css/, img/, js/ (кроме admin.js). Админка, demo/, tools/ — нет.
"""
import json
import os
import pathlib
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
WW = HERE.parent
DEMO = WW / "demos" / "aureliq"
CFG = HERE / "aureliq-sync.json"
SRC = pathlib.Path(os.environ.get("AURELIQ_SRC") or (WW.parent / "PRIMERY" / "Internet_Magazin"))
TEXT_EXT = {".html", ".js", ".css", ".svg", ".json", ".txt"}
args = set(sys.argv[1:])
DRY, NO_PUSH = "--dry" in args, "--no-push" in args
if "--demo-dir" in sys.argv:                       # для проверки на копии
    DEMO = pathlib.Path(sys.argv[sys.argv.index("--demo-dir") + 1]).resolve()


def say(msg):
    print("[AURELIQ → сайт] " + msg, flush=True)


def git(repo, *a, check=True, raw=False):
    p = subprocess.run(["git", "-C", str(repo), *a], capture_output=True)
    if check and p.returncode:
        raise RuntimeError("git " + " ".join(a) + ": " + p.stderr.decode("utf-8", "replace").strip())
    return p.stdout if raw else p.stdout.decode("utf-8", "replace")


def wanted(path):
    if path in ("index.html", "favicon.svg"):
        return True
    if path.startswith("js/"):
        return path.endswith(".js") and path != "js/admin.js" and path.count("/") == 1
    return path.startswith("css/") or path.startswith("img/")


def tree(rev):
    out = git(SRC, "ls-tree", "-r", "--name-only", rev)
    return [p for p in out.splitlines() if wanted(p)]


def blob(rev, path):
    p = subprocess.run(["git", "-C", str(SRC), "show", f"{rev}:{path}"], capture_output=True)
    return p.stdout if p.returncode == 0 else None


def lf(b):
    return b.replace(b"\r\n", b"\n")


def main():
    if not (SRC / ".git").exists():
        return say(f"папка магазина не найдена: {SRC} — пропускаю")
    cfg = json.loads(CFG.read_text(encoding="utf-8"))
    base, head = cfg["base"], git(SRC, "rev-parse", "HEAD").strip()
    if base == head:
        return say("магазин не менялся с прошлого переноса — нечего переносить")
    if not DRY and "--demo-dir" not in sys.argv:
        dirty = git(WW, "status", "--porcelain", "--", "demos/aureliq", "tools/aureliq-sync.json").strip()
        if dirty:
            return say("в WEBWORKS есть незакоммиченные правки в demos/aureliq — перенос отложен, чтобы не смешать их с обновлением.\n"
                       "   Закоммитьте их и запустите: python tools/sync_aureliq.py\n" + dirty)

    changes, conflicts = [], []
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        for path in sorted(set(tree(head))):
            new_b, base_b = blob(head, path), blob(base, path)
            if new_b is None or new_b == base_b:
                continue                                   # в магазине файл не менялся
            target = DEMO / path
            ext = pathlib.Path(path).suffix.lower()
            if base_b is None or not target.exists() or ext not in TEXT_EXT:
                result = new_b                              # новый файл или картинка — берём как есть
            else:
                ours, b0, theirs = tmp / "ours", tmp / "base", tmp / "theirs"
                ours.write_bytes(lf(target.read_bytes())); b0.write_bytes(lf(base_b)); theirs.write_bytes(lf(new_b))
                p = subprocess.run(["git", "merge-file", "-p", "-L", "сайт", "-L", "прошлый перенос", "-L", "магазин", str(ours), str(b0), str(theirs)], capture_output=True)
                if p.returncode != 0:
                    conflicts.append(path); continue
                result = p.stdout
            if target.exists() and lf(target.read_bytes()) == lf(result):
                continue                                   # на сайте уже так
            changes.append((path, result))
    if conflicts:
        return say("конфликт при слиянии (магазин и доработки сайта правили одно место): " + ", ".join(conflicts) +
                   "\n   Ничего не изменено. Перенесите эти файлы вручную или попросите Claude.")
    if not changes:
        if not DRY:
            cfg["base"] = head
            CFG.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
            git(WW, "add", "tools/aureliq-sync.json"); git(WW, "commit", "-q", "--only", "-m", "AURELIQ sync: no changes for the site", "--", "tools/aureliq-sync.json")
        return say("изменения магазина не касаются файлов сайта — ничего не переношу")
    say("переношу файлов: %d (%s)" % (len(changes), ", ".join(p for p, _ in changes)))
    if DRY:
        return say("режим --dry: ничего не записано")
    for path, data in changes:
        t = DEMO / path
        t.parent.mkdir(parents=True, exist_ok=True)
        t.write_bytes(data)
    if "--demo-dir" in sys.argv:
        return say("(проверка на копии: отметка переноса, коммит и отправка пропущены)")
    cfg["base"] = head
    CFG.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
    subject = git(SRC, "log", "-1", "--format=%s", head).strip()
    paths = ["demos/aureliq", "tools/aureliq-sync.json"]
    git(WW, "add", "--", *paths)
    git(WW, "commit", "-q", "--only", "-m", f"AURELIQ example updated from the shop repo: {subject}\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>", "--", *paths)
    say("закоммичено в WEBWORKS")
    if NO_PUSH:
        return say("--no-push: на GitHub не отправлено")
    p = subprocess.run(["git", "-C", str(WW), "push"], capture_output=True)
    if p.returncode:
        return say("отправить WEBWORKS не удалось: " + p.stderr.decode("utf-8", "replace").strip() + "\n   Выполните git pull и git push в папке WEBWORKS.")
    say("отправлено на GitHub — обновление появится на сайте через пару минут")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:                                  # никогда не мешаем пушу самого магазина
        say("ошибка, перенос пропущен: %s" % e)
