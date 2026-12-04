# Shared cream-editorial pieces for the Panalo World canvas.
INK, SUB, LINE, PAGE, CARD = "#1A1816", "#6B645B", "rgba(26,24,22,0.12)", "#FAF7F2", "#FFFDF9"
TERRA, SAGE, AMBER = "#D95D39", "#2D6A4F", "#D97706"
CAT = {  # colour, tint
    "study": (TERRA, "#F6E3DB"), "sport": (SAGE, "#DDEBE3"), "make": (AMBER, "#F8E8CC"),
    "read": ("#6E8A4F", "#E6EBDC"), "rest": ("#5B7C99", "#E1E8EE"), "school": ("#8C8478", "#EEEAE3"),
}
ARCH = {  # accent, tint, label
    "academic": (TERRA, "#F6E3DB", "Academic"), "athlete": (SAGE, "#DDEBE3", "Athlete"),
    "maker": (AMBER, "#F8E8CC", "Maker"), "balanced": (INK, "#ECE6DC", "Balanced"),
}
SERIF = "font-family: 'Newsreader', Georgia, serif"
MONO = "font-family: 'Geist Mono', ui-monospace, monospace"
SHADOW = "box-shadow: 0 1px 0 rgba(255,255,255,0.8) inset, 0 1px 2px rgba(26,24,22,0.04), 0 16px 34px -24px rgba(26,24,22,0.32)"
CARDCSS = f"background: {CARD}; border: 1px solid {LINE}; border-radius: 18px; {SHADOW}"
TINT = {INK: "#ECE6DC", TERRA: "#F6E3DB", SAGE: "#DDEBE3", AMBER: "#F8E8CC"}

# Motion layer: every board shares it. Calm, springy, and off for reduced motion.
MOTION = (
    "button,a{transition:transform 180ms cubic-bezier(.3,1.6,.5,1),background-color 220ms,color 220ms,box-shadow 220ms,opacity 220ms}"
    "button:active,a:active{transform:scale(.95)}"
    "[data-stack]>*{animation:rise 680ms cubic-bezier(.2,.85,.25,1) both}"
    + "".join(f"[data-stack]>*:nth-child({i}){{animation-delay:{(i - 1) * 70}ms}}" for i in range(2, 12))
    + "@keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}"
    ".lift{transition:transform 260ms cubic-bezier(.2,.8,.2,1),box-shadow 260ms}"
    ".lift:hover{transform:translateY(-3px);box-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 22px 40px -22px rgba(26,24,22,.4)}"
    ".grow{animation:grow 1200ms cubic-bezier(.2,.8,.2,1) 350ms both}@keyframes grow{from{width:0}}"
    ".thud{animation:thud 560ms cubic-bezier(.3,1.5,.5,1) 800ms both}"
    "@keyframes thud{0%{opacity:0;transform:scale(2.6) rotate(-18deg)}70%{opacity:1;transform:scale(.92) rotate(var(--r,-8deg))}100%{opacity:.92;transform:scale(1) rotate(var(--r,-8deg))}}"
    ".tabpill{animation:pill 460ms cubic-bezier(.3,1.5,.5,1) both}@keyframes pill{from{transform:scale(.3);opacity:0}}"
    ".dock a[aria-current] svg{animation:bob 620ms cubic-bezier(.3,1.6,.5,1) 200ms both}"
    "@keyframes bob{0%{transform:translateY(0)}40%{transform:translateY(-5px)}100%{transform:translateY(0)}}"
    "@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}"
    "@keyframes sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}"
    "@keyframes twinkle{0%,100%{opacity:.45}50%{opacity:1}}"
    "@keyframes steam{0%{transform:translateY(2px) scaleX(1);opacity:0}30%{opacity:.75}100%{transform:translateY(-16px) scaleX(1.5);opacity:0}}"
    "@keyframes mote{0%{transform:translate(0,0);opacity:0}25%{opacity:.9}100%{transform:translate(10px,-46px);opacity:0}}"
    "@keyframes drift{0%,100%{transform:translateX(-12px)}50%{transform:translateX(12px)}}"
    "@keyframes rain{from{transform:translateY(-14px);opacity:0}30%{opacity:.8}to{transform:translateY(26px);opacity:0}}"
    "@keyframes hop{0%,100%{transform:translateY(0)}30%{transform:translateY(-14px)}55%{transform:translateY(0)}75%{transform:translateY(-4px)}}"
    "@keyframes breathe{0%,100%{opacity:.5}50%{opacity:.9}}"
    "@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:1ms!important;animation-iteration-count:1!important;animation-delay:0ms!important;transition-duration:1ms!important}}"
)
LABEL = f"{MONO}; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: {SUB}"

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>%s</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&amp;family=Geist:wght@400;500;600;700&amp;family=Geist+Mono:wght@500;600&amp;display=swap" rel="stylesheet">
<style>
body{margin:0;background:#FAF7F2}
a{color:#1A1816}a:hover{color:#D95D39}
button{cursor:pointer}
.wc{transition:opacity 700ms ease}
""" + MOTION.replace("%", "%%") + """
</style>
</helmet>
"""
PAGEBG = (f"background-color: {PAGE}; background-image: radial-gradient(120% 55% at 50% -10%, #FFFDF9 0%, rgba(250,247,242,0) 60%), "
          "radial-gradient(rgba(26,24,22,0.035) 0.6px, transparent 0.8px); background-size: 100% 100%, 5px 5px; "
          f"color: {INK}; font-family: 'Geist', system-ui, sans-serif; font-size: 15px; line-height: 1.45")

ICON = {
    "today": "M12 3v2 M12 19v2 M5 12H3 M21 12h-2 M6.3 6.3l1.4 1.4 M16.3 16.3l1.4 1.4 M6.3 17.7l1.4-1.4 M16.3 7.7l1.4-1.4 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    "plan": "M4 6h16v14H4z M4 10h16 M9 3v5 M15 3v5",
    "hub": "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5 M3 17l9 5 9-5",
    "arena": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 12h.01",
    "sanctuary": "M4 21V10l8-6 8 6v11 M9 21v-6a3 3 0 0 1 6 0v6 M2 21h20",
}
TABS = [("today", "Today", "Today.dc.html"), ("plan", "Plan", "Plan.dc.html"), ("hub", "Hub", "Hub.dc.html"),
        ("arena", "Arena", "Arena.dc.html"), ("sanctuary", "Sanctuary", "Sanctuary.dc.html")]

def svg_icon(d, size=20, sw=1.6, color="currentColor"):
    return (f'<svg aria-hidden="true" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"><path d="{d}"/></svg>')

def nav(active, accent=INK):
    """Floating paper dock. The active tab gets a tinted pill that springs in."""
    items = []
    for key, label, href in TABS:
        on = key == active
        cur = ' aria-current="page"' if on else ""
        pill = (f'<span class="tabpill" aria-hidden="true" style="position: absolute; inset: 3px 4px; border-radius: 18px; background: {TINT.get(accent, "#ECE6DC")};"></span>' if on else "")
        items.append(f'<a href="{href}"{cur} style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 54px; color: {INK if on else SUB}; font-size: 11px; font-weight: {600 if on else 500}; text-decoration: none;">'
                     f'{pill}<span style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px;">{svg_icon(ICON[key], 22, 1.8 if on else 1.5, accent if on else "currentColor")}{label}</span></a>')
    return (f'<nav class="dock" aria-label="Main" style="position: absolute; left: 12px; right: 12px; bottom: 12px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); '
            f'padding: 5px; border: 1px solid {LINE}; border-radius: 24px; background: rgba(255,253,249,0.84); backdrop-filter: blur(14px) saturate(1.15); -webkit-backdrop-filter: blur(14px) saturate(1.15); '
            f'box-shadow: 0 1px 0 rgba(255,255,255,0.9) inset, 0 18px 40px -18px rgba(26,24,22,0.38);">' + "".join(items) + "</nav>")

def header(accent=INK, right=""):
    return (f'<header style="display: flex; align-items: center; justify-content: space-between; padding: 14px 20px 6px;">'
            f'<span style="{SERIF}; font-style: italic; font-weight: 500; font-size: 24px; letter-spacing: -0.01em;">Panalo<span style="color: {accent};">.</span></span>'
            f'<span style="display: flex; align-items: center; gap: 8px;">{right}'
            f'<a href="Me.dc.html" aria-label="You" style="width: 40px; height: 40px; border: 1px solid {LINE}; border-radius: 50%; background: {CARD}; display: grid; place-items: center; {SERIF}; font-size: 17px; text-decoration: none;">A</a></span></header>')

def phone(title, body, active=None, logic=None, accent=INK, show_nav=True):
    logic = logic or "  renderVals() { return {}; }\n"
    return (HEAD % title + f'<div style="position: relative; width: 390px; height: 844px; overflow: hidden; {PAGEBG};">\n'
            + body + "\n" + (nav(active, accent) if show_nav else "") + "\n</div>\n</x-dc>\n"
            + """<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>\nclass Component extends DCLogic {\n"""
            + logic + "}\n</script>\n</body>\n</html>\n")

def desktop(title, body, logic=None):
    logic = logic or "  renderVals() { return {}; }\n"
    return (HEAD % title + body + "\n</x-dc>\n"
            + """<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":900}}'>\nclass Component extends DCLogic {\n"""
            + logic + "}\n</script>\n</body>\n</html>\n")

def btn(label, bg=INK, fg=PAGE, extra="", attrs=""):
    return (f'<button type="button"{attrs} style="min-height: 46px; padding: 0 20px; border: 1px solid {bg if bg != "transparent" else LINE}; border-radius: 999px; '
            f'background: {bg}; color: {fg}; font: 600 15px \'Geist\', sans-serif; {extra}">{label}</button>')

def stamp(text, color=TERRA, rot=-8, size=12):
    return (f'<span aria-hidden="true" style="display: inline-block; padding: 2px 8px; border: 2px double {color}; border-radius: 6px; color: {color}; '
            f'{MONO}; font-size: {size}px; font-weight: 600; letter-spacing: 0.12em; --r: {rot}deg; transform: rotate({rot}deg); opacity: 0.9;" class="thud">{text}</span>')

def bar(pct, color, h=6, track="rgba(26,24,22,0.08)"):
    return (f'<span style="display: block; height: {h}px; border-radius: 99px; background: {track}; overflow: hidden;">'
            f'<i class="grow" style="display: block; height: 100%; width: {pct}%; background: {color}; border-radius: 99px;"></i></span>')

# --- watercolour helpers -------------------------------------------------
def wc_defs(uid):
    return (f'<defs><filter id="wc{uid}" x="-10%" y="-10%" width="120%" height="120%">'
            f'<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n"/>'
            f'<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>'
            f'<feGaussianBlur in="d" stdDeviation="0.8"/></filter></defs>')

def wash(uid, d, color, op=0.55, extra=""):
    return f'<path d="{d}" fill="{color}" opacity="{op}" filter="url(#wc{uid})"{extra}/>'

def ink(d, w=1.4, fill="none", extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{extra}/>'

def circle_d(cx, cy, r):
    return f"M{cx - r} {cy} a{r} {r} 0 1 0 {2 * r} 0 a{r} {r} 0 1 0 {-2 * r} 0z"
