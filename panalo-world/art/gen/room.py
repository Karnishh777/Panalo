# The Sanctuary, chosen: "Your Comfy Zone" (a paper diorama room you turn with a
# finger) with "Your Journey" (the weekly scrapbook) lying on its rug.
import json
from kit import *

U = "r"                     # watercolour filter id suffix
F = 100                     # half the floor size, px
WALL_H = 120
READ, REST, GOALS = "#6E8A4F", "#5B7C99", "#8C8478"
KRAFT = "#C9A97E"

def T(name):
    return "{{ %s }}" % name

STICKER = ("filter: drop-shadow(1.6px 0 0 #FFFDF9) drop-shadow(-1.6px 0 0 #FFFDF9) drop-shadow(0 1.6px 0 #FFFDF9) "
           "drop-shadow(0 -1.6px 0 #FFFDF9) drop-shadow(0 6px 5px rgba(26,24,22,0.16))")
PIN = ('<svg aria-hidden="true" width="18" height="24" viewBox="0 0 18 24"><path d="M9 23 L2 12 a8 8 0 1 1 14 0z" fill="%s" stroke="%s" stroke-width="1.2"/>'
       '<circle cx="9" cy="8" r="2.6" fill="%s"/></svg>') % (TERRA, INK, PAGE)
ANIM = "transform-box: fill-box; "

# ------------------------------------------------------------------ places
PLACES = [
    dict(id="desk", short="Desk", area="Study and focus", name="The desk and its lamp", level="Level 4", color=TERRA, pct=70,
         built="Built from 61 hours of focus. The lamp came on when Kinematics clicked, on 28 November.", next="2 h to level 5"),
    dict(id="shelf", short="Shelf", area="Reading", name="The bookshelf and the plant", level="Level 2", color=READ, pct=30,
         built="Two books this month. Each one adds a spine, and the plant put out a new leaf.", next="1 book to level 3"),
    dict(id="kit", short="Kit", area="Sport", name="The kit corner and trophy", level="Level 3", color=SAGE, pct=45,
         built="Built from training and matches. Tonight's 90 minutes polished the trophy.", next="4 sessions to level 4"),
    dict(id="easel", short="Studio", area="Making", name="The studio corner", level="Level 3", color=AMBER, pct=60,
         built="Piano and your weather app. Five days of scales hung a new painting.", next="75 min to level 4"),
    dict(id="window", short="Window", area="Sleep", name="The window and the lights", level="Clear skies", color=REST, pct=85,
         built="Sleep sets the light. 8 h 05 a night this week, so the sun is in and the lanterns are bright.", next="Lights out at 22:30 keeps it"),
    dict(id="wall", short="Frames", area="Big goals", name="The wall of frames", level="1 framed", color=GOALS, pct=100,
         built="Framed when you finish something big. The first: Kinematics, mastered.", next="Next frame: Grade 5 piano"),
]
MISSED_WINDOW = "A few short nights, so it's a calm overcast. Nothing is lost, and it clears the night you're back to your usual sleep."

# ------------------------------------------------------------------ drawings
def svg(w, h, inner, extra=""):
    return f'<svg aria-hidden="true" viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="display: block; overflow: visible; {STICKER};{extra}">{inner}</svg>'

def desk_art():
    steam = ink("M84 28q-2.5-4 0-8 M89 28q2.5-4 0-8", 1.1, extra=f' style="{ANIM}transform-origin: 50% 100%; animation: steam 2.8s ease-out infinite;"')
    return svg(110, 96,
               wash(U, circle_d(22, 18, 22), AMBER, 0.4, ' style="animation: breathe 3.4s ease-in-out infinite;"')
               + wash(U, "M4 13l13-9 7 11z", AMBER, 0.6) + ink("M15 44h16 M23 44V26 L11 16 M4 13l13-9 7 11z", 1.3)
               + ink("M3 44H107", 2.4) + ink("M9 44V96 M101 44V96", 1.4)
               + wash(U, "M64 44h32v22h-32z", "#E9DCC4", 0.9) + ink("M64 44h32v22h-32z M76 55h8", 1.1)
               + wash(U, "M38 34h28v10h-28z", TERRA, 0.5) + ink("M38 34h28v10h-28z", 1.1)
               + wash(U, "M41 26h22v8h-22z", READ, 0.5) + ink("M41 26h22v8h-22z", 1.1)
               + wash(U, "M80 32h11v12h-11z", REST, 0.45) + ink("M80 32h11v12h-11z M91 35a3.5 3.5 0 0 1 0 7", 1.2) + steam)

def shelf_art():
    spines, colors = [], [READ, TERRA, GOALS, AMBER, READ, REST, TERRA, READ]
    for r, y in enumerate((60, 96, 132)):
        x = 8
        for i in range(5 if r else 4):
            w = 7 + (i * 3 + r) % 4
            hgt = 26 - (i + r) % 3 * 3
            spines.append(wash(U, f"M{x} {y - hgt}h{w}v{hgt}h{-w}z", colors[(i + r * 2) % 8], 0.5) + ink(f"M{x} {y - hgt}h{w}v{hgt}h{-w}z", 0.8))
            x += w + 2
    leaves = (f'<g style="{ANIM}transform-origin: 50% 100%; animation: sway 4.6s ease-in-out infinite;">'
              + wash(U, "M53 16q-12-10-6-24q10 8 6 24z", SAGE, 0.55) + ink("M53 16q-12-10-6-24q10 8 6 24z", 1)
              + wash(U, "M53 16q8-14 20-12q-4 12-20 12z", READ, 0.55) + ink("M53 16q8-14 20-12q-4 12-20 12z", 1) + "</g>")
    return svg(74, 136, leaves + wash(U, "M44 16h18v10h-18z", TERRA, 0.5) + ink("M44 16h18v10h-18z", 1.1)
               + ink("M4 26h66v110h-66z M4 62h66 M4 98h66", 1.4) + "".join(spines))

def kit_art():
    sparkle = ink("M50 4v6 M47 7h6", 1, extra=' style="animation: twinkle 1.8s ease-in-out infinite;"')
    return svg(88, 76, sparkle + wash(U, "M24 6h16v8a8 8 0 0 1-16 0z", AMBER, 0.6) + ink("M24 6h16v8a8 8 0 0 1-16 0z M32 22v6 M26 30h12", 1.2)
               + wash(U, "M6 34h52v36h-52z", SAGE, 0.45) + ink("M6 34h52v36h-52z M20 34v-6h24v6 M6 50h52", 1.3)
               + f'<path d="{circle_d(72, 62, 12)}" fill="{CARD}" stroke="{INK}" stroke-width="1.3"/>' + ink("M72 56l5 4-2 6h-6l-2-6z", 1))

def easel_art():
    note = (f'<g style="animation: float 2.4s ease-in-out infinite;">' + ink("M64 4v14 M64 4l9-2v12", 1.2)
            + f'<circle cx="62" cy="18" r="2.6" fill="{INK}"/><circle cx="71" cy="14" r="2.6" fill="{INK}"/></g>')
    return svg(76, 112, note + ink("M14 112L36 18L58 112 M22 82H50 M36 18V112", 1.3)
               + wash(U, "M10 26h52v40h-52z", "#F8E8CC", 0.95) + wash(U, "M12 60q12-14 24-6q12-8 24 2v10h-48z", SAGE, 0.5)
               + wash(U, circle_d(48, 36, 6), AMBER, 0.65) + ink("M10 26h52v40h-52z", 1.3))

def beanbag_art():
    return svg(64, 40, wash(U, "M4 38q-4-26 26-30q30-2 30 30z", TERRA, 0.4) + ink("M4 38q-4-26 26-30q30-2 30 30z M18 20q10 6 26 0", 1.2))

def motes_art():
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="1.4" fill="{AMBER}" style="animation: mote {d}s ease-in-out {dl}s infinite;"/>'
                   for x, y, d, dl in [(8, 60, 4.2, 0), (22, 70, 5.0, 1.2), (34, 56, 4.6, 2.1), (14, 40, 5.4, 0.6), (40, 74, 4.0, 2.8), (28, 30, 5.2, 1.8)])
    return f'<svg aria-hidden="true" viewBox="0 0 50 80" width="50" height="80" style="display: block; overflow: visible;">{dots}</svg>'

def journey_art():
    return (f'<svg aria-hidden="true" viewBox="0 0 64 44" width="64" height="44" style="display: block; overflow: visible; {STICKER};">'
            + wash(U, "M2 4h60v38h-60z", KRAFT, 0.7) + f'<path d="M5 6h26v34h-26z M33 6h26v34h-26z" fill="{CARD}" stroke="{INK}" stroke-width="1"/>'
            + wash(U, "M8 10h12v10h-12z", SAGE, 0.55) + wash(U, "M38 12h16v6h-16z", TERRA, 0.55) + ink("M8 26h18 M8 30h14 M37 24h18 M37 28h12", 0.8)
            + '<path d="M14 4l10 3" stroke="#D95D39" stroke-opacity="0.5" stroke-width="5"/></svg>')

# ------------------------------------------------------------------ 3-D pieces
def sprite(pid, x, y, w, h, art, label=None):
    """A paper cut-out standing on the floor that always turns to face you."""
    shadow = (f'<i aria-hidden="true" style="position: absolute; left: {x - w * 0.42:.0f}px; top: {y - 7}px; width: {w * 0.84:.0f}px; height: 14px; '
              f'border-radius: 50%; background: rgba(26,24,22,0.14); filter: blur(3px);"></i>')
    inner = art
    if pid:
        inner = (f'<button type="button" aria-label="{label}" onClick="{T("pick_" + pid)}" style="all: unset; display: block; cursor: pointer; '
                 f'transform-origin: 50% 100%; animation: {T("hop_" + pid)};">{art}</button>'
                 f'<span aria-hidden="true" style="position: absolute; left: 50%; top: -30px; margin-left: -9px; opacity: {T("pin_" + pid)}; transition: opacity 260ms; '
                 f'animation: float 1.6s ease-in-out infinite;">{PIN}</span>')
    return (shadow + f'<div style="position: absolute; left: {x - w / 2:.0f}px; top: {y - h}px; width: {w}px; height: {h}px; transform-origin: 50% 100%; '
            f'transform: rotateZ({T("counter")}deg) rotateX(-90deg); transition: {T("ease")};">{inner}</div>')

def wall(theta, inner=""):
    return (f'<div style="position: absolute; left: -{F}px; top: -{WALL_H}px; width: {2 * F}px; height: {WALL_H}px; '
            f'transform-origin: 50% 100%; transform: rotateZ({theta}deg) translateY(-{F}px) rotateX(-90deg); backface-visibility: hidden; '
            f'background: #F4ECDF repeating-linear-gradient(90deg, rgba(26,24,22,0.04) 0 1px, transparent 1px 14px); '
            f'border: 1.3px solid {INK}; border-bottom: 0; box-sizing: border-box;">'
            f'<i aria-hidden="true" style="position: absolute; left: 0; right: 0; bottom: 0; height: 9px; background: #E6D6BC; border-top: 1px solid {INK};"></i>{inner}</div>')

def base(theta):
    return (f'<div aria-hidden="true" style="position: absolute; left: -{F}px; top: 0; width: {2 * F}px; height: 18px; transform-origin: 50% 0; '
            f'transform: rotateZ({theta}deg) translateY({F}px) rotateX(-90deg); backface-visibility: hidden; background: #D9C4A0; '
            f'border: 1.3px solid {INK}; box-sizing: border-box;"></div>')

def window_piece():
    clouds = (f'<g style="opacity: {T("cloudOp")}; transition: opacity 700ms;"><g style="animation: drift 7s ease-in-out infinite;">'
              + wash(U, "M6 30q4-10 14-6q6-10 18-2q10 0 10 8z", "#A9A39A", 0.6) + ink("M6 30q4-10 14-6q6-10 18-2q10 0 10 8z", 1)
              + "</g>" + "".join(f'<path d="M{x} 36v6" stroke="{REST}" stroke-width="1.2" stroke-linecap="round" style="animation: rain 1.1s linear {d}s infinite;"/>'
                                 for x, d in [(14, 0), (26, 0.35), (38, 0.7), (50, 0.2), (60, 0.55)]) + "</g>")
    sun = (f'<g style="opacity: {T("sunOp")}; transition: opacity 700ms;">' + wash(U, circle_d(46, 22, 14), AMBER, 0.35, ' style="animation: breathe 3s ease-in-out infinite;"')
           + f'<path d="{circle_d(46, 22, 7)}" fill="#F8E8CC" stroke="{INK}" stroke-width="1.2"/></g>')
    curtain = lambda side: (f'<i aria-hidden="true" style="position: absolute; top: 14px; {side}: 6px; width: 16px; height: 74px; border-radius: 2px 2px 8px 8px; '
                            f'background: rgba(217,93,57,0.35); border: 1px solid {INK}; transform-origin: 50% 0; animation: sway 6s ease-in-out infinite;"></i>')
    return (f'<button type="button" onClick="{T("pick_window")}" aria-label="Window: sleep" style="all: unset; position: absolute; left: 18px; top: 16px; width: 92px; height: 82px; cursor: pointer; animation: {T("hop_window")};">'
            f'<span style="position: absolute; left: 12px; top: 6px; width: 68px; height: 62px; background: {T("sky")}; transition: background 700ms; border: 1.6px solid {INK}; overflow: hidden;">'
            f'<svg aria-hidden="true" viewBox="0 0 68 62" width="68" height="62" style="display: block;">{sun}{clouds}'
            + ink("M34 0V62 M0 31H68", 1.4) + '</svg></span>' + curtain("left") + curtain("right")
            + f'<i aria-hidden="true" style="position: absolute; left: 4px; right: 4px; top: 70px; height: 4px; background: {INK}; border-radius: 2px;"></i>'
            + f'<span aria-hidden="true" style="position: absolute; left: 50%; top: -28px; margin-left: -9px; opacity: {T("pin_window")}; transition: opacity 260ms; animation: float 1.6s ease-in-out infinite;">{PIN}</span></button>')

def lights_piece():
    bulbs = "".join(f'<g style="animation: twinkle {1.6 + (i % 3) * 0.5}s ease-in-out {i * 0.23:.2f}s infinite;"><path d="{circle_d(x, y, 7)}" fill="{AMBER}" opacity="0.35"/>'
                    f'<path d="{circle_d(x, y, 3.4)}" fill="#F8E8CC" stroke="{INK}" stroke-width="1"/></g>'
                    for i, (x, y) in enumerate([(18, 12), (44, 22), (72, 27), (100, 28), (128, 26), (156, 20), (182, 11)]))
    return (f'<svg aria-hidden="true" viewBox="0 0 200 40" width="200" height="40" style="position: absolute; left: 0; top: 10px; overflow: visible; '
            f'opacity: {T("lightsOp")}; transition: opacity 700ms;">' + ink("M0 6Q100 50 200 4", 1) + bulbs + "</svg>"
            + f'<div aria-hidden="true" style="position: absolute; left: 120px; top: 52px; width: 40px; height: 32px; border: 1.4px solid {INK}; background: {CARD};">'
            f'<svg viewBox="0 0 40 32" width="38" height="30">{wash(U, "M4 24q8-12 16-4q8-8 16 4v6h-32z", READ, 0.5)}</svg></div>')

def frames_piece():
    frame = lambda x, y, w, h, inner: (f'<span style="position: absolute; left: {x}px; top: {y}px; width: {w}px; height: {h}px; border: 3px solid {INK}; box-sizing: border-box; '
                                       f'background: {CARD}; box-shadow: 0 4px 6px -3px rgba(26,24,22,0.35); display: grid; place-items: center;">{inner}</span>')
    return (f'<button type="button" onClick="{T("pick_wall")}" aria-label="Frames: big goals" style="all: unset; position: absolute; left: 22px; top: 22px; width: 120px; height: 70px; cursor: pointer; animation: {T("hop_wall")};">'
            + frame(0, 0, 54, 64, f'<span style="display: flex; flex-direction: column; align-items: center; gap: 2px;"><span style="{SERIF}; font-size: 20px; line-height: 1;">K</span>'
                    f'<span style="{MONO}; font-size: 5px; letter-spacing: 0.1em;">MASTERED</span><i style="width: 18px; height: 2px; background: {TERRA};"></i></span>')
            + frame(64, 8, 44, 36, f'<span style="{MONO}; font-size: 6px; color: {SUB}; letter-spacing: 0.1em;">NEXT…</span>')
            + f'<span aria-hidden="true" style="position: absolute; left: 18px; top: -30px; opacity: {T("pin_wall")}; transition: opacity 260ms; animation: float 1.6s ease-in-out infinite;">{PIN}</span></button>')

def stage(w=350, h=310, controls=True):
    beam = (f'<div aria-hidden="true" style="position: absolute; left: -{F}px; top: -{F}px; width: {2 * F}px; height: {2 * F}px; pointer-events: none; '
            f'clip-path: polygon(14% 0, 46% 0, 64% 62%, 26% 62%); background: linear-gradient(180deg, rgba(248,232,204,0.95), rgba(248,232,204,0)); '
            f'opacity: {T("beamOp")}; transition: opacity 700ms;"><i style="position: absolute; inset: 0; background: rgba(217,119,6,0.12); animation: breathe 4s ease-in-out infinite;"></i></div>')
    rug = (f'<div aria-hidden="true" style="position: absolute; left: -62px; top: -28px; width: 124px; height: 92px; border-radius: 50%; border: 1.2px solid {INK}; '
           f'background: repeating-radial-gradient(circle, #F6E3DB 0 8px, #EEDCC4 8px 16px);"></div>')
    book = (f'<a href="Journey.dc.html" aria-label="Open Your Journey, the scrapbook" style="position: absolute; left: -22px; top: -16px; display: block; '
            f'transform: rotateZ(-10deg); transform-origin: 50% 50%;">{journey_art()}</a>')
    tag = (f'<div aria-hidden="true" style="position: absolute; left: -22px; top: -42px; width: 64px; height: 26px; transform-origin: 50% 100%; '
           f'transform: rotateZ({T("counter")}deg) rotateX(-90deg); transition: {T("ease")}; pointer-events: none;">'
           f'<span style="display: block; animation: float 2.2s ease-in-out infinite; padding: 3px 7px; border-radius: 999px; background: {INK}; color: {PAGE}; '
           f'{MONO}; font-size: 8px; letter-spacing: 0.08em; text-align: center; white-space: nowrap;">YOUR JOURNEY</span></div>')
    world = (f'<div style="position: absolute; left: 50%; top: 60%; width: 0; height: 0; transform-style: preserve-3d; '
             f'transform: {T("worldT")}; transition: {T("ease")};">'
             f'<div style="position: absolute; left: -{F}px; top: -{F}px; width: {2 * F}px; height: {2 * F}px; transform-style: preserve-3d;">'
             f'<div aria-hidden="true" style="position: absolute; inset: 0; background: #E8D7BB repeating-linear-gradient(0deg, rgba(26,24,22,0.07) 0 1px, transparent 1px 22px); border: 1.4px solid {INK};"></div>'
             f'<div style="position: absolute; left: {F}px; top: {F}px; width: 0; height: 0; transform-style: preserve-3d;">'
             + base(0) + base(90) + base(180) + base(270)
             + beam + rug + book
             + wall(0, window_piece()) + wall(90, frames_piece()) + wall(270, lights_piece()) + wall(180)
             + sprite("desk", -46, -74, 110, 96, desk_art(), "Desk: study and focus")
             + sprite("shelf", 74, -54, 74, 136, shelf_art(), "Bookshelf: reading")
             + sprite("kit", -70, 54, 88, 76, kit_art(), "Kit corner: sport")
             + sprite("easel", 58, 62, 76, 112, easel_art(), "Studio corner: making")
             + sprite(None, 44, 0, 64, 40, beanbag_art())
             + f'<div aria-hidden="true" style="position: absolute; left: 0; top: 0; transform-style: preserve-3d; opacity: {T("beamOp")}; transition: opacity 700ms;">' + sprite(None, -24, -18, 50, 80, motes_art()) + "</div>"
             + tag + "</div></div></div>")
    pad_btn = lambda d, lab, fn, pos: (f'<button type="button" aria-label="{lab}" onClick="{T(fn)}" style="position: absolute; {pos}; width: 40px; height: 40px; border: 0; border-radius: 50%; '
                                       f'background: transparent; color: {INK}; display: grid; place-items: center; padding: 0;">{svg_icon(d, 18, 2)}</button>')
    ctl = ""
    if controls:
        ctl = (f'<div role="group" aria-label="Turn the room" style="position: absolute; right: 10px; bottom: 10px; width: 116px; height: 116px; border-radius: 50%; '
               f'background: rgba(255,253,249,0.86); border: 1px solid {LINE}; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); {SHADOW};">'
               + pad_btn("M15 6l-6 6 6 6", "Turn left", "turnL", "left: 4px; top: 38px")
               + pad_btn("M9 6l6 6-6 6", "Turn right", "turnR", "right: 4px; top: 38px")
               + pad_btn("M6 15l6-6 6 6", "Look from higher", "tiltUp", "left: 38px; top: 4px")
               + pad_btn("M6 9l6 6 6-6", "Look from lower", "tiltDown", "left: 38px; bottom: 4px")
               + f'<button type="button" aria-label="Reset the view" onClick="{T("reset")}" style="position: absolute; left: 42px; top: 42px; width: 32px; height: 32px; border-radius: 50%; '
               f'border: 1.5px solid {INK}; background: {CARD}; padding: 0; display: grid; place-items: center;"><i style="width: 8px; height: 8px; border-radius: 50%; background: {TERRA};"></i></button></div>'
               f'<div role="group" aria-label="Zoom" style="position: absolute; right: 10px; top: 10px; display: flex; flex-direction: column; border-radius: 999px; '
               f'background: rgba(255,253,249,0.86); border: 1px solid {LINE}; {SHADOW};">'
               + f'<button type="button" aria-label="Zoom in" onClick="{T("zoomIn")}" style="width: 40px; height: 40px; border: 0; background: transparent; padding: 0; display: grid; place-items: center;">{svg_icon("M12 5v14 M5 12h14", 16, 2)}</button>'
               + f'<i aria-hidden="true" style="height: 1px; margin: 0 9px; background: {LINE};"></i>'
               + f'<button type="button" aria-label="Zoom out" onClick="{T("zoomOut")}" style="width: 40px; height: 40px; border: 0; background: transparent; padding: 0; display: grid; place-items: center;">{svg_icon("M5 12h14", 16, 2)}</button></div>'
               + f'<span aria-hidden="true" style="position: absolute; left: 10px; top: 10px; display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; '
               f'background: rgba(255,253,249,0.86); border: 1px solid {LINE}; font-size: 11.5px; color: {SUB}; opacity: {T("hintOp")}; transition: opacity 500ms; pointer-events: none;">'
               + svg_icon("M8 13V5a1.5 1.5 0 0 1 3 0v6 M11 10.5a1.5 1.5 0 0 1 3 0V12 M14 11.5a1.5 1.5 0 0 1 3 0V13 M17 12.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L5 15a1.6 1.6 0 0 1 2.6-1.8L8 14", 14, 1.6)
               + 'Drag to turn · tap anything</span>')
    return (f'<div onPointerDown="{T("down")}" onPointerMove="{T("move")}" onPointerUp="{T("up")}" onPointerLeave="{T("up")}" onPointerCancel="{T("up")}" '
            f'style="position: relative; width: {w}px; height: {h}px; border-radius: 22px; overflow: hidden; touch-action: none; user-select: none; cursor: {T("cursor")}; '
            f'perspective: 1000px; background: radial-gradient(80% 70% at 50% 35%, #FFFDF9 0%, #F3EBDD 100%); border: 1px solid {LINE}; {SHADOW};">'
            f'<svg width="0" height="0" style="position: absolute;" aria-hidden="true">{wc_defs(U)}</svg>' + world + ctl + "</div>")

def json_places():
    return json.dumps([{k: p[k] for k in ("id", "short", "area", "name", "level", "color", "pct", "built", "next")} for p in PLACES])

def logic(slept=True, at="desk", zoom=1.0):
    return f"""  constructor(props) {{
    super(props);
    this.state = {{ angle: -34, tilt: 58, zoom: {zoom}, at: '{at}', slept: {str(slept).lower()}, dragging: false, touched: false }};
    this.drag = null;
    this.moved = 0;
  }}
  renderVals() {{
    const P = {json_places()};
    const s = this.state;
    const at = P.find(p => p.id === s.at) || P[0];
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const v = {{
      worldT: 'rotateX(' + s.tilt + 'deg) rotateZ(' + s.angle + 'deg) scale(' + s.zoom + ')',
      counter: String(-s.angle),
      ease: s.dragging ? 'none' : 'transform 760ms cubic-bezier(.2,.9,.25,1.12)',
      cursor: s.dragging ? 'grabbing' : 'grab',
      hintOp: s.touched ? '0' : '1',
      sunOp: s.slept ? '1' : '0', cloudOp: s.slept ? '0' : '1', beamOp: s.slept ? '1' : '0', lightsOp: s.slept ? '1' : '0.75',
      sky: s.slept ? 'linear-gradient(180deg, #E1E8EE, #FBF3E4)' : 'linear-gradient(180deg, #C9CDD1, #E6E4DF)',
      skyLine: s.slept ? 'Slept 8 h 05 a night, so the light is in.' : 'A few short nights. The lights stay on.',
      name: at.name, area: at.area, level: (!s.slept && at.id === 'window') ? 'Calm overcast' : at.level, color: at.color, pct: at.pct + '%', next: at.next,
      built: (!s.slept && at.id === 'window') ? {json.dumps(MISSED_WINDOW)} : at.built,
      down: e => {{ this.drag = {{ x: e.clientX, y: e.clientY, a: s.angle, t: s.tilt }}; this.moved = 0; this.setState({{ dragging: true, touched: true }}); }},
      move: e => {{
        const d = this.drag; if (!d) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        this.moved = Math.max(this.moved, Math.abs(dx) + Math.abs(dy));
        this.setState({{ angle: d.a + dx * 0.55, tilt: clamp(d.t - dy * 0.25, 38, 72) }});
      }},
      up: () => {{ if (!this.drag) return; this.drag = null; this.setState({{ dragging: false }}); }},
      turnL: () => this.setState({{ angle: s.angle - 45, touched: true }}),
      turnR: () => this.setState({{ angle: s.angle + 45, touched: true }}),
      tiltUp: () => this.setState({{ tilt: clamp(s.tilt - 8, 38, 72), touched: true }}),
      tiltDown: () => this.setState({{ tilt: clamp(s.tilt + 8, 38, 72), touched: true }}),
      zoomIn: () => this.setState({{ zoom: Math.min(1.45, +(s.zoom + 0.15).toFixed(2)) }}),
      zoomOut: () => this.setState({{ zoom: Math.max(0.7, +(s.zoom - 0.15).toFixed(2)) }}),
      reset: () => this.setState({{ angle: -34, tilt: 58, zoom: {zoom} }}),
      weather: [['Slept well', true], ['Missed a few nights', false]].map(([label, val]) => {{
        const on = s.slept === val;
        return {{ label, checked: on ? 'true' : 'false', fill: on ? '{INK}' : '{CARD}', ink: on ? '{PAGE}' : '{INK}', line: on ? '{INK}' : '{LINE}', pick: () => this.setState({{ slept: val }}) }};
      }}),
      places: P.map(p => {{
        const on = p.id === at.id;
        return {{ short: p.short, pressed: on ? 'true' : 'false', fill: on ? '{INK}' : '{CARD}', ink: on ? '{PAGE}' : '{INK}', line: on ? '{INK}' : '{LINE}', dot: p.color,
          pick: () => this.setState({{ at: p.id }}) }};
      }})
    }};
    P.forEach(p => {{
      const on = p.id === at.id;
      v['pin_' + p.id] = on ? '1' : '0';
      v['hop_' + p.id] = on ? 'hop 760ms cubic-bezier(.3,1.4,.5,1)' : 'none';
      v['pick_' + p.id] = () => {{ if (this.moved > 6) return; this.setState({{ at: p.id }}); }};
    }});
    return v;
  }}
"""

def chip_row(list_name, aria):
    return (f'<div role="radiogroup" aria-label="{aria}" style="display: flex; flex-wrap: wrap; gap: 6px;">'
            f'<sc-for list="{{{{ {list_name} }}}}" as="c" hint-placeholder-count="2">'
            f'<button type="button" role="radio" aria-checked="{{{{ c.checked }}}}" onClick="{{{{ c.pick }}}}" style="min-height: 34px; padding: 0 13px; border: 1px solid {{{{ c.line }}}}; '
            f'border-radius: 999px; background: {{{{ c.fill }}}}; color: {{{{ c.ink }}}}; font: 500 13px \'Geist\', sans-serif;">{{{{ c.label }}}}</button></sc-for></div>')

# ------------------------------------------------------------------ boards
def sanctuary(slept=True, at="desk", title="Sanctuary"):
    from app import pad, h1
    places = ('<div role="group" aria-label="Places in your room" style="display: flex; flex-wrap: wrap; gap: 6px;">'
              '<sc-for list="{{ places }}" as="p" hint-placeholder-count="6">'
              f'<button type="button" aria-pressed="{{{{ p.pressed }}}}" onClick="{{{{ p.pick }}}}" style="display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; '
              f'border: 1px solid {{{{ p.line }}}}; border-radius: 999px; background: {{{{ p.fill }}}}; color: {{{{ p.ink }}}}; font: 500 13px \'Geist\', sans-serif;">'
              '<i aria-hidden="true" style="width: 7px; height: 7px; border-radius: 50%; background: {{ p.dot }};"></i>{{ p.short }}</button></sc-for></div>')
    info = (f'<section aria-live="polite" style="{CARDCSS}; padding: 13px 16px; display: flex; flex-direction: column; gap: 5px;">'
            f'<span style="display: flex; justify-content: space-between; align-items: center; gap: 8px;"><span style="{LABEL}; color: {{{{ color }}}};">{{{{ area }}}} · {{{{ level }}}}</span>'
            f'<span style="font-size: 12px; color: {SUB}; text-align: right;">{{{{ next }}}}</span></span>'
            f'<h2 style="margin: 0; {SERIF}; font-weight: 500; font-size: 21px; line-height: 1.15;">{{{{ name }}}}</h2>'
            f'<p style="margin: 0; font-size: 13px; line-height: 1.4; color: {SUB};">{{{{ built }}}}</p>'
            f'<span style="display: block; height: 5px; border-radius: 99px; background: rgba(26,24,22,0.08); overflow: hidden; margin-top: 3px;">'
            f'<i style="display: block; height: 100%; width: {{{{ pct }}}}; background: {{{{ color }}}}; border-radius: 99px; transition: width 600ms cubic-bezier(.2,.8,.2,1);"></i></span></section>')
    journey_link = (f'<a href="Journey.dc.html" style="display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border-radius: 999px; '
                    f'background: {INK}; color: {PAGE}; font-size: 13px; font-weight: 600; text-decoration: none; white-space: nowrap;">'
                    + svg_icon("M3 5c3-2 6-2 9 0v14c-3-2-6-2-9 0z M12 5c3-2 6-2 9 0v14c-3-2-6-2-9 0z", 15, 1.7, PAGE) + "Your Journey</a>")
    body = header() + pad(
        f'<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 10px;"><div>{h1("Your Comfy Zone", 28)}'
        f'<p style="margin: 3px 0 0; font-size: 13px; color: {SUB};">{{{{ skyLine }}}}</p></div>{journey_link}</div>'
        + stage() + info + places
        + f'<div style="display: flex; align-items: center; gap: 8px;"><span style="{LABEL};">This week</span>' + chip_row("weather", "How this week went") + "</div>", 10)
    return phone(title, body, "sanctuary", logic(slept, at))

WEEKS = [
    dict(tag="WEEK 47 · 17–23 NOV", photo="First full mock, done.", leaf="1 book finished", ticket="Mock paper A · 58%",
         keys="Piano on 3 days", sleep="Slept well · 5 nights", story="The week you set the bar. September you would not believe the next one."),
    dict(tag="WEEK 48 · 24–30 NOV", photo="5 km in 22:41. A new best.", leaf="2 books finished", ticket="Mock paper B · 71%",
         keys="Scales on 5 days", sleep="Slept well · 6 nights", story="A strong week for Physics. You stayed after training on Thursday and still made lights out."),
    dict(tag="THIS WEEK · SO FAR", photo="Kinematics, mastered.", leaf="Halfway through one", ticket="Rematch booked · Sat",
         keys="Piano on 2 days", sleep="Slept well · 2 nights", story="Two days in. Kinematics got its frame on Tuesday, and the desk lamp is brighter for it."),
]

def journey():
    from app import pad, h1
    paper = "background: #FFFDF9 radial-gradient(rgba(26,24,22,0.04) 0.6px, transparent 0.8px); background-size: 6px 6px;"
    pop = lambda r, d: f'--r: {r}deg; transform: rotate({r}deg); animation: {{{{ pop }}}} 560ms cubic-bezier(.3,1.5,.5,1) {d}ms both;'
    left = (f'<div style="position: absolute; left: 10px; top: 10px; bottom: 10px; width: 160px; {paper} border-radius: 6px 2px 2px 6px; '
            f'box-shadow: inset -14px 0 18px -14px rgba(26,24,22,0.35); padding: 14px 12px; box-sizing: border-box;">'
            f'<span style="display: inline-block; {MONO}; font-size: 9.5px; letter-spacing: 0.1em; color: {SUB}; {pop(-2, 60)}">{{{{ w.tag }}}}</span>'
            f'<i aria-hidden="true" style="position: absolute; left: 40px; top: 44px; width: 64px; height: 16px; background: repeating-linear-gradient(45deg, rgba(217,93,57,0.4) 0 6px, rgba(217,93,57,0.25) 6px 12px); z-index: 2; {pop(-6, 200)}"></i>'
            f'<figure style="margin: 20px 0 0 4px; width: 128px; padding: 8px 8px 22px; box-sizing: border-box; background: {CARD}; box-shadow: 0 6px 12px -6px rgba(26,24,22,0.4); {pop(-4, 260)}">'
            f'<svg viewBox="0 0 112 86" width="112" height="86" aria-hidden="true" style="display: block; background: #F3EBDD;">'
            + wash(U, "M0 52q30-12 56-4q28 8 56-2v40h-112z", SAGE, 0.5) + wash(U, circle_d(84, 24, 12), AMBER, 0.45)
            + ink("M18 70V50h26v20 M0 52q30-12 56-4q28 8 56-2", 1.2) + f'<path d="{circle_d(62, 68, 6)}" fill="{CARD}" stroke="{INK}" stroke-width="1.1"/></svg>'
            f'<figcaption style="margin-top: 6px; {SERIF}; font-style: italic; font-size: 13px; line-height: 1.2;">{{{{ w.photo }}}}</figcaption></figure>'
            f'<div style="display: flex; align-items: center; gap: 8px; margin-top: 18px; {pop(3, 420)}">'
            f'<svg viewBox="0 0 30 40" width="30" height="40" aria-hidden="true">' + wash(U, "M15 38q-14-14 0-36q14 22 0 36z", READ, 0.6)
            + ink("M15 38q-14-14 0-36q14 22 0 36z M15 38V8 M15 18l-5-4 M15 26l5-4", 1) + '</svg>'
            f'<span style="{SERIF}; font-style: italic; font-size: 13.5px;">{{{{ w.leaf }}}}</span></div></div>')
    right = (f'<div style="position: absolute; right: 10px; top: 10px; bottom: 10px; width: 160px; {paper} border-radius: 2px 6px 6px 2px; '
             f'box-shadow: inset 14px 0 18px -14px rgba(26,24,22,0.35); padding: 16px 12px; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px;">'
             f'<div style="position: relative; display: flex; border: 1.2px solid {TERRA}; border-radius: 6px; background: #FBEDE6; {pop(4, 340)}">'
             f'<span style="padding: 8px; display: flex; flex-direction: column; gap: 2px; flex: 1;"><span style="{MONO}; font-size: 8px; letter-spacing: 0.14em; color: {TERRA};">ADMIT ONE</span>'
             f'<span style="font-size: 12.5px; font-weight: 600; line-height: 1.2;">{{{{ w.ticket }}}}</span></span>'
             f'<span style="width: 22px; border-left: 1.2px dashed {TERRA}; display: grid; place-items: center; {MONO}; font-size: 8px; color: {TERRA}; writing-mode: vertical-rl;">KEEP</span></div>'
             f'<div style="display: flex; align-items: center; gap: 8px; {pop(-3, 480)}"><span aria-hidden="true" style="display: flex; padding: 3px; background: {CARD}; border: 1px solid {INK}; border-radius: 3px;">'
             + "".join(f'<i style="width: 7px; height: 22px; border: 0.8px solid {INK}; background: {CARD};"></i>' for _ in range(6))
             + f'</span><span style="font-size: 12.5px; font-weight: 500;">{{{{ w.keys }}}}</span></div>'
             f'<span style="align-self: flex-start; display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border: 2px double {REST}; border-radius: 6px; color: {REST}; '
             f'{MONO}; font-size: 9px; font-weight: 600; letter-spacing: 0.1em; {pop(-7, 600)}">' + svg_icon("M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 2v2 M12 20v2 M2 12h2 M20 12h2", 12, 1.8, REST) + '{{ w.sleep }}</span>'
             f'<p style="margin: 0; {SERIF}; font-style: italic; font-size: 14.5px; line-height: 1.35; {pop(0, 720)}">{{{{ w.story }}}}</p>'
             f'<span style="margin-top: auto; {MONO}; font-size: 8.5px; letter-spacing: 0.08em; color: {SUB}; {pop(0, 820)}">CAUGHT FOR YOU · NOTHING TO LOG</span></div>')
    leaf = (f'<div aria-hidden="true" style="position: absolute; top: 10px; bottom: 10px; width: 160px; {paper} {{{{ leafPos }}}} transform-origin: {{{{ leafOrigin }}}}; '
            f'animation: {{{{ leafAnim }}}}; opacity: 0; box-shadow: 0 0 24px rgba(26,24,22,0.25); z-index: 5;"></div>')
    book = (f'<div style="position: relative; width: 350px; height: 452px; perspective: 1400px;">'
            f'<div aria-hidden="true" style="position: absolute; inset: 0; border-radius: 12px; background: {KRAFT}; box-shadow: 0 1px 0 rgba(255,255,255,0.4) inset, 0 26px 40px -24px rgba(26,24,22,0.55);"></div>'
            f'<svg width="0" height="0" style="position: absolute;" aria-hidden="true">{wc_defs(U)}</svg>'
            f'<sc-for list="{{{{ page }}}}" as="w" hint-placeholder-count="1">{left}{right}</sc-for>'
            f'<i aria-hidden="true" style="position: absolute; left: 172px; top: 10px; bottom: 10px; width: 6px; background: linear-gradient(90deg, rgba(26,24,22,0.25), rgba(26,24,22,0.05), rgba(26,24,22,0.25));"></i>'
            + leaf + "</div>")
    def nav_btn(lab, fn, d, side):
        icon = svg_icon(d, 16, 2)
        return (f'<button type="button" onClick="{{{{ {fn} }}}}" disabled="{{{{ {fn}Off }}}}" style="display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; '
                f'border: 1px solid {LINE}; border-radius: 999px; background: {CARD}; color: {INK}; font: 500 14px \'Geist\', sans-serif; opacity: {{{{ {fn}Op }}}};">'
                + (icon + lab if side == "l" else lab + icon) + "</button>")
    controls = (f'<div style="display: flex; justify-content: space-between; align-items: center;">' + nav_btn("{{ prevLabel }}", "prev", "M15 6l-6 6 6 6", "l")
                + f'<span style="display: flex; gap: 6px;" aria-hidden="true"><sc-for list="{{{{ dots }}}}" as="d" hint-placeholder-count="3"><i style="width: {{{{ d.w }}}}; height: 6px; border-radius: 99px; background: {{{{ d.c }}}}; transition: width 300ms;"></i></sc-for></span>'
                + nav_btn("{{ nextLabel }}", "next", "M9 6l6 6-6 6", "r") + "</div>")
    css = ("@keyframes popA{from{opacity:0;transform:scale(.55) rotate(var(--r))}to{opacity:1;transform:scale(1) rotate(var(--r))}}"
           "@keyframes popB{from{opacity:0;transform:scale(.55) rotate(var(--r))}to{opacity:1;transform:scale(1) rotate(var(--r))}}"
           "@keyframes turnNextA{0%{opacity:1;transform:rotateY(0)}88%{opacity:1}100%{opacity:0;transform:rotateY(-180deg)}}"
           "@keyframes turnNextB{0%{opacity:1;transform:rotateY(0)}88%{opacity:1}100%{opacity:0;transform:rotateY(-180deg)}}"
           "@keyframes turnPrevA{0%{opacity:1;transform:rotateY(0)}88%{opacity:1}100%{opacity:0;transform:rotateY(180deg)}}"
           "@keyframes turnPrevB{0%{opacity:1;transform:rotateY(0)}88%{opacity:1}100%{opacity:0;transform:rotateY(180deg)}}")
    body = (f'<style>{css}</style>' + header() + pad(
        f'<div style="display: flex; justify-content: space-between; align-items: flex-end;"><div><span style="{LABEL};">The scrapbook</span>{h1("Your Journey", 32)}</div>'
        f'<a href="Sanctuary.dc.html" style="font-size: 13px; font-weight: 500; padding-bottom: 4px;">Back to your room</a></div>'
        f'<p style="margin: -4px 0 0; {SERIF}; font-style: italic; font-size: 15.5px; color: {SUB};">Every week becomes a page. Panalo glues it in, so you never have to.</p>'
        + book + controls, 12))
    logic_js = f"""  constructor(props) {{
    super(props);
    this.state = {{ i: 1, n: 0, dir: '' }};
  }}
  renderVals() {{
    const W = {json.dumps(WEEKS)};
    const s = this.state;
    const ab = s.n % 2 ? 'B' : 'A';
    const go = d => () => {{
      const i = s.i + d;
      if (i < 0 || i >= W.length) return;
      this.setState({{ i, n: s.n + 1, dir: d > 0 ? 'Next' : 'Prev' }});
    }};
    const label = i => (i === W.length - 1 ? 'This week' : 'Week ' + (47 + i));
    return {{
      page: [W[s.i]],
      pop: 'pop' + ab,
      leafAnim: s.dir ? 'turn' + s.dir + ab + ' 760ms cubic-bezier(.45,.05,.25,1) both' : 'none',
      leafPos: s.dir === 'Prev' ? 'left: 10px;' : 'right: 10px;',
      leafOrigin: s.dir === 'Prev' ? '100% 50%' : '0 50%',
      prev: go(-1), next: go(1),
      prevOff: s.i === 0, nextOff: s.i === W.length - 1,
      prevOp: s.i === 0 ? '0.35' : '1', nextOp: s.i === W.length - 1 ? '0.35' : '1',
      prevLabel: s.i > 0 ? label(s.i - 1) : 'Week 46',
      nextLabel: s.i < W.length - 1 ? label(s.i + 1) : 'Next week',
      dots: W.map((w, k) => ({{ w: k === s.i ? '22px' : '6px', c: k === s.i ? '{INK}' : 'rgba(26,24,22,0.2)' }}))
    }};
  }}
"""
    return phone("Your Journey", body, "sanctuary", logic_js)

def arrival():
    from app import pad, h1
    shreds = "".join(f'<i aria-hidden="true" style="position: absolute; left: {x}px; top: 160px; width: {w}px; height: 5px; background: {c}; border-radius: 1px; '
                     f'opacity: 0; animation: {{{{ shredAnim }}}}; animation-delay: {350 + d}ms; --dx: {dx}px; --rot: {r}deg;"></i>'
                     for x, w, c, d, dx, r in [(140, 12, TERRA, 0, -60, 200), (160, 9, AMBER, 80, -20, -160), (180, 11, SAGE, 40, 30, 220),
                                               (200, 8, TERRA, 120, 70, -200), (170, 10, KRAFT, 160, -40, 140), (190, 7, AMBER, 60, 50, -120)])
    cert = (f'<div aria-hidden="true" style="position: absolute; left: 105px; top: 96px; width: 140px; height: 172px; box-sizing: border-box; border: 6px solid {INK}; background: {CARD}; '
            f'box-shadow: 0 18px 28px -16px rgba(26,24,22,0.5); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; '
            f'opacity: {{{{ certOp }}}}; transform: {{{{ certT }}}}; transition: opacity 500ms 500ms, transform 900ms cubic-bezier(.2,1.3,.4,1) 450ms; z-index: 1;">'
            f'<svg viewBox="0 0 90 40" width="90" height="40" aria-hidden="true">' + wash("a", "M4 30q20-26 42-10q20-16 40 8v10h-82z", TERRA, 0.5)
            + ink("M8 34q12-6 22 0t22 0t22 0", 1) + '</svg>'
            f'<span style="{SERIF}; font-size: 24px; line-height: 1;">Kinematics</span><span style="{MONO}; font-size: 9px; letter-spacing: 0.14em; color: {SUB};">2 DECEMBER 2026</span>'
            f'<span style="display: inline-block; padding: 2px 8px; border: 2px double {TERRA}; border-radius: 6px; color: {TERRA}; {MONO}; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; '
            f'--r: -8deg; transform: rotate(-8deg); animation: {{{{ stampAnim }}}};">MASTERED</span></div>')
    box = (f'<button type="button" onClick="{{{{ open }}}}" aria-label="{{{{ boxLabel }}}}" style="all: unset; position: absolute; left: 85px; top: 180px; width: 180px; height: 130px; cursor: pointer; z-index: 2; '
           f'animation: {{{{ boxIdle }}}}; transform-origin: 50% 100%;">'
           f'<span style="position: absolute; inset: 0; background: {KRAFT}; border: 1.5px solid {INK}; border-radius: 4px; box-shadow: 0 20px 30px -18px rgba(26,24,22,0.5);">'
           f'<i style="position: absolute; left: 84px; top: 0; bottom: 0; width: 10px; background: rgba(217,93,57,0.55);"></i>'
           f'<span style="position: absolute; left: 14px; bottom: 14px; padding: 4px 8px; background: {CARD}; border: 1px solid {INK}; {MONO}; font-size: 9px; letter-spacing: 0.08em; transform: rotate(-3deg);">TO: ALEX’S ROOM</span></span>'
           f'<span style="position: absolute; left: -6px; right: -6px; top: -16px; height: 24px; background: #D8BC94; border: 1.5px solid {INK}; border-radius: 4px; '
           f'transform-origin: 0 100%; transform: {{{{ lidT }}}}; opacity: {{{{ lidOp }}}}; transition: transform 700ms cubic-bezier(.5,-0.3,.3,1.3), opacity 400ms 500ms;">'
           f'<i style="position: absolute; left: 90px; top: 0; bottom: 0; width: 10px; background: rgba(217,93,57,0.55);"></i></span></button>')
    stagebox = (f'<div style="position: relative; width: 350px; height: 340px; border-radius: 22px; overflow: hidden; background: radial-gradient(70% 60% at 50% 45%, #FFFDF9, #F3EBDD); '
                f'border: 1px solid {LINE}; {SHADOW};">'
                f'<svg width="0" height="0" style="position: absolute;" aria-hidden="true">{wc_defs("a")}</svg>'
                f'<i aria-hidden="true" style="position: absolute; left: 90px; top: 300px; width: 170px; height: 18px; border-radius: 50%; background: rgba(26,24,22,0.14); filter: blur(4px);"></i>'
                + cert + box + shreds + "</div>")
    css = ("@keyframes shred{0%{opacity:0;transform:translate(0,0) rotate(0)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx),-150px) rotate(var(--rot))}}"
           "@keyframes wobble{0%,100%{transform:rotate(0)}20%{transform:rotate(-3deg)}40%{transform:rotate(3deg)}60%{transform:rotate(-1.5deg)}80%{transform:rotate(0)}}")
    body = (f'<style>{css}</style>' + header() + pad(
        f'<div><span style="{LABEL}; color: {TERRA};">Something new for your room</span>{h1("Kinematics, mastered.", 32)}'
        f'<p style="margin: 6px 0 0; font-size: 14px; color: {SUB};">Nine out of ten, on three separate days. That is mastery, so it gets a frame.</p></div>'
        + stagebox
        + '<sc-if value="{{ closed }}" hint-placeholder-val="{{ true }}">'
        + f'<div style="display: flex; flex-direction: column; gap: 8px;"><button type="button" onClick="{{{{ open }}}}" style="min-height: 50px; border: 0; border-radius: 999px; background: {INK}; color: {PAGE}; font: 600 16px \'Geist\', sans-serif;">Open it</button>'
        + f'<p style="margin: 0; text-align: center; font-size: 13px; color: {SUB};">Or leave it for later. It keeps.</p></div></sc-if>'
        + '<sc-if value="{{ opened }}" hint-placeholder-val="{{ false }}">'
        + f'<div style="display: flex; flex-direction: column; gap: 8px;"><a href="Sanctuary.dc.html" style="display: grid; place-items: center; min-height: 50px; border-radius: 999px; background: {TERRA}; color: #FFFDF9; font-weight: 600; text-decoration: none;">Hang it in your room</a>'
        + f'<p style="margin: 0; text-align: center; font-size: 13px; color: {SUB};">It also goes on this week’s page of Your Journey.</p></div></sc-if>', 14))
    logic_js = """  constructor(props) {
    super(props);
    this.state = { opened: false };
  }
  renderVals() {
    const o = this.state.opened;
    return {
      opened: o, closed: !o,
      boxLabel: o ? 'Opened parcel' : 'Open the parcel',
      open: () => this.setState({ opened: true }),
      boxIdle: o ? 'none' : 'wobble 1.6s ease-in-out 1s infinite',
      lidT: o ? 'translateY(-30px) rotate(-72deg)' : 'none', lidOp: o ? '0' : '1',
      certOp: o ? '1' : '0', certT: o ? 'translateY(-80px) rotate(-2deg)' : 'translateY(90px) scale(.7)',
      stampAnim: o ? 'thud 560ms cubic-bezier(.3,1.5,.5,1) 1300ms both' : 'none',
      shredAnim: o ? 'shred 1400ms cubic-bezier(.2,.7,.3,1) both' : 'none'
    };
  }
"""
    return phone("A new frame", body, "sanctuary", logic_js)

BOARDS = {
    "Sanctuary": lambda: sanctuary(),
    "Journey": journey,
    "Arrival": arrival,
    "SanctuaryRough": lambda: sanctuary(slept=False, at="window", title="Sanctuary, a rough week"),
}
