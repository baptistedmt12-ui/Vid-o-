import json, subprocess, sys, re, urllib.parse
UA = "SportMontageBot/1.0 (https://claude.ai; test@example.com) curl/8"
KEY = "59119666-34d391346b5bb595829da64ba"
def get(url, ua=UA):
    for _ in range(5):
        r = subprocess.run(["curl", "-s", "-A", ua, url], capture_output=True, text=True)
        try: return json.loads(r.stdout)
        except Exception:
            import time; time.sleep(3)
    return {}
def wiki(q, n=10):
    u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch="
         + urllib.parse.quote(q + " filetype:bitmap") + f"&gsrnamespace=6&gsrlimit={n}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=400")
    out = []
    for p in (get(u).get("query", {}).get("pages", {}) or {}).values():
        ii = p["imageinfo"][0]; md = ii.get("extmetadata", {})
        out.append(dict(src="wiki", title=p["title"], w=ii["width"], h=ii["height"], thumb=ii["thumburl"],
                        lic=md.get("LicenseShortName", {}).get("value", ""),
                        artist=re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", "")).strip()))
    return out
def pixv(q, n=6):
    d = get(f"https://pixabay.com/api/videos/?key={KEY}&q={urllib.parse.quote_plus(q)}&per_page={n}&safesearch=true", ua="curl/8")
    out = []
    for h in d.get("hits", []):
        v = h["videos"]; L = v["large"] if v["large"]["url"] else v["medium"]
        out.append(dict(src="pixv", id=h["id"], url=L["url"], thumb=L["thumbnail"], w=L["width"], h=L["height"], dur=h["duration"], tags=h["tags"]))
    return out
if __name__ == "__main__":
    kind, q = sys.argv[1], sys.argv[2]
    res = wiki(q) if kind == "wiki" else pixv(q)
    print(json.dumps(res, ensure_ascii=False))
