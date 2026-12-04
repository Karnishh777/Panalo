import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import app, variants, room
OUT = os.path.join(os.path.dirname(__file__), "..", "project")
names = {}
for group in (app.BOARDS, variants.BOARDS, room.BOARDS):
    for n, f in group.items():
        open(os.path.join(OUT, n + ".dc.html"), "w").write(f())
        names[n] = 1
P, D = (390, 844), (1440, 900)
boards, order = {}, []
def put(n, x, y, size=P, title=None, interactive=False, fill=False):
    b = {"x": x, "y": y, "w": size[0], "h": size[1], "title": title or n}
    if interactive: b["is_interactive"] = True
    if fill: b["expand"] = "fill"
    boards[n + ".dc.html"] = b; order.append(n + ".dc.html")
row_a = [("Setup", "Setup: what leads your week? (tap one)", True), ("Today", "Today (tick things off)", True), ("Plan", "Plan (energy, lock blocks)", True),
         ("Hub", "Development Hub", True), ("Practice", "Practice (answer it)", True), ("Arena", "All-Time Arena (start the rematch)", True),
         ("Sanctuary", "Your Comfy Zone: drag to turn the room", True), ("Me", "Me and My Record", True)]
for i, (n, t, it) in enumerate(row_a): put(n, i * 470, 0, P, t, it)
put("Desktop", 0, 980, D, "Today on a desktop", True, True)
for i, a in enumerate(["Academic", "Athlete", "Maker", "Balanced"]): put("Today" + a, i * 470, 2080, P, f"Today, focus: {a}", True)
for i, (n, t) in enumerate([("Journey", "Your Journey: turn the pages"), ("Arrival", "A new frame arrives (open it)"), ("SanctuaryRough", "Your Comfy Zone after a rough week")]): put(n, i * 470, 3120, P, t, True)
canvas = {
    "v": 3, "attachments": {}, "createdOnFiles": {"v": 1, "at": "2026-12-02T10:00:00Z"},
    "title": "Panalo World: the whole app, cream editorial", "launch": {"view": "canvas"}, "pages": [], "designSystems": [],
    "boards": boards, "order": order,
    "notes": {
        "heading": {"x": 0, "y": -300, "w": 240, "maxW": 3680, "kind": "title1", "text": "Panalo World: the whole app in cream and ink, now with motion. Today, Plan, Hub, Arena and Your Comfy Zone"},
        "rowB": {"x": 0, "y": 1940, "w": 240, "maxW": 1800, "kind": "title1", "text": "One Today, four students: the focus shifts the accent and what comes first"},
        "rowC": {"x": 0, "y": 2980, "w": 240, "maxW": 1800, "kind": "title1", "text": "The Sanctuary: Your Comfy Zone, with Your Journey on the rug. Turn it, open the scrapbook, unwrap what you earned"},
    },
}
json.dump(canvas, open(os.path.join(OUT, "canvas.json"), "w"), indent=2)
print(len(boards), "boards")
