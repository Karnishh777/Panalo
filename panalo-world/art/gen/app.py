# Row A: the whole app, one board per screen.
from kit import *
from scenes import campus, AREAS

CHECK = "M5 12l4 4 10-10"
LOCK = "M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5z"
UNLOCK = "M7 11V8a5 5 0 0 1 9.5-2 M5 11h14v10H5z"

def pad(inner, gap=14, top=2):
    return f'<div data-stack style="padding: {top}px 20px 0; display: flex; flex-direction: column; gap: {gap}px;">{inner}</div>'

def h1(text, size=36):
    return f'<h1 style="margin: 0; {SERIF}; font-weight: 500; font-size: {size}px; line-height: 1.05; letter-spacing: -0.015em;">{text}</h1>'

def label(text, color=SUB):
    return f'<span style="{LABEL}; color: {color};">{text}</span>'

def sky_line(text, sun_color=AMBER):
    icon = svg_icon("M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2", 18, 1.6, sun_color)
    return f'<p style="margin: 0; display: flex; gap: 8px; align-items: center; font-size: 14px; color: {SUB};">{icon}<span>{text}</span></p>'

# ---------------------------------------------------------------- Setup
def setup():
    body = (f'<div style="padding: 18px 22px 0; display: flex; flex-direction: column; gap: 14px;">'
            f'<div style="display: flex; justify-content: space-between; align-items: baseline;"><span style="{SERIF}; font-style: italic; font-size: 24px;">Panalo.</span>{label("Step 2 of 6")}</div>'
            + bar(33, INK, 3) + h1("What leads your week?", 34)
            + f'<p style="margin: 0; color: {SUB};">Pick the one you would protect first. Panalo plans everything else around it, and you can change it whenever you like.</p>'
            '<div role="radiogroup" aria-label="What leads your week" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;">'
            '<sc-for list="{{ archetypes }}" as="a" hint-placeholder-count="4">'
            '<button type="button" role="radio" aria-checked="{{ a.checked }}" onClick="{{ a.pick }}" style="position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-height: 132px; padding: 14px; border: {{ a.border }}; border-radius: 16px; background: {{ a.fill }}; color: #1A1816; text-align: left; font-family: \'Geist\', sans-serif; transition: background 200ms, border-color 200ms;">'
            '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="{{ a.accent }}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="{{ a.icon }}"/></svg>'
            f'<span style="{SERIF}; font-size: 20px; font-weight: 500;">{{{{ a.name }}}}</span>'
            f'<span style="font-size: 12.5px; line-height: 1.35; color: {SUB};">{{{{ a.line }}}}</span>'
            '<span aria-hidden="true" style="position: absolute; top: 12px; right: 12px; width: 20px; height: 20px; border-radius: 50%; background: {{ a.accent }}; opacity: {{ a.on }}; display: grid; place-items: center; transition: opacity 200ms;">'
            f'{svg_icon(CHECK, 12, 2.4, "#FFFDF9")}</span></button></sc-for></div>'
            + label("Your sports · pick any, or none")
            + '<div style="display: flex; flex-wrap: wrap; gap: 6px;">'
            + "".join(
                f'<span style="display: inline-flex; align-items: center; gap: 4px; min-height: 32px; padding: 0 12px; border: 1px solid {INK if on else LINE}; border-radius: 999px; background: {INK if on else CARD}; color: {PAGE if on else INK}; font-size: 13px; font-weight: 500;">{name}</span>'
                for name, on in [("Football", True), ("Swimming", True), ("Cricket", False), ("Basketball", False), ("Badminton", False), ("Tennis", False), ("Athletics", False), ("Table tennis", False), ("+ Other", False), ("None, purely academic", False)])
            + "</div>"
            '<button type="button" style="margin-top: 4px; min-height: 50px; border: 0; border-radius: 999px; background: {{ cta }}; color: #FFFDF9; font: 600 16px \'Geist\', sans-serif; transition: background 250ms;">{{ ctaLabel }}</button>'
            "</div>")
    logic = f"""  constructor(props) {{
    super(props);
    this.state = {{ arch: 'balanced' }};
  }}
  renderVals() {{
    const A = [
      {{ id: 'academic', name: 'Academic', line: 'Exams and deep study lead. Sport and hobbies keep their share.', accent: '{TERRA}', tint: '#F6E3DB', icon: 'M3 6c3-2 6-2 9 0v13c-3-2-6-2-9 0z M12 6c3-2 6-2 9 0v13c-3-2-6-2-9 0z' }},
      {{ id: 'athlete', name: 'Athlete', line: 'Training and recovery lead. Study fits the windows around them.', accent: '{SAGE}', tint: '#DDEBE3', icon: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 9v4l3 2 M10 2h4' }},
      {{ id: 'maker', name: 'Maker', line: 'Studio time leads: music, code, art or writing.', accent: '{AMBER}', tint: '#F8E8CC', icon: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' }},
      {{ id: 'balanced', name: 'Balanced', line: 'A bit of everything, kept even across the week.', accent: '{INK}', tint: '#ECE6DC', icon: 'M12 3v18 M6 21h12 M4 7h16 M4 7l-2.5 6h5z M20 7l-2.5 6h5z' }}
    ];
    const on = A.find(a => a.id === this.state.arch) || A[3];
    return {{
      archetypes: A.map(a => {{
        const sel = a.id === on.id;
        return {{ ...a, checked: sel ? 'true' : 'false', on: sel ? '1' : '0',
          fill: sel ? a.tint : '{CARD}', border: sel ? '1.5px solid ' + a.accent : '1px solid {LINE}',
          pick: () => this.setState({{ arch: a.id }}) }};
      }}),
      cta: on.accent,
      ctaLabel: 'Continue as ' + on.name
    }};
  }}
"""
    return phone("Setup", body, logic=logic, show_nav=False)

# ---------------------------------------------------------------- Today
def today():
    rows = ('<ol style="list-style: none; margin: 0; padding: 0;">'
            '<sc-for list="{{ items }}" as="i" hint-placeholder-count="5">'
            f'<li style="display: flex; align-items: center; gap: 12px; min-height: 52px; border-top: 1px solid {LINE};">'
            f'<span style="width: 40px; {MONO}; font-size: 12px; color: {SUB};">{{{{ i.time }}}}</span>'
            '<button type="button" role="checkbox" aria-checked="{{ i.checked }}" aria-label="{{ i.aria }}" onClick="{{ i.toggle }}" style="width: 26px; height: 26px; flex: none; padding: 0; border: 1.5px solid {{ i.ring }}; border-radius: 50%; background: {{ i.fill }}; display: grid; place-items: center; transition: background 200ms, transform 250ms cubic-bezier(.3,1.7,.5,1); transform: scale({{ i.pop }});">'
            f'{svg_icon(CHECK, 14, 2.4, "#FFFDF9")}</button>'
            '<span style="flex: 1; min-width: 0; display: flex; flex-direction: column;">'
            '<span style="font-weight: 600; font-size: 15px; text-decoration: {{ i.strike }}; text-decoration-color: rgba(26,24,22,0.4);">{{ i.title }}</span>'
            f'<span style="font-size: 12px; color: {SUB};">{{{{ i.meta }}}}</span></span>'
            f'<span aria-hidden="true" style="display: inline-block; padding: 1px 7px; border: 2px double {TERRA}; border-radius: 5px; color: {TERRA}; {MONO}; font-size: 11px; font-weight: 600; letter-spacing: 0.12em; opacity: {{{{ i.stamp }}}}; transform: rotate(-9deg) scale({{{{ i.stampScale }}}}); transition: opacity 180ms, transform 320ms cubic-bezier(.3,1.8,.5,1);">DONE</span>'
            "</li></sc-for></ol>")
    body = header() + pad(
        f'<div>{label("Wed 2 December")}{h1("Good evening, Alex.", 38)}</div>'
        + sky_line('You slept 8 h 05, so it is clear skies over your <a href="Sanctuary.dc.html">Sanctuary</a>.')
        + f'<section aria-labelledby="t-next" style="{CARDCSS}; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px;">'
        + label("Up next · 19:30 · JEE Maths", TERRA)
        + f'<h2 id="t-next" style="margin: 0; {SERIF}; font-weight: 500; font-size: 26px; line-height: 1.1;">Limits and continuity</h2>'
        + f'<p style="margin: 0; font-size: 14px; color: {SUB};">Learn it, then a ten-minute check. About 45 minutes.</p>'
        + f'<span style="display: flex; gap: 10px; align-items: center; margin-top: 6px;"><a href="Practice.dc.html" style="display: grid; place-items: center; min-height: 44px; padding: 0 22px; border-radius: 999px; background: {INK}; color: {PAGE}; font-weight: 600; text-decoration: none;">Start</a>'
        + f'<a href="Plan.dc.html" style="font-size: 14px; font-weight: 500;">Move it</a></span></section>'
        + f'<div style="display: flex; justify-content: space-between; align-items: baseline;">{label("The rest of today")}<span style="font-size: 12px; color: {SUB};">tap to tick off</span></div>'
        + rows, 12)
    logic = """  constructor(props) {
    super(props);
    this.state = { done: { kin: true, foot: true } };
  }
  renderVals() {
    const L = [
      { id: 'kin', time: '16:25', title: 'Kinematics quick check', meta: 'JEE Physics · 4 of 5 right', c: '%(T)s' },
      { id: 'foot', time: '17:00', title: 'Football training', meta: '90 min · from your plan', c: '%(S)s' },
      { id: 'piano', time: '18:45', title: 'Piano', meta: 'Scales, then one piece · 20 min', c: '%(A)s' },
      { id: 'lim', time: '19:30', title: 'Limits and continuity', meta: 'JEE Maths · 45 min', c: '%(T)s' },
      { id: 'sleep', time: '22:30', title: 'Lights out', meta: '8 h 30 before school', c: '#5B7C99' }
    ];
    const done = this.state.done;
    return {
      items: L.map(x => {
        const on = !!done[x.id];
        return {
          time: x.time, title: x.title, meta: x.meta,
          checked: on ? 'true' : 'false', aria: (on ? 'Done: ' : 'Mark done: ') + x.title,
          ring: on ? x.c : 'rgba(26,24,22,0.35)', fill: on ? x.c : 'transparent', pop: on ? '1.08' : '1',
          strike: on ? 'line-through' : 'none', stamp: on ? '0.9' : '0', stampScale: on ? '1' : '1.8',
          toggle: () => this.setState({ done: { ...done, [x.id]: !on } })
        };
      })
    };
  }
""" % {"T": TERRA, "S": SAGE, "A": AMBER}
    return phone("Today", body, "today", logic)

# ---------------------------------------------------------------- Plan
def plan():
    week = "".join(
        f'<span style="display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 11px; color: {SUB};">{d}'
        f'<span style="width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; {MONO}; font-size: 13px; font-weight: 600; background: {INK if on else "transparent"}; color: {PAGE if on else INK};">{n}</span></span>'
        for d, n, on in [("Mon", 30, False), ("Tue", 1, False), ("Wed", 2, True), ("Thu", 3, False), ("Fri", 4, False), ("Sat", 5, False), ("Sun", 6, False)])
    blocks = ('<div style="display: flex; flex-direction: column; gap: 6px;">'
              '<sc-for list="{{ blocks }}" as="b" hint-placeholder-count="6">'
              '<div style="display: flex; gap: 10px; align-items: stretch;">'
              f'<span style="width: 38px; padding-top: 10px; {MONO}; font-size: 11px; color: {SUB};">{{{{ b.time }}}}</span>'
              '<div style="position: relative; flex: 1; min-height: {{ b.h }}; display: flex; align-items: center; gap: 8px; padding: 6px 8px 6px 6px; border: 1px {{ b.style }} {{ b.line }}; border-left: 3px solid {{ b.c }}; border-radius: 12px; background: {{ b.tint }};">'
              f'<span aria-hidden="true" style="color: rgba(26,24,22,0.35); font-size: 14px; letter-spacing: -2px; cursor: grab;">⋮⋮</span>'
              '<span style="flex: 1; display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 14px;">{{ b.title }}</span>'
              f'<span style="font-size: 11.5px; color: {SUB};">{{{{ b.meta }}}}</span></span>'
              '<button type="button" aria-label="{{ b.lockLabel }}" aria-pressed="{{ b.locked }}" onClick="{{ b.toggle }}" style="width: 34px; height: 34px; border: 0; border-radius: 50%; background: {{ b.lockBg }}; color: #1A1816; display: grid; place-items: center;">'
              '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="{{ b.lockIcon }}"/></svg></button>'
              '<sc-if value="{{ b.grip }}" hint-placeholder-val="{{ false }}"><span aria-hidden="true" style="position: absolute; left: 50%; bottom: -4px; width: 28px; height: 6px; margin-left: -14px; border-radius: 99px; background: #1A1816;"></span></sc-if>'
              "</div></div></sc-for></div>")
    body = header() + pad(
        f'<div style="display: flex; justify-content: space-between; align-items: center;">{h1("Plan", 34)}'
        f'<span role="group" aria-label="View" style="display: inline-flex; padding: 3px; border: 1px solid {LINE}; border-radius: 999px; background: {CARD};">'
        f'<span style="padding: 5px 14px; border-radius: 999px; background: {INK}; color: {PAGE}; font-size: 13px; font-weight: 600;">Day</span><span style="padding: 5px 14px; font-size: 13px;">Week</span></span></div>'
        + f'<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));">{week}</div>'
        + f'<section aria-labelledby="p-energy" style="{CARDCSS}; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px;">'
        + f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;"><span id="p-energy" style="font-weight: 600; font-size: 14px;">How is your energy?</span>'
        + '<span role="radiogroup" aria-label="Energy" style="display: inline-flex; gap: 4px;"><sc-for list="{{ energy }}" as="e" hint-placeholder-count="3">'
        + '<button type="button" role="radio" aria-checked="{{ e.checked }}" onClick="{{ e.pick }}" style="min-height: 32px; padding: 0 11px; border: 1px solid {{ e.line }}; border-radius: 999px; background: {{ e.fill }}; color: {{ e.ink }}; font: 500 12.5px \'Geist\', sans-serif;">{{ e.label }}</button></sc-for></span></div>'
        + f'<sc-if value="{{{{ replanned }}}}" hint-placeholder-val="{{{{ false }}}}"><p style="margin: 0; {SERIF}; font-style: italic; font-size: 15px; line-height: 1.35;">Replanned for a low day: Limits moves to Thursday at 17:00, tonight is a light review. Football and sleep stay protected.</p></sc-if>'
        + "</section>"
        + f'<div style="display: flex; justify-content: space-between;">{label("Wednesday")}<span style="font-size: 12px; color: {SUB};">drag to move · lock to protect</span></div>'
        + blocks, 12)
    logic = """  constructor(props) {
    super(props);
    this.state = { energy: 'steady', locked: { foot: true, sleep: true } };
  }
  renderVals() {
    const C = { study: ['%(T)s', '#F6E3DB'], sport: ['%(S)s', '#DDEBE3'], make: ['%(A)s', '#F8E8CC'], rest: ['#5B7C99', '#E1E8EE'], free: ['rgba(26,24,22,0.25)', 'transparent'] };
    const low = this.state.energy === 'low';
    const L = [
      { id: 'kin', time: '16:25', title: 'Kinematics', meta: 'Quick check · 15 min', k: 'study', h: 46 },
      { id: 'foot', time: '17:00', title: 'Football training', meta: '90 min · counts as movement', k: 'sport', h: 60 },
      { id: 'piano', time: '18:45', title: 'Piano', meta: 'Scales, then one piece · 20 min', k: 'make', h: 46, grip: true },
      low ? { id: 'lim', time: '19:30', title: 'Light review', meta: '12 flashcards · 15 min · Limits moved to Thu', k: 'study', h: 46 }
          : { id: 'lim', time: '19:30', title: 'Limits and continuity', meta: 'JEE Maths · learn, then check · 45 min', k: 'study', h: 54 },
      { id: 'free', time: '20:30', title: 'Yours', meta: 'Kept free on purpose', k: 'free', h: 42 },
      { id: 'sleep', time: '22:30', title: 'Sleep', meta: 'Until 07:00 · 8 h 30', k: 'rest', h: 42 }
    ];
    const locked = this.state.locked;
    return {
      replanned: low,
      energy: ['low', 'steady', 'high'].map(id => {
        const on = this.state.energy === id;
        return { label: id[0].toUpperCase() + id.slice(1), checked: on ? 'true' : 'false', fill: on ? '#1A1816' : '#FFFDF9', ink: on ? '#FAF7F2' : '#1A1816', line: on ? '#1A1816' : 'rgba(26,24,22,0.12)', pick: () => this.setState({ energy: id }) };
      }),
      blocks: L.map(b => {
        const lk = !!locked[b.id];
        return { ...b, h: b.h + 'px', c: C[b.k][0], tint: C[b.k][1], style: b.k === 'free' ? 'dashed' : 'solid', line: lk ? 'rgba(26,24,22,0.45)' : 'rgba(26,24,22,0.12)',
          locked: lk ? 'true' : 'false', lockLabel: (lk ? 'Unprotect ' : 'Protect ') + b.title, lockIcon: lk ? '%(LOCK)s' : '%(UNLOCK)s', lockBg: lk ? 'rgba(26,24,22,0.08)' : 'transparent',
          grip: !!b.grip, toggle: () => this.setState({ locked: { ...locked, [b.id]: !lk } }) };
      })
    };
  }
""" % {"T": TERRA, "S": SAGE, "A": AMBER, "LOCK": LOCK, "UNLOCK": UNLOCK}
    return phone("Plan", body, "plan", logic)

# ---------------------------------------------------------------- Hub
def hub():
    def chapter(name, pct, word):
        return (f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) 90px 40px; align-items: center; gap: 10px; padding: 7px 0; border-top: 1px solid {LINE};">'
                f'<span style="display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 14px;">{name}</span><span style="font-size: 11.5px; color: {SUB};">{word}</span></span>'
                f'{bar(pct, TERRA)}<span style="{MONO}; font-size: 12px; text-align: right;">{pct}%</span></div>')
    def more(name, note):
        return (f'<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-top: 1px solid {LINE}; font-size: 14px;">'
                f'<span style="font-weight: 600;">{name}</span><span style="color: {SUB}; font-size: 12.5px;">{note} ›</span></div>')
    def track(icon, color, tint, name, line, pct):
        return (f'<div style="display: flex; gap: 12px; align-items: center; padding: 9px 0; border-top: 1px solid {LINE};">'
                f'<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: {tint}; display: grid; place-items: center;">{svg_icon(icon, 18, 1.7, color)}</span>'
                f'<span style="flex: 1; display: flex; flex-direction: column; gap: 4px;"><span style="display: flex; justify-content: space-between;"><span style="font-weight: 600; font-size: 14px;">{name}</span><span style="{MONO}; font-size: 12px;">{pct}%</span></span>'
                f'<span style="font-size: 12px; color: {SUB};">{line}</span>{bar(pct, color, 5)}</span></div>')
    body = header() + pad(
        f'<div>{h1("Hub", 34)}<p style="margin: 4px 0 0; color: {SUB};">Everything you are growing, in one place.</p></div>'
        + f'<section style="{CARDCSS}; padding: 12px 16px 6px;">{label("Academics · JEE Physics, 14 of 31 sure", TERRA)}'
        + chapter("Kinematics", 80, "sure") + chapter("Laws of motion", 52, "getting there") + chapter("Work, energy and power", 20, "new")
        + more("JEE Maths", "9 of 28 sure") + more("SAT Math", "61% ready") + "</section>"
        + f'<section style="{CARDCSS}; padding: 12px 16px 6px;"><div style="display: flex; justify-content: space-between;">{label("Life tracks", SAGE)}<a href="Hub.dc.html" style="font-size: 12.5px; font-weight: 500;">+ Add a track</a></div>'
        + track("M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 9v4l3 2 M10 2h4", SAGE, "#DDEBE3", "Football · 5 km run", "Best 22:41 · next milestone: under 22:00", 70)
        + track("M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", AMBER, "#F8E8CC", "Piano · Grade 5", "Exam in March · 3 of 5 pieces ready", 60)
        + track("M8 9l-4 3 4 3 M16 9l4 3-4 3 M13 6l-2 12", AMBER, "#F8E8CC", "Coding · weather app", "4 of 7 milestones · next: the forecast screen", 57)
        + "</section>"
        + f'<a href="Me.dc.html" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-radius: 16px; background: #F6E3DB; text-decoration: none;">'
        + f'<span style="display: flex; flex-direction: column;"><span style="font-weight: 600;">3 new lines for My Record</span><span style="font-size: 12.5px; color: {SUB};">Written from your tracks this month</span></span><span aria-hidden="true">→</span></a>', 12)
    return phone("Hub", body, "hub")

# ---------------------------------------------------------------- Practice
def practice():
    body = header() + pad(
        f'<nav aria-label="Breadcrumb" style="font-size: 12.5px; color: {SUB};"><a href="Hub.dc.html" style="color: {SUB};">Hub</a> › JEE Physics › Kinematics</nav>'
        + f'<div style="display: flex; justify-content: space-between; align-items: center;">{h1("Quick check", 30)}'
        + '<span role="img" aria-label="{{ score }}" style="display: flex; gap: 5px;"><sc-for list="{{ dots }}" as="d" hint-placeholder-count="5"><i style="width: 10px; height: 10px; border-radius: 50%; background: {{ d.fill }}; border: 1px solid {{ d.line }};"></i></sc-for></span></div>'
        + f'<section aria-labelledby="q" style="{CARDCSS}; padding: 18px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 1px 0 {LINE}, 0 12px 30px -18px rgba(26,24,22,0.25);">'
        + label("Question 3 of 5")
        + f'<p id="q" style="margin: 0; {SERIF}; font-size: 20px; line-height: 1.35;">A ball is thrown straight up at 12 m/s. Taking g = 9.8 m/s², how long does it take to reach the top?</p>'
        + '<div role="group" aria-labelledby="q" style="display: flex; flex-direction: column; gap: 8px;"><sc-for list="{{ options }}" as="o" hint-placeholder-count="4">'
        + '<button type="button" onClick="{{ o.pick }}" aria-pressed="{{ o.pressed }}" style="display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 8px 14px; border: 1px solid {{ o.line }}; border-radius: 14px; background: {{ o.fill }}; opacity: {{ o.opacity }}; color: #1A1816; font: 500 15px \'Geist\', sans-serif; text-align: left; transition: background 200ms, opacity 200ms;">'
        + f'<span style="width: 26px; height: 26px; flex: none; border: 1px solid rgba(26,24,22,0.3); border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 600;">{{{{ o.letter }}}}</span>'
        + f'<span style="flex: 1; {MONO};">{{{{ o.text }}}}</span><span style="font-size: 12px; font-weight: 600; color: {{{{ o.markInk }}}};">{{{{ o.mark }}}}</span></button></sc-for></div>'
        + f'<sc-if value="{{{{ answered }}}}" hint-placeholder-val="{{{{ false }}}}"><div style="display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid {LINE};">'
        + '<span style="font-weight: 600; color: {{ verdictInk }};">{{ verdict }}</span>'
        + f'<span style="font-size: 14px; color: #3D3832;">At the top the ball stops, so v = 0. From v = u − gt: t = u ÷ g = 12 ÷ 9.8 ≈ 1.22 s.</span>'
        + f'<span style="display: flex; gap: 8px;"><button type="button" style="flex: 1; min-height: 46px; border: 0; border-radius: 999px; background: {INK}; color: {PAGE}; font: 600 15px \'Geist\', sans-serif;">Next question</button>'
        + f'<button type="button" onClick="{{{{ reset }}}}" style="min-height: 46px; padding: 0 16px; border: 1px solid {LINE}; border-radius: 999px; background: {CARD}; color: {INK}; font: 500 14px \'Geist\', sans-serif;">Try again</button></span></div></sc-if>'
        + f'<sc-if value="{{{{ waiting }}}}" hint-placeholder-val="{{{{ true }}}}"><span style="{SERIF}; font-style: italic; font-size: 15px; color: {SUB};">Pick an answer. The working shows after you try.</span></sc-if></section>', 12)
    logic = """  constructor(props) {
    super(props);
    this.state = { picked: null };
  }
  renderVals() {
    const RIGHT = 'B';
    const p = this.state.picked;
    const answered = p !== null, got = p === RIGHT;
    const options = [['A', '0.61 s'], ['B', '1.22 s'], ['C', '1.63 s'], ['D', '2.45 s']].map(([letter, text]) => {
      const r = answered && letter === RIGHT, w = answered && letter === p && !r;
      return { letter, text, pressed: letter === p ? 'true' : 'false',
        fill: r ? '#DDEBE3' : w ? '#F6E3DB' : '#FFFDF9', line: r ? '%(S)s' : w ? '%(T)s' : 'rgba(26,24,22,0.14)',
        opacity: answered && !r && !w ? '0.5' : '1', mark: r ? 'Right' : w ? 'Yours' : '', markInk: r ? '%(S)s' : '%(T)s',
        pick: () => { if (this.state.picked === null) this.setState({ picked: letter }); } };
    });
    const third = !answered ? ['#1A1816', '#1A1816'] : got ? ['%(S)s', '%(S)s'] : ['%(T)s', '%(T)s'];
    return {
      options, answered, waiting: !answered,
      verdict: got ? 'Right. That is a new personal best for this chapter.' : 'Not quite. Here is the working.',
      verdictInk: got ? '%(S)s' : '%(T)s',
      reset: () => this.setState({ picked: null }),
      score: answered ? (got ? '3 of 3 right so far' : '2 of 3 right so far') : '2 of 2 right so far',
      dots: [{ fill: '%(S)s', line: '%(S)s' }, { fill: '%(S)s', line: '%(S)s' }, { fill: third[0], line: third[1] }, { fill: 'transparent', line: 'rgba(26,24,22,0.3)' }, { fill: 'transparent', line: 'rgba(26,24,22,0.3)' }]
    };
  }
""" % {"T": TERRA, "S": SAGE}
    return phone("Practice", body, "hub", logic)

# ---------------------------------------------------------------- Arena
def arena():
    def rec(name, value, note, color=INK, new=False):
        return (f'<div style="display: flex; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid {LINE};">'
                f'<span style="flex: 1; display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 14px;">{name}</span><span style="font-size: 12px; color: {SUB};">{note}</span></span>'
                + (stamp("NEW", TERRA, -6, 10) if new else "")
                + f'<span style="{SERIF}; font-size: 22px; color: {color};">{value}</span></div>')
    body = header() + pad(
        f'<div>{h1("Arena", 34)}<p style="margin: 4px 0 0; color: {SUB};">You against your past self. Nobody else, ever.</p></div>'
        + f'<section aria-labelledby="boss" style="background: {INK}; color: {PAGE}; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 10px;">'
        + f'<span style="{LABEL}; color: rgba(250,247,242,0.6);">The rematch · mock paper</span>'
        + f'<h2 id="boss" style="margin: 0; {SERIF}; font-weight: 500; font-size: 26px;">JEE Physics, Paper 1</h2>'
        + '<div style="display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; gap: 10px;">'
        + f'<span style="display: flex; flex-direction: column;"><span style="font-size: 12px; color: rgba(250,247,242,0.6);">September you</span><span style="{SERIF}; font-size: 42px; line-height: 1;">58%</span></span>'
        + f'<span style="{SERIF}; font-style: italic; font-size: 18px; color: rgba(250,247,242,0.6); padding-bottom: 6px;">vs</span>'
        + f'<span style="display: flex; flex-direction: column; text-align: right;"><span style="font-size: 12px; color: rgba(250,247,242,0.6);">You now, estimated</span><span style="{SERIF}; font-size: 42px; line-height: 1; color: #F2A58E;">71%</span></span></div>'
        + '<p style="margin: 0; font-size: 13.5px; color: rgba(250,247,242,0.75);">{{ bossLine }}</p>'
        + f'<button type="button" onClick="{{{{ start }}}}" style="min-height: 48px; border: 0; border-radius: 999px; background: {TERRA}; color: #FFFDF9; font: 600 15px \'Geist\', sans-serif;">{{{{ bossCta }}}}</button></section>'
        + f'<section style="{CARDCSS}; padding: 14px 16px; display: flex; align-items: center; gap: 12px;"><span style="flex: 1; display: flex; flex-direction: column; gap: 2px;">{label("Gauntlet")}'
        + f'<span style="{SERIF}; font-size: 19px; line-height: 1.2;">Mechanics: 30 questions across 6 chapters, no hints</span><span style="font-size: 12.5px; color: {SUB};">Your best: 21 of 30, three weeks ago</span></span>'
        + f'<button type="button" style="min-height: 40px; padding: 0 14px; border: 1px solid {INK}; border-radius: 999px; background: transparent; color: {INK}; font: 600 13px \'Geist\', sans-serif;">Try it</button></section>'
        + f'<section style="{CARDCSS}; padding: 12px 16px 4px;">{label("Your records")}'
        + rec("Longest focus", "52 min", "Monday · limits", INK, True) 
        + rec("Best Physics check", "80%", "Kinematics · today", TERRA) + rec("5 km run", "22:41", "Football track · from your tracks", SAGE) + "</section>", 12)
    logic = """  constructor(props) {
    super(props);
    this.state = { started: false };
  }
  renderVals() {
    const s = this.state.started;
    return {
      bossLine: s ? 'Round 1 of 3 has begun. September you is waiting at 58%. Take your time.' : '3 hours, timed, no hints. Beat the score you set in September.',
      bossCta: s ? 'Open the paper' : 'Start the rematch',
      start: () => this.setState({ started: true })
    };
  }
"""
    return phone("Arena", body, "arena", logic)

# ---------------------------------------------------------------- Sanctuary
PLACES = [
    ("study", "Library", "The Library and Clocktower", "Level 4", "Built from 61 hours of study. Kinematics lit the clock face on 28 November.", 70, "2 h to level 5", TERRA),
    ("sport", "Grounds", "The Grounds and Track", "Level 3", "Built from training and matches. Tonight's 90 minutes laid a new lane.", 45, "4 sessions to level 4", SAGE),
    ("make", "Workshop", "The Workshop and Studio", "Level 3", "Built from piano and your weather app. Five days of scales put up a skylight.", 60, "75 min to level 4", AMBER),
    ("read", "Conservatory", "The Conservatory", "Level 2", "Built from reading. Two books this month planted a new tree.", 30, "1 book to level 3", "#6E8A4F"),
    ("goals", "Monuments", "Courtyard monuments", "1 standing", "Raised when you finish something big. The first: Kinematics, mastered.", 100, "next: Grade 5 piano", "#8C8478"),
]

def sanctuary():
    pins = {a: "{{ pin_%s }}" % a for a in AREAS}
    scene = campus("s", "{{ sunOp }}", "{{ cloudOp }}", pins).replace('width="358" height="330"', 'width="350" height="322"')
    body = header() + pad(
        f'<div style="display: flex; justify-content: space-between; align-items: baseline;">{h1("Your Sanctuary", 32)}<span style="{MONO}; font-size: 11px; color: {SUB};">since Sept 2025</span></div>'
        + f'<p style="margin: -6px 0 0; {SERIF}; font-style: italic; font-size: 15.5px; color: {SUB};">Built from everything you do. Nothing here is ever taken away.</p>'
        + f'<div style="border: 1px solid {LINE}; border-radius: 18px; overflow: hidden; background: {CARD};">{scene}</div>'
        + f'<div role="radiogroup" aria-label="Sleep this week" style="display: flex; gap: 6px; align-items: center;"><span style="font-size: 12.5px; color: {SUB}; margin-right: 2px;">This week:</span>'
        + '<sc-for list="{{ weather }}" as="w" hint-placeholder-count="2"><button type="button" role="radio" aria-checked="{{ w.checked }}" onClick="{{ w.pick }}" style="min-height: 32px; padding: 0 12px; border: 1px solid {{ w.line }}; border-radius: 999px; background: {{ w.fill }}; color: {{ w.ink }}; font: 500 12.5px \'Geist\', sans-serif;">{{ w.label }}</button></sc-for></div>'
        + f'<section aria-live="polite" style="{CARDCSS}; padding: 12px 16px; display: flex; flex-direction: column; gap: 5px;">'
        + f'<span style="display: flex; justify-content: space-between; align-items: baseline;"><span style="{SERIF}; font-size: 20px;">{{{{ name }}}}</span><span style="{MONO}; font-size: 12px; color: {{{{ color }}}};">{{{{ level }}}}</span></span>'
        + f'<span style="font-size: 13px; color: #3D3832;">{{{{ built }}}}</span>'
        + f'<span style="display: flex; align-items: center; gap: 10px;"><span style="flex: 1; height: 5px; border-radius: 99px; background: rgba(26,24,22,0.08); overflow: hidden;"><i style="display: block; height: 100%; width: {{{{ pct }}}}; background: {{{{ color }}}};"></i></span><span style="{MONO}; font-size: 11.5px;">{{{{ next }}}}</span></span></section>'
        + '<div role="group" aria-label="Places" style="display: flex; flex-wrap: wrap; gap: 6px;"><sc-for list="{{ places }}" as="p" hint-placeholder-count="5">'
        + '<button type="button" aria-pressed="{{ p.pressed }}" onClick="{{ p.pick }}" style="flex: none; min-height: 34px; padding: 0 11px; border: 1px solid {{ p.line }}; border-radius: 999px; background: {{ p.fill }}; color: {{ p.ink }}; font: 500 12.5px \'Geist\', sans-serif;">{{ p.short }}</button></sc-for></div>', 10)
    data = ",\n      ".join(
        f"{{ id: '{a}', short: '{s}', name: '{n}', level: '{l}', built: \"{b}\", pct: '{p}%', next: '{x}', color: '{c}' }}"
        for a, s, n, l, b, p, x, c in PLACES)
    logic = f"""  constructor(props) {{
    super(props);
    this.state = {{ at: 'study', slept: true }};
  }}
  renderVals() {{
    const P = [
      {data}
    ];
    const at = P.find(p => p.id === this.state.at) || P[0];
    const slept = this.state.slept;
    const pins = {{}};
    P.forEach(p => {{ pins['pin_' + p.id] = p.id === at.id ? '1' : '0'; }});
    return {{
      ...at, ...pins,
      sunOp: slept ? '1' : '0.12', cloudOp: slept ? '0' : '1',
      weather: [['slept', 'Slept well', true], ['missed', 'Missed a few nights', false]].map(([id, label, v]) => {{
        const on = slept === v;
        return {{ label, checked: on ? 'true' : 'false', fill: on ? '{INK}' : '{CARD}', ink: on ? '{PAGE}' : '{INK}', line: on ? '{INK}' : '{LINE}', pick: () => this.setState({{ slept: v }}) }};
      }}),
      built: !slept && at.id === 'study' ? 'Calm overcast this week. It clears the night you are back to your usual sleep. ' + at.built : at.built,
      places: P.map(p => {{
        const on = p.id === at.id;
        return {{ short: p.short, pressed: on ? 'true' : 'false', fill: on ? '{INK}' : '{CARD}', ink: on ? '{PAGE}' : '{INK}', line: on ? '{INK}' : '{LINE}', pick: () => this.setState({{ at: p.id }}) }};
      }})
    }};
  }}
"""
    return phone("Sanctuary", body, "sanctuary", logic)

# ---------------------------------------------------------------- Me
def me():
    def row(a, b, c=""):
        return (f'<div style="display: flex; justify-content: space-between; gap: 10px; padding: 8px 0; border-top: 1px solid {LINE};">'
                f'<span style="display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 14px;">{a}</span><span style="font-size: 12px; color: {SUB};">{b}</span></span>'
                f'<span style="{MONO}; font-size: 12px; white-space: nowrap;">{c}</span></div>')
    def link(t, bg=CARD, note=""):
        return (f'<a href="Me.dc.html" style="display: flex; justify-content: space-between; align-items: center; min-height: 46px; padding: 0 16px; border-top: 1px solid {LINE}; background: {bg}; font-size: 14px; font-weight: 500; text-decoration: none;">'
                f'<span>{t}</span><span style="color: {SUB}; font-size: 12.5px;">{note} ›</span></a>')
    body = header() + pad(
        f'<div style="display: flex; align-items: center; gap: 14px;"><span aria-hidden="true" style="width: 56px; height: 56px; border-radius: 50%; border: 1px solid {LINE}; background: #ECE6DC; display: grid; place-items: center; {SERIF}; font-size: 24px;">A</span>'
        + f'<span style="flex: 1; display: flex; flex-direction: column;">{h1("Alex", 28)}<span style="font-size: 13px; color: {SUB};">JEE 2028 · SAT · Football, Swimming, Piano</span><span style="font-size: 13px;">Focus: <b>Balanced</b> · <a href="Setup.dc.html">change</a></span></span></div>'
        + f'<section style="{CARDCSS}; padding: 12px 16px 4px;"><div style="display: flex; justify-content: space-between;">{label("My Record · writes itself", TERRA)}<span style="font-size: 12px; color: {SUB};">for applications</span></div>'
        + row("School football team", "4.5 h a week, since June 2025", "sport") + row("Piano, Grade 5", "In progress, exam in March", "music")
        + row("Built a weather app", "4 of 7 milestones", "coding") + row("JEE Physics", "14 chapters at sure", "study") + "</section>"
        + f'<section style="{CARDCSS}; padding: 12px 16px 4px;">{label("Caught for you today")}'
        + row("Sleep, 22:50 to 06:55", "From your bedtime · one tap to confirm", "8 h 05") + row("Kinematics check", "From Practice · 4 of 5 right", "12 min")
        + "</section>"
        + f'<div style="border: 1px solid {LINE}; border-radius: 16px; overflow: hidden; margin-bottom: 4px;">'
        + link("Privacy and data").replace(f"border-top: 1px solid {LINE}; ", "", 1) + link("Parent view", CARD, "coming later") + link("Need help now", "#E1E8EE") + "</div>", 12)
    return phone("Me", body, None)

# ---------------------------------------------------------------- Desktop
def desk():
    side = "".join(
        f'<a href="{href}" style="display: flex; align-items: center; gap: 12px; min-height: 42px; padding: 0 12px; border-radius: 12px; background: {"#ECE6DC" if key == "today" else "transparent"}; color: {INK}; font-size: 15px; font-weight: {600 if key == "today" else 500}; text-decoration: none;">{svg_icon(ICON[key], 19, 1.6)}{label_}</a>'
        for key, label_, href in TABS)
    rows = "".join(
        f'<div style="display: grid; grid-template-columns: 56px 26px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid {LINE};">'
        f'<span style="{MONO}; font-size: 13px; color: {SUB};">{t}</span>'
        f'<span style="width: 24px; height: 24px; border-radius: 50%; border: 1.5px solid {c if d else "rgba(26,24,22,0.35)"}; background: {c if d else "transparent"}; display: grid; place-items: center;">{svg_icon(CHECK, 13, 2.4, "#FFFDF9") if d else ""}</span>'
        f'<span style="display: flex; flex-direction: column;"><span style="font-weight: 600; {"text-decoration: line-through; text-decoration-color: rgba(26,24,22,0.4);" if d else ""}">{ti}</span><span style="font-size: 13px; color: {SUB};">{m}</span></span>'
        f'{stamp("DONE", TERRA, -9, 11) if d else ""}</div>'
        for t, ti, m, c, d in [("16:25", "Kinematics quick check", "JEE Physics · 4 of 5 right", TERRA, True), ("17:00", "Football training", "90 min · from your plan", SAGE, True),
                               ("18:45", "Piano", "Scales, then one piece · 20 min", AMBER, False), ("19:30", "Limits and continuity", "JEE Maths · 45 min", TERRA, False), ("22:30", "Lights out", "8 h 30 before school", "#5B7C99", False)])
    from room import stage as room_stage, logic as room_logic
    scene = room_stage(342, 312)
    body = (f'<div style="min-height: 100vh; display: grid; grid-template-columns: 236px minmax(0, 1fr) 400px; {PAGEBG};">'
            f'<nav aria-label="Main" style="display: flex; flex-direction: column; gap: 4px; padding: 26px 16px; border-right: 1px solid {LINE};">'
            f'<span style="{SERIF}; font-style: italic; font-size: 28px; padding: 0 12px 18px;">Panalo.</span>{side}'
            f'<a href="Me.dc.html" style="margin-top: auto; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid {LINE}; border-radius: 14px; background: {CARD}; text-decoration: none;"><span style="width: 32px; height: 32px; border-radius: 50%; background: #ECE6DC; display: grid; place-items: center; {SERIF};">A</span><span style="display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 14px;">Alex</span><span style="font-size: 12px; color: {SUB};">Focus: Balanced</span></span></a></nav>'
            f'<main style="padding: 40px 48px; display: flex; flex-direction: column; gap: 22px; min-width: 0;">'
            f'<div>{label("Wednesday 2 December")}{h1("Good evening, Alex.", 56)}<div style="margin-top: 10px;">{sky_line("You slept 8 h 05, so it is clear skies over your Sanctuary.")}</div></div>'
            f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 20px; align-items: start;">'
            f'<section style="{CARDCSS}; padding: 22px 24px; display: flex; flex-direction: column; gap: 8px;">{label("Up next · 19:30 · JEE Maths", TERRA)}'
            f'<h2 style="margin: 0; {SERIF}; font-weight: 500; font-size: 32px; line-height: 1.1;">Limits and continuity</h2><p style="margin: 0; color: {SUB};">Learn it, then a ten-minute check. About 45 minutes.</p>'
            f'<span style="display: flex; gap: 12px; align-items: center; margin-top: 8px;"><a href="Practice.dc.html" style="display: grid; place-items: center; min-height: 46px; padding: 0 26px; border-radius: 999px; background: {INK}; color: {PAGE}; font-weight: 600; text-decoration: none;">Start</a><a href="Plan.dc.html" style="font-weight: 500;">Move it</a></span>'
            f'<div style="margin-top: 14px; padding-top: 14px; border-top: 1px solid {LINE}; display: flex; flex-direction: column; gap: 4px;">{label("Energy today")}<span style="font-size: 14px;">Steady. Tell Panalo if that changes and it will replan around it.</span></div></section>'
            f'<section style="{CARDCSS}; padding: 18px 24px 8px;"><div style="display: flex; justify-content: space-between;">{label("The rest of today")}<span style="font-size: 12px; color: {SUB};">2 of 5 done</span></div>{rows}</section></div>'
            + f'<section style="{CARDCSS}; padding: 18px 24px; display: grid; grid-template-columns: 1.4fr repeat(3, 1fr); gap: 24px; align-items: center;">'
            f'<div style="display: flex; flex-direction: column; gap: 8px;">{label("Your week so far")}<span style="display: flex; height: 10px; border-radius: 99px; overflow: hidden; gap: 2px;">'
            + ''.join(f'<i style="display: block; width: {p}%; background: {c};"></i>' for c, p in [(TERRA, 42), (SAGE, 18), (AMBER, 14), ('#6E8A4F', 12), ('#5B7C99', 14)])
            + f'</span><span style="font-size: 12px; color: {SUB};">Study 42% · Sport 18% · Making 14% · Reading 12% · Rest 14%</span></div>'
            + ''.join(f'<div style="display: flex; flex-direction: column;"><span style="{SERIF}; font-size: 30px;">{v}</span><span style="font-size: 12.5px; color: {SUB};">{t}</span></div>' for v, t in [('6 h 10', 'focused, caught for you'), ('3 of 4', 'football sessions'), ('8 h 20', 'sleep, on average')])
            + '</section>' + '</main>'
            f'<aside aria-label="Sanctuary and Arena" style="padding: 40px 28px; border-left: 1px solid {LINE}; display: flex; flex-direction: column; gap: 16px;">'
            f'<div style="display: flex; justify-content: space-between; align-items: baseline;"><span style="{SERIF}; font-size: 22px;">Your Comfy Zone</span><a href="Journey.dc.html" style="font-size: 13px; font-weight: 500;">Your Journey →</a></div>'
            f'{scene}'
            f'<a href="Sanctuary.dc.html" style="{SERIF}; font-size: 17px;">The desk is two hours from level 5 →</a>'
            f'<section style="background: {INK}; color: {PAGE}; border-radius: 18px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px;"><span style="{LABEL}; color: rgba(250,247,242,0.6);">Arena · the rematch</span>'
            f'<span style="{SERIF}; font-size: 20px;">JEE Physics Paper 1: September you scored 58%</span><a href="Arena.dc.html" style="color: #F2A58E; font-weight: 600;">Plan the rematch →</a></section>'
            f'<section style="{CARDCSS}; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center;"><span style="display: flex; flex-direction: column;">{label("Personal best")}<span style="font-size: 14px;">Kinematics check, today</span></span><span style="{SERIF}; font-size: 30px; color: {TERRA};">80%</span></section>'
            "</aside></div>")
    return desktop("Desktop", body, room_logic())

BOARDS = {"Setup": setup, "Today": today, "Plan": plan, "Hub": hub, "Practice": practice, "Arena": arena, "Sanctuary": sanctuary, "Me": me, "Desktop": desk}
