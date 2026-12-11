# Four ways to draw the Sanctuary: ink line art over watercolour washes.
# Every scene takes the same inputs: sun/cloud opacity (sleep sets the
# weather) and pin opacity per area (which place is selected).
from kit import INK, PAGE, TERRA, SAGE, AMBER, CAT, wc_defs, wash, ink, circle_d, MONO, SERIF

AREAS = ["study", "sport", "make", "read", "goals"]
GREY, STONE, SKY = "#A9A39A", "#8C8478", "#E1E8EE"
OLIVE, OLIVE_T = CAT["read"]

def pin(x, y, op):
    return (f'<g class="wc" opacity="{op}"><path d="M{x} {y} l-7 -11 a9 9 0 1 1 14 0z" fill="{TERRA}" stroke="{INK}" stroke-width="1.2"/>'
            f'<circle cx="{x}" cy="{y - 15}" r="2.6" fill="{PAGE}"/></g>')

def sun(uid, cx, cy, r, op):
    rays = " ".join(f"M{cx + dx} {cy + dy} l{ex} {ey}" for dx, dy, ex, ey in
                    [(0, -r - 6, 0, -7), (0, r + 6, 0, 7), (-r - 6, 0, -7, 0), (r + 6, 0, 7, 0),
                     (-r - 3, -r - 3, -5, -5), (r + 3, -r - 3, 5, -5), (-r - 3, r + 3, -5, 5), (r + 3, r + 3, 5, 5)])
    return (f'<g class="wc" opacity="{op}">' + wash(uid, circle_d(cx, cy, r + 14), AMBER, 0.28)
            + ink(circle_d(cx, cy, r), 1.4, "#F8E8CC") + ink(rays, 1.2) + "</g>")

def clouds(uid, pts, op):
    out = []
    for x, y, s in pts:
        d = f"M{x} {y} q{6*s} {-14*s} {20*s} {-8*s} q{10*s} {-14*s} {26*s} {-2*s} q{14*s} {0} {14*s} {10*s} z"
        out.append(wash(uid, d, GREY, 0.5) + ink(d, 1.1))
    return f'<g class="wc" opacity="{op}">' + "".join(out) + "</g>"

def frame(uid, body, w=358, h=330, label="Your Sanctuary"):
    return (f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{label}" style="display: block;">'
            + wc_defs(uid) + body + "</svg>")

def campus(uid, sun_op="1", cloud_op="0", pins=None):
    p = pins or {a: "0" for a in AREAS}
    s = []
    s.append(wash(uid, "M0 0H358V240H0Z", "#F3EBDD", 0.55))
    s.append(sun(uid, 300, 56, 16, sun_op))
    s.append(clouds(uid, [(40, 70, 1.6), (150, 46, 1.3), (250, 80, 1.5)], cloud_op))
    s.append(wash(uid, "M0 230 Q90 200 180 222 T358 214 V330 H0Z", "#DDEBE3", 0.95))
    s.append(ink("M0 230 Q90 200 180 222 T358 214", 1.2))
    # trees
    for cx, cy, r in [(226, 196, 18), (136, 206, 12), (346, 200, 14)]:
        s.append(wash(uid, circle_d(cx, cy, r), SAGE, 0.35) + ink(circle_d(cx, cy, r), 1.2) + ink(f"M{cx} {cy + r}v14", 1.2))
    # conservatory (reading)
    s.append(wash(uid, "M140 228V200a37 37 0 0 1 74 0V228Z", OLIVE, 0.4))
    s.append(ink("M140 228V200a37 37 0 0 1 74 0V228Z") + ink("M158 228V172 M177 228V163 M196 228V172 M140 206H214", 1))
    # library and clocktower (study)
    s.append(wash(uid, "M24 172H124V244H24Z", TERRA, 0.28) + wash(uid, "M60 146V92H88V146Z", TERRA, 0.3))
    s.append(wash(uid, "M18 172L74 146L130 172Z", STONE, 0.3) + wash(uid, "M56 92L74 64L92 92Z", STONE, 0.35))
    s.append(ink("M24 172H124V244H24Z M18 172L74 146L130 172 M60 146V92H88V146 M56 92L74 64L92 92Z"))
    s.append(ink(circle_d(74, 112, 9), 1.3, "#FFFDF9") + ink("M74 112v-6 M74 112l4 2", 1.2))
    for x in (38, 94):
        s.append(wash(uid, f"M{x} 188h14v18h-{14}z", AMBER, 0.55) + ink(f"M{x} 188h14v18h-14z", 1))
    s.append(ink("M66 244v-18a8 8 0 0 1 16 0v18", 1.2))
    # workshop and studio (making)
    s.append(wash(uid, "M250 236V182H338V236Z", AMBER, 0.3))
    s.append(ink("M250 236V182H338V236 M250 182L272 164V182L294 164V182L316 164V182L338 164V182 M326 172V150h8v18"))
    s.append(ink("M262 196h30v22h-30z M277 196v22 M306 236v-26h18v26", 1.1))
    s.append(ink("M300 200v-10l8-2v10", 1.1) + ink(circle_d(298, 200, 2), 1, INK) + ink(circle_d(306, 198, 2), 1, INK))
    # grounds, track and courts (sport)
    s.append(wash(uid, "M110 292a70 20 0 1 0 140 0a70 20 0 1 0 -140 0z", SAGE, 0.32))
    s.append(ink("M110 292a70 20 0 1 0 140 0a70 20 0 1 0 -140 0z") + ink("M126 292a54 13 0 1 0 108 0a54 13 0 1 0 -108 0z", 0.9))
    s.append(ink("M170 294v-10h20v10", 1.1))
    s.append(wash(uid, "M22 270h62v40h-62z", SAGE, 0.25) + ink("M22 270h62v40h-62z M53 270v40", 1.1))
    # lanterns (sleep) along the path
    s.append(ink("M92 254Q180 266 262 252", 1, extra=' stroke-dasharray="3 4"'))
    for x, y in [(100, 256), (150, 262), (210, 262), (258, 254)]:
        s.append(ink(f"M{x} {y}v-12", 1.1) + f'<g class="wc" opacity="{sun_op}">' + wash(uid, circle_d(x, y - 15, 6), AMBER, 0.6) + "</g>" + ink(circle_d(x, y - 15, 3), 1, "#FFFDF9"))
    # monument (big goals)
    s.append(wash(uid, "M294 308L297 270L303 262L309 270L312 308Z", STONE, 0.35) + ink("M294 308L297 270L303 262L309 270L312 308Z M286 308h34v7h-34z", 1.2))
    s.append(pin(74, 58, p["study"]) + pin(180, 270, p["sport"]) + pin(294, 146, p["make"]) + pin(177, 156, p["read"]) + pin(303, 252, p["goals"]))
    return frame(uid, "".join(s), label="Your Sanctuary drawn as a campus")

def garden(uid, sun_op="1", cloud_op="0", pins=None):
    p = pins or {a: "0" for a in AREAS}
    s = [wash(uid, "M0 0H358V220H0Z", "#F3EBDD", 0.55), sun(uid, 300, 50, 15, sun_op),
         clouds(uid, [(30, 60, 1.4), (170, 40, 1.3), (250, 72, 1.4)], cloud_op),
         wash(uid, "M0 210 Q180 188 358 206 V330 H0Z", "#DDEBE3", 0.95), ink("M0 210 Q180 188 358 206", 1.2)]
    # old oak and greenhouse (reading)
    for cx, cy, r in [(48, 140, 26), (78, 128, 28), (66, 160, 24)]:
        s.append(wash(uid, circle_d(cx, cy, r), SAGE, 0.3))
    s.append(ink("M30 150a24 24 0 0 1 22-34a28 28 0 0 1 52 8a24 24 0 0 1 -10 44a24 24 0 0 1 -48 2a20 20 0 0 1 -16-20z", 1.2) + ink("M66 178v36 M66 196l-10-8 M66 190l10-8", 1.2))
    s.append(wash(uid, "M150 214V192l20-14h40l20 14v22Z", OLIVE, 0.35) + ink("M150 214V192l20-14h40l20 14v22Z M170 178V214 M190 178V214 M210 178V214 M150 198H230", 1.1))
    # potting shed (making)
    s.append(wash(uid, "M270 228V176H340V228Z", AMBER, 0.3) + ink("M270 228V176H340V228 M264 178L305 150L346 178 M296 228v-26h18v26 M278 188h14v12h-14z", 1.2))
    for x in (318, 330):
        s.append(wash(uid, f"M{x - 4} 214h8l-1 8h-6z", TERRA, 0.5) + ink(f"M{x - 4} 214h8l-1 8h-6z", 1))
    # sundial bed (study)
    s.append(wash(uid, "M24 276a58 18 0 1 0 116 0a58 18 0 1 0 -116 0z", TERRA, 0.22) + ink("M24 276a58 18 0 1 0 116 0a58 18 0 1 0 -116 0z", 1.1))
    for x, y in [(40, 270), (56, 282), (108, 284), (124, 270), (72, 290), (96, 266)]:
        s.append(wash(uid, circle_d(x, y - 10, 5), TERRA, 0.6) + ink(f"M{x} {y}v-6", 1))
    s.append(ink("M82 272V244 M72 244h20 M82 244l-8-8h16z", 1.2))
    # lawn and path (sport)
    s.append(wash(uid, "M150 318L186 236H262L310 318Z", SAGE, 0.3) + ink("M150 318L186 236H262L310 318", 1.1) + ink("M206 318L222 236 M246 318L232 236", 0.9, extra=' stroke-dasharray="4 4"'))
    s.append(ink("M214 290q8-14 16 0 M246 274q6-10 12 0", 1.2))
    # carved stone (goals)
    s.append(wash(uid, "M314 312a22 12 0 1 0 40 0a22 12 0 1 0 -40 0z", STONE, 0.35) + ink("M314 312a20 12 0 1 1 40 0z M324 304h20", 1.1))
    s.append(pin(82, 230, p["study"]) + pin(232, 262, p["sport"]) + pin(305, 140, p["make"]) + pin(70, 96, p["read"]) + pin(334, 292, p["goals"]))
    return frame(uid, "".join(s), label="Your Sanctuary drawn as a garden")

def room(uid, sun_op="1", cloud_op="0", pins=None):
    p = pins or {a: "0" for a in AREAS}
    s = [wash(uid, "M0 0H358V236H0Z", "#F3EBDD", 0.6), wash(uid, "M0 236H358V330H0Z", "#E9DCC4", 0.6), ink("M0 236H358", 1.2)]
    # window: the light is your sleep
    s.append(wash(uid, "M22 26H122V116H22Z", SKY, 0.9))
    s.append(sun(uid, 92, 58, 11, sun_op) + clouds(uid, [(30, 80, 1.0), (70, 60, 0.9)], cloud_op))
    s.append(ink("M22 26H122V116H22Z M72 26V116 M22 71H122", 1.4) + ink("M16 120H128", 2))
    # framed certificates (goals)
    for x in (26, 62):
        s.append(ink(f"M{x} 130h26v24h-26z", 1.2) + wash(uid, circle_d(x + 13, 144, 5), AMBER, 0.6))
    # bookshelf and plant (reading)
    s.append(ink("M150 30h96v80h-96z M150 70h96", 1.2))
    for i, c in enumerate([OLIVE, TERRA, OLIVE, STONE, OLIVE, AMBER, OLIVE]):
        x = 156 + i * 12
        s.append(wash(uid, f"M{x} 36h9v34h-9z", c, 0.45) + wash(uid, f"M{x} 76h9v34h-9z", [STONE, OLIVE, TERRA][i % 3], 0.35))
    s.append(ink("M232 30q-8-16 0-24 q8 8 0 24 M226 30q-12-6-10-16", 1.1))
    # desk and lamp (study)
    s.append(wash(uid, circle_d(222, 134, 28), AMBER, 0.25))
    s.append(ink("M128 168H262", 2.2) + ink("M138 168V236 M252 168V236", 1.3))
    s.append(wash(uid, "M146 156h40v12h-40z", TERRA, 0.45) + ink("M146 156h40v12h-40z M150 150h32v6h-32z", 1.1))
    s.append(ink("M244 168h-16 M236 168V138L218 122 M204 120l16-10 8 14z", 1.3))
    # trophy shelf and kit (sport)
    s.append(ink("M268 96H346", 2.2))
    for x, w in [(276, 18), (300, 14)]:
        s.append(wash(uid, f"M{x} 70h{w}v6a{w / 2} {w / 2} 0 0 1 -{w} 0z", SAGE, 0.5) + ink(f"M{x} 70h{w}v6a{w / 2} {w / 2} 0 0 1 -{w} 0z M{x + w / 2} 85v6 M{x + 2} 94h{w - 4}", 1.1))
    s.append(ink(circle_d(332, 84, 10), 1.2, "#FFFDF9"))
    s.append(wash(uid, "M276 262h56v26h-56z", SAGE, 0.3) + ink("M276 262h56v26h-56z M292 262v-6h24v6", 1.1))
    # studio corner: piano and easel (making)
    s.append(wash(uid, "M20 160H112V236H20Z", AMBER, 0.3) + ink("M20 160H112V236H20Z M20 186H112 M20 196H112", 1.2))
    s.append(ink(" ".join(f"M{x} 186v10" for x in range(30, 112, 10)), 0.9))
    s.append(ink("M302 236L318 154L334 236 M308 204H328", 1.2) + wash(uid, "M304 162h28v30h-28z", AMBER, 0.4) + ink("M304 162h28v30h-28z", 1.1))
    # rug
    s.append(wash(uid, "M120 300a70 16 0 1 0 140 0a70 16 0 1 0 -140 0z", CAT["rest"][0], 0.2))
    s.append(pin(212, 112, p["study"]) + pin(300, 62, p["sport"]) + pin(318, 150, p["make"]) + pin(198, 28, p["read"]) + pin(52, 126, p["goals"]))
    return frame(uid, "".join(s), label="Your Sanctuary drawn as your room")

def scrapbook(uid, sun_op="1", cloud_op="0", pins=None):
    p = pins or {a: "0" for a in AREAS}
    s = ['<rect x="10" y="8" width="338" height="314" rx="4" fill="#FFFDF9" stroke="rgba(26,24,22,0.25)"/>',
         ink("M179 12V318", 0.8, extra=' stroke-dasharray="3 6" opacity="0.4"')]
    # a watercolour sky each page (sleep)
    s.append(wash(uid, "M24 22H168V62H24Z", SKY, 0.9) + sun(uid, 146, 42, 8, sun_op) + clouds(uid, [(36, 52, 0.9), (92, 46, 0.8)], cloud_op))
    s.append(f'<text x="28" y="76" font-family="Geist Mono, monospace" font-size="9" fill="{INK}">slept 8 h 05</text>')
    # marks card (study)
    s.append('<g transform="rotate(-4 90 120)">' + wash(uid, "M30 86H150V160H30Z", TERRA, 0.22) + ink("M30 86H150V160H30Z", 1.1)
             + f'<text x="90" y="126" text-anchor="middle" font-family="Newsreader, serif" font-size="30" fill="{INK}">80%</text>'
             + f'<text x="90" y="146" text-anchor="middle" font-family="Geist Mono, monospace" font-size="9" fill="{INK}">kinematics · best yet</text></g>')
    s.append(wash(uid, "M118 80h34v12h-34z", AMBER, 0.45))
    # match ticket (sport)
    s.append('<g transform="rotate(5 262 62)">' + wash(uid, "M200 34h124v22a8 8 0 0 0 0 16v22h-124v-22a8 8 0 0 0 0-16z", SAGE, 0.3)
             + ink("M200 34h124v22a8 8 0 0 0 0 16v22h-124v-22a8 8 0 0 0 0-16z M228 34v60", 1.1, extra=' stroke-dasharray="0"')
             + f'<text x="277" y="60" text-anchor="middle" font-family="Geist Mono, monospace" font-size="7.2" fill="{INK}">FOOTBALL · ADMIT ONE</text>'
             + f'<text x="277" y="76" text-anchor="middle" font-family="Geist Mono, monospace" font-size="7.2" fill="{INK}">Wed 2 Dec · 90 min</text></g>')
    # sheet music (making)
    s.append('<g transform="rotate(3 260 156)">' + wash(uid, "M194 112H330V198H194Z", AMBER, 0.22) + ink("M194 112H330V198H194Z", 1.1)
             + ink(" ".join(f"M204 {y}H320" for y in (132, 138, 144, 150, 156)), 0.7)
             + ink("M228 150v-18 M252 144v-18 M276 156v-20", 1.1) + "".join(ink(circle_d(x, y, 3), 1, INK) for x, y in [(225, 150), (249, 144), (273, 156)])
             + f'<text x="262" y="184" text-anchor="middle" font-family="Newsreader, serif" font-style="italic" font-size="12" fill="{INK}">Clair de Lune, bars 1–16</text></g>')
    s.append(wash(uid, "M244 104h32v12h-32z", CAT["rest"][0], 0.35))
    # pressed leaf and book spines (reading)
    s.append(wash(uid, "M95 284C58 254 58 214 95 198C132 214 132 254 95 284Z", OLIVE, 0.5) + ink("M95 284C58 254 58 214 95 198C132 214 132 254 95 284Z M95 284V204 M95 240l-14-10 M95 256l16-12", 1.1))
    for i, (h, c) in enumerate([(78, OLIVE), (70, TERRA), (84, STONE)]):
        x = 194 + i * 22
        s.append(wash(uid, f"M{x} {304 - h}h18v{h}h-18z", c, 0.4) + ink(f"M{x} {304 - h}h18v{h}h-18z", 1))
    # gold seal (goals)
    s.append(wash(uid, circle_d(304, 262, 22), AMBER, 0.55) + ink(circle_d(304, 262, 22), 1.2) + ink("M296 282l-6 20 10-6 4 10 4-22", 1.1)
             + ink("M304 250l3.5 7 7.5 1-5.5 5 1.5 7.5-7-4-7 4 1.5-7.5-5.5-5 7.5-1z", 1, "#FFFDF9"))
    s.append(pin(90, 82, p["study"]) + pin(262, 30, p["sport"]) + pin(262, 106, p["make"]) + pin(95, 194, p["read"]) + pin(304, 236, p["goals"]))
    return frame(uid, "".join(s), label="Your Sanctuary drawn as a scrapbook")

SCENES = {"campus": campus, "garden": garden, "room": room, "scrapbook": scrapbook}
LEGEND = {
    "campus": [("study", "Study and focus", "The Library and Clocktower"), ("sport", "Sport", "The Grounds, Track and Courts"),
               ("make", "Making", "The Workshop and Studio"), ("read", "Reading", "The Conservatory and trees"),
               ("rest", "Sleep", "Sunlight, clear skies, lanterns"), ("goals", "Big goals", "Courtyard monuments")],
    "garden": [("study", "Study and focus", "The sundial bed"), ("sport", "Sport", "The lawn and its paths"),
               ("make", "Making", "The potting shed"), ("read", "Reading", "The old oak and greenhouse"),
               ("rest", "Sleep", "Sunshine on the garden"), ("goals", "Big goals", "Carved garden stones")],
    "room": [("study", "Study and focus", "The desk and its lamp"), ("sport", "Sport", "The trophy shelf and kit"),
             ("make", "Making", "The studio corner: piano, easel"), ("read", "Reading", "The bookshelf and plant"),
             ("rest", "Sleep", "Light through the window"), ("goals", "Big goals", "Framed certificates")],
    "scrapbook": [("study", "Study and focus", "Marks cards"), ("sport", "Sport", "Match tickets"),
                  ("make", "Making", "Sheet music and sketches"), ("read", "Reading", "Pressed leaves and spines"),
                  ("rest", "Sleep", "A watercolour sky on each page"), ("goals", "Big goals", "Gold seals")],
}
