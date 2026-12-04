# Row B: Today for each archetype. Row C: four ways to draw the Sanctuary.
from kit import *
from app import pad, h1, label, sky_line, CHECK
from scenes import SCENES, LEGEND

C = {k: v[0] for k, v in CAT.items()}
T = {k: v[1] for k, v in CAT.items()}

TODAY = {
    "academic": dict(
        line="Exams lead this week. Everything else is fitted around them.",
        lead_label="First · your review queue", lead_title="18 cards are due",
        lead_meta="About 12 minutes, spaced so they stay with you until March.", cta="Start the reviews",
        then="Then: mock paper, section B · 40 min",
        rows=[("17:00", "Football training", "Kept, 60 min · movement matters", "sport"), ("18:30", "Laws of motion", "JEE Physics · 45 min", "study"),
              ("19:30", "Mole concept", "JEE Chemistry · 40 min", "study"), ("22:00", "Lights out", "Early night before the mock", "rest")],
        week=[("study", 58), ("sport", 14), ("make", 8), ("read", 8), ("rest", 12)]),
    "athlete": dict(
        line="Training leads. Study fits the windows around it.",
        lead_label="First · training at 17:00", lead_title="Tempo run, 6 × 800 m",
        lead_meta="Then a recovery window from 18:30 to 19:00: eat, stretch, no screens.", cta="See the session",
        then="Sleep target tonight: 9 h, after a hard session",
        rows=[("16:00", "Kinematics check", "15 min · fits before training", "study"), ("19:00", "SAT words", "Light study · 20 min", "study"),
              ("20:00", "Laws of motion", "JEE Physics · 40 min", "study"), ("21:45", "Lights out", "Recovery is training too", "rest")],
        week=[("study", 34), ("sport", 36), ("make", 6), ("read", 6), ("rest", 18)]),
    "maker": dict(
        line="Studio time leads. Study keeps its share.",
        lead_label="First · studio at 18:00", lead_title="Clair de Lune, bars 1–16",
        lead_meta="Then 30 minutes on the weather app: milestone 5, the forecast screen.", cta="Open the studio",
        then="Your piano grade is 14 weeks away",
        rows=[("16:25", "Kinematics check", "JEE Physics · 12 min", "study"), ("19:30", "Limits and continuity", "JEE Maths · 45 min", "study"),
              ("21:00", "Sketchbook", "15 min · no screens", "make"), ("22:30", "Lights out", "8 h 30 before school", "rest")],
        week=[("study", 40), ("sport", 10), ("make", 28), ("read", 10), ("rest", 12)]),
    "balanced": dict(
        line="A bit of everything, kept even across the week.",
        lead_label="Up next · 19:30 · JEE Maths", lead_title="Limits and continuity",
        lead_meta="Learn it, then a ten-minute check. About 45 minutes.", cta="Start",
        then="Football and piano are already done today",
        rows=[("16:25", "Kinematics check", "Done · 4 of 5 right", "study"), ("17:00", "Football training", "Done · 90 min", "sport"),
              ("18:45", "Piano", "Scales, then one piece · 20 min", "make"), ("22:30", "Lights out", "8 h 30 before school", "rest")],
        week=[("study", 42), ("sport", 18), ("make", 14), ("read", 12), ("rest", 14)]),
}
NAMES = {"study": "Study", "sport": "Sport", "make": "Making", "read": "Reading", "rest": "Rest"}

def today_arch(arch):
    acc, tint, name = ARCH[arch]
    d = TODAY[arch]
    lead_ink = PAGE if arch == "balanced" else INK
    rows = "".join(
        f'<div style="display: flex; align-items: center; gap: 12px; min-height: 50px; border-top: 1px solid {LINE};">'
        f'<span style="width: 40px; {MONO}; font-size: 12px; color: {SUB};">{t}</span>'
        f'<i aria-hidden="true" style="width: 9px; height: 9px; border-radius: 50%; background: {C[k]};"></i>'
        f'<span style="flex: 1; display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 15px;">{ti}</span><span style="font-size: 12px; color: {SUB};">{m}</span></span></div>'
        for t, ti, m, k in d["rows"])
    stack = "".join(f'<i title="{NAMES[k]}" style="display: block; width: {p}%; background: {C[k]};"></i>' for k, p in d["week"])
    legend = "".join(f'<span style="display: inline-flex; align-items: center; gap: 4px;"><i style="width: 7px; height: 7px; border-radius: 50%; background: {C[k]};"></i>{NAMES[k]} {p}%</span>' for k, p in d["week"])
    lead_bg = INK if arch == "balanced" else tint
    lead_sub = "rgba(250,247,242,0.72)" if arch == "balanced" else SUB
    cta_bg, cta_fg = (PAGE, INK) if arch == "balanced" else (acc, "#FFFDF9")
    body = header(acc) + pad(
        f'<div>{label("Wed 2 December · focus: " + name, acc)}{h1("Good evening, Alex.", 36)}'
        f'<p style="margin: 6px 0 0; {SERIF}; font-style: italic; font-size: 16px; color: {SUB};">{d["line"]}</p></div>'
        + f'<section style="background: {lead_bg}; color: {lead_ink}; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 6px;">'
        + f'<span style="{LABEL}; color: {lead_sub if arch == "balanced" else acc};">{d["lead_label"]}</span>'
        + f'<h2 style="margin: 0; {SERIF}; font-weight: 500; font-size: 27px; line-height: 1.1;">{d["lead_title"]}</h2>'
        + f'<p style="margin: 0; font-size: 14px; color: {lead_sub};">{d["lead_meta"]}</p>'
        + f'<span style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 8px;">'
        + f'<span style="display: grid; place-items: center; min-height: 44px; padding: 0 20px; border-radius: 999px; background: {cta_bg}; color: {cta_fg}; font-weight: 600; white-space: nowrap;">{d["cta"]}</span>'
        + f'<span style="font-size: 12px; color: {lead_sub}; text-align: right; max-width: 150px;">{d["then"]}</span></span></section>'
        + f'<div>{label("Also today")}<div style="margin-top: 4px;">{rows}</div></div>'
        + f'<section style="{CARDCSS}; padding: 12px 16px; display: flex; flex-direction: column; gap: 8px;">{label("This week’s time, by what leads")}'
        + f'<span style="display: flex; height: 10px; border-radius: 99px; overflow: hidden; gap: 2px;">{stack}</span>'
        + f'<span style="display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 11.5px; color: {SUB};">{legend}</span></section>', 14)
    return phone(f"Today, {name}", body, "today", accent=acc)

def sanctuary_idea(kind):
    title = {"campus": "Campus", "garden": "Garden", "room": "Room", "scrapbook": "Scrapbook"}[kind]
    blurb = {"campus": "A small estate of buildings that grow, light up and gain floors.",
             "garden": "Beds and trees that grow. A missed week just means a cloudy one.",
             "room": "Your own room fills up with what you do.",
             "scrapbook": "Each week becomes a page of stamps, tickets and pressed leaves."}[kind]
    pins = {"study": "1", "sport": "0", "make": "0", "read": "0", "goals": "0"}
    scene = SCENES[kind](kind[:2], "1", "0", pins).replace('width="358" height="330"', 'width="350" height="322"')
    rows = "".join(
        f'<div style="display: grid; grid-template-columns: 10px 112px minmax(0, 1fr); align-items: center; gap: 10px; padding: 7px 0; border-top: 1px solid {LINE}; font-size: 13px;">'
        f'<i style="width: 9px; height: 9px; border-radius: 50%; background: {C.get(k, "#8C8478")};"></i><span style="color: {SUB};">{a}</span><span style="font-weight: 600;">{p}</span></div>'
        for k, a, p in LEGEND[kind])
    body = header() + pad(
        f'<div style="display: flex; justify-content: space-between; align-items: center;">{h1("Your Sanctuary", 30)}'
        f'<span style="padding: 3px 10px; border: 1px solid {INK}; border-radius: 999px; {MONO}; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase;">Idea: {title}</span></div>'
        + f'<p style="margin: -6px 0 0; {SERIF}; font-style: italic; font-size: 15.5px; color: {SUB};">{blurb}</p>'
        + f'<div style="border: 1px solid {LINE}; border-radius: 18px; overflow: hidden; background: {CARD};">{scene}</div>'
        + f'<div>{rows}</div>', 10)
    return phone(f"Sanctuary: {title}", body, "sanctuary")

BOARDS = {f"Today{ARCH[a][2]}": (lambda a=a: today_arch(a)) for a in ["academic", "athlete", "maker", "balanced"]}
