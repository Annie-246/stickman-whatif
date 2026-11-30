"""Acts 2-10 of shotlist.md. Imported by shots.py after Act 1; uses its P, V, S, E."""
from whatif import *

V = S = E = None  # set by acts()

G = 880
SHOCK = {"eyes": "shock", "mouth": "o"}
OPEN = {"eyes": "shock", "mouth": "open"}
HAPPY = {"eyes": "happy", "mouth": "smile"}
GRIN = {"eyes": "happy", "mouth": "grin"}
FOCUS = {"eyes": "focus", "mouth": "flat"}
SMIRK = {"eyes": "dot", "mouth": "smirk"}
CALM = {"eyes": "dot", "mouth": "smile"}
SAD = {"eyes": "sad", "mouth": "frown"}
SLEEPY = {"eyes": "sleepy", "mouth": "flat"}
ANGRY = {"eyes": "angry", "mouth": "frown"}
BRAIN = {"eyes": "focus", "mouth": "flat", "brain": True}

CHARS = {
    "coach": {"cap": "#3cc56a"},
    "sci": {"labcoat": True, "glasses": True},
    "opp": {"headband": "#f2c230"},
    "boxer": {"headband": "#2f7bf2", "gloves": "#2f6fd8"},
    "pitcher": {"cap": "#2f7bf2"},
    "striker": {"headband": "#2f7bf2"},
    "ref": {"stripes": True, "shirt": "#f2f2f2"},
    "reporter": {"shirt": "#2f4f9a"},
    "mib": {"fedora": True, "sunglasses": True, "shirt": "#2b2a33"},
    "kid": {"size": 0.66, "shirt": "#3cc56a"},
    "keeper": {"hoodie": "#d8312b", "gloves": "#f5c518"},
    "walker": {"shirt": "#6b5a8a"},
    "walker2": {"shirt": "#8a5a5a"},
    "ghost": {},
}


def acts(P, voice):
    global V, S, E
    V, S, E = voice, voice.start, voice.end
    # ================= HỒI 2 · CƠ CHẾ =================
    P.seq(E(11) + 0.15, lambda d: dict(scene="lab", line=V[11], tr="whip", fx=["glow"], sp={"glowX": 960, "glowY": 380},
          cam=push(960, 600, 0.95, 1.05, dur=d),
          els=[actor("hero", 1, k(0, pose="stand", x=760, y=G, facing=1, expr=CALM)),
               actor("sci", 1, k(0, pose="hold_out", x=1180, y=G, facing=-1, expr=GRIN), holding={"prop": "pointer", "hand": "F"})]))
    P.seq(E(12) + 0.15, lambda d: dict(scene="lab", line=V[12], cam=push(960, 520, 2.0, 2.15, dur=d),
          els=[actor("hero", 1, k(0, pose="stand", x=960, y=G, facing=0, expr={"eyes": "wide", "mouth": "flat"}),
                     k(S(12) - P.t + d * 0.33, expr=BRAIN), k(S(12) - P.t + d * 0.62, pose="point_up", expr=FOCUS))],
          ovs=[ov("label", 0.1, None, rows=[{"k": "", "v": "MẮT"}, {"k": "→", "v": "NÃO"}, {"k": "→", "v": "CƠ BẮP"}], x=1500, y=300, size=58, stagger=int(d * 24 / 3), align="left")]))
    P.seq(E(13) + 0.15, lambda d: dict(scene="lab", line=V[13], cam=push(900, 560, 1.5, 1.6, dur=d),
          els=[actor("hero", 1, k(0, pose="stand", x=840, y=G, facing=1, expr=BRAIN)),
               actor("sci", 1, k(0, pose="point", x=1180, y=G, facing=-1, expr=GRIN))],
          ovs=[ov("label", 0.3, None, value="x10", x=700, y=260, size=96)]))
    P.seq(E(14) + 0.2, lambda d: dict(scene="lab", line=V[14], cam=push(1010, 560, 2.3, 2.45, dur=d),
          els=[actor("hero", 1, k(0, pose="stand", x=960, y=G, facing=1, expr=SMIRK), k(0.3, pose="hold_out", ease="snap"))],
          ovs=[ov("label", 0.3, None, value="x1", x=1300, y=360, size=96, rows=[{"k": "", "v": "x1", "c": "#f6ead8"}])]))
    P.seq(E(15) + 0.4, lambda d: dict(scene="blueprint", line=V[15], cam=pan(900, 1020, 540, 1.0, dur=d), note="side-by-side race diagram",
          els=[actor("hero", 1, k(0, pose="sprint_set", x=420, y=760, facing=1, expr=FOCUS), k(0.2, pose="run", x=470), k(d, pose="run", x=1450, ease="linear")),
               actor("walker", 1, k(0, pose="sprint_set", x=420, y=980, facing=1), k(0.9, pose="sprint_set", x=420), k(1.1, pose="run", x=470), k(d, pose="run", x=1210, ease="linear"), ghost=True),
               prop("dotted_path", 1, k(0, x=0, y=0), d="M380 790 V1000", w=6)],
          ovs=[ov("label", 0.4, None, rows=[{"k": "BẠN:", "v": "XUẤT PHÁT SỚM"}, {"k": "TỐC ĐỘ:", "v": "NHƯ NHAU", "c": "#f6ead8"}], x=1450, y=200, size=54)]))
    P.seq(E(16) + 0.15, lambda d: dict(scene="lab", line=V[16], cam=push(980, 560, 1.4, 1.5, dur=d),
          els=[actor("hero", 1, k(0, pose="hold_out", x=820, y=G, facing=1, expr=CALM)),
               actor("sci", 1, k(0, pose="hold_out", x=1150, y=G, facing=-1, expr=GRIN)),
               prop("ruler", 1.01, k(0, scale=0.6), attach=hand(1, "F", 0, dy=60))]))
    P.seq(E(17) + 0.3, lambda d: dict(scene="bokeh", line=V[17], grade="ghost", sp={"c1": "#3d3a45", "c2": "#8a8590"}, cam=push(960, 560, 1.0, 1.06, dur=d),
          els=[prop("ruler", 1, k(0, x=980, y=420), k(d * 0.75, y=820, ease="in"), k(d, y=820)),
               actor("walker", 1.0, k(0, pose="hold_out", x=640, y=1240, facing=1, scale=1.8), k(d * 0.7, pose="catch_front"), ghost=True)],
          ovs=[ov("label", d * 0.75, None, rows=[{"k": "NGƯỜI THƯỜNG:", "v": "30 cm", "c": "#f6ead8"}], x=1450, y=240, size=70)]))
    P.seq(E(18) + 0.15, lambda d: dict(scene="lab", line=V[18], cam=push(960, 470, 2.3, 2.45, dur=d), els=[actor("hero", 1, k(0, pose="stand", x=960, y=G, facing=0, expr=FOCUS))]))
    P.seq(E(19) + 0.6, lambda d: dict(scene="bokeh", line=V[19], sp={"c1": "#3b2a55", "c2": "#c9826f"}, cam=push(960, 560, 1.0, 1.08, dur=d),
          els=[prop("ruler", 1, k(0, x=980, y=420), k(0.25, y=436, ease="in")),
               actor("hero", 1.0, k(0, pose="hold_out", x=640, y=1240, facing=1, scale=1.8, expr=FOCUS), k(0.22, pose="catch_front", ease="snap"))],
          ovs=[ov("magnifier", 0.4, None, x=1500, y=300, r=130, markY=10), ov("label", 0.6, None, rows=[{"k": "NGƯỜI THƯỜNG:", "v": "30 cm", "c": "#f6ead8"}, {"k": "BẠN:", "v": "3 mm"}], x=1500, y=560, size=64)]))
    P.seq(E(20) + 0.3, lambda d: dict(scene="lab", line=V[20], cam=push(1180, 480, 2.1, 2.3, dur=d), els=[actor("sci", 1, k(0, pose="shocked", x=1180, y=G, facing=-1, expr=OPEN), k(d * 0.5, pose="hands_on_head"))]))
    P.seq(S(21), lambda d: dict(scene="lab", line="(nghỉ: nhún vai)", cam=pan(900, 1000, 600, 1.0, dur=d),
          els=[actor("hero", 1, k(0, pose="stand", x=800, y=G, facing=1, expr=CALM), k(0.4, pose="shrug", expr=GRIN)),
               actor("sci", 1, k(0, pose="hands_on_head", x=1160, y=G, facing=-1, expr=OPEN))]))

    # ================= HỒI 3 · THẾ GIỚI QUAY CHẬM =================
    P.seq(E(21) + 0.2, lambda d: dict(scene="street", line=V[21], grade="slowmo", fx=["dust"], cam=pan(700, 1000, 600, 1.15, dur=d),
          els=[actor("hero", 1, k(0, pose="walk", x=620, y=G, facing=1, expr=CALM), k(d, x=920, ease="linear")),
               actor("walker", 0.97, k(0, pose="walk", x=1350, y=G, facing=-1), k(d, x=1250, ease="linear")),
               prop("lamp_post", 1, k(0, x=420, y=G), on=True), prop("tree", 1, k(0, x=1650, y=G))]))
    P.seq(S(23), lambda d: dict(scene="street", line=V[22], grade="slowmo", cam=cam((0, 1000, 380, 1.1), (d, 1000, 470, 1.15)),
          els=[prop("balcony", 0.9, k(0, x=1080, y=360)),
               prop("flowerpot", 0.95, k(0, x=1060, y=322, rot=0), k(d, x=1040, y=650, rot=-25, ease="in")),
               actor("hero", 1, k(0, pose="walk", x=820, y=G, facing=1, expr=CALM), k(d * 0.6, pose="stand", x=990, expr=BRAIN))]),
          lambda d: dict(scene="street", line="(nghỉ: não sáng)", grade="slowmo", cam=push(990, 470, 2.6, 2.9, dur=d), els=[actor("hero", 1, k(0, pose="stand", x=990, y=G, facing=0, expr=BRAIN))]),
          w=[1.4, 1])
    P.seq(E(23) + 1.0, lambda d: dict(scene="street", line=V[23], tr="flash", cam=push(990, 600, 1.4, 1.5, dur=d),
          els=[actor("hero", 1, k(0, pose="reach_up", x=990, y=G, facing=1, expr=FOCUS), k(0.25, pose="hold_both", expr=SMIRK, ease="snap")),
               prop("flowerpot", 1.02, k(0, x=1030, y=440, scale=0.8), attach=hand(0, "F", 0.25, dy=10))],
          ovs=[ov("speedlines", 0.2, 0.45, cx=1010, cy=470)]))
    P.seq(S(24), lambda d: dict(scene="street", line="(nghỉ)", cam=push(990, 560, 1.7, 1.8, dur=d),
          els=[actor("hero", 1, k(0, pose="hold_both", x=990, y=G, facing=0, expr=GRIN)), prop("flowerpot", 1.02, k(0, scale=0.8), attach=hand(0, "F", 0, dy=10))]))
    P.seq(E(24) + 0.3, lambda d: dict(scene="street", line=V[24], grade="slowmo", cam=push(980, 640, 1.7, 1.8, dur=d),
          els=[actor("hero", 1, k(0, pose="walk", x=940, y=G, facing=1, expr=CALM), k(d * 0.45, pose="catch_low", expr=FOCUS, ease="snap")),
               prop("phone", 1.03, k(0, x=960, y=720, scale=0.8), k(d * 0.45, x=1010, y=780, rot=60, ease="in"), attach=hand(0, "F", d * 0.5, blend=0.1))]))
    P.seq(E(25) + 0.15, lambda d: dict(scene="street", line=V[25], cam=pan(1300, 1100, 600, 1.3, dur=d),
          els=[actor("kid", 1, k(0, pose="stand", x=1450, y=G, facing=-1, expr=GRIN), k(d * 0.4, pose="point", ease="snap")),
               prop("soccer_ball", 1, k(0, x=1420, y=650, opacity=0), k(d * 0.4, x=1400, y=640, opacity=1), k(d, x=1000, y=520, ease="linear"), trail=3, spin=8)]))
    P.seq(E(26) + 0.4, lambda d: dict(scene="street", line=V[26], tr="flash", cam=push(960, 480, 2.0, 2.15, dur=d),
          els=[actor("hero", 1, k(0, pose="stand", x=960, y=G, facing=-1, expr={"eyes": "closed", "mouth": "smile"}), k(0.18, pose="catch_front", ease="snap")),
               prop("soccer_ball", 1.02, k(0, x=500, y=470, spin=6), k(0.2, x=780, y=470, ease="linear"), attach=hand(0, "F", 0.22, blend=0.05))],
          ovs=[ov("speedlines", 0.18, 0.5, cx=760, cy=470)]))
    P.seq(S(27), lambda d: dict(scene="street", line="(nghỉ: tung bóng)", cam=push(1100, 600, 1.2, 1.28, dur=d),
          els=[actor("hero", 1, k(0, pose="hold_out", x=900, y=G, facing=1, expr=SMIRK), k(d * 0.3, pose="wave"), k(d * 0.6, pose="stand_relaxed")),
               prop("soccer_ball", 1, k(0, x=1000, y=640), k(d * 0.3, x=1000, y=640), k(d * 0.7, x=1380, y=700, ease="out"), spin=6),
               actor("kid", 1, k(0, pose="shocked", x=1420, y=G, facing=-1, expr=OPEN))]),
          lambda d: dict(scene="street", line="(nghỉ: cậu bé)", cam=push(1420, 640, 2.0, 2.1, dur=d), els=[actor("kid", 1, k(0, pose="hold_both", x=1420, y=G, facing=-1, expr=OPEN))]))
    P.seq(E(27) + 0.1, lambda d: dict(scene="street", line=V[27], sp={"time": "night"}, grade="night", cam=pan(1200, 1000, 600, 1.0, dur=d),
          els=[prop("zebra", 1, k(0, x=960, y=930)), prop("traffic_light", 0.96, k(0, x=1400, y=G), light="red"),
               prop("car", 1.0, k(0, x=2600, y=G, scale=0.9), k(d, x=1700, ease="linear"), lights=True, flip=True),
               actor("hero", 1, k(0, pose="stand", x=900, y=G, facing=1, expr=CALM)), actor("walker", 1, k(0, pose="stand", x=760, y=G, facing=1)), actor("walker2", 1, k(0, pose="phone", x=620, y=G, facing=1))]))
    P.seq(E(28) + 0.1, lambda d: dict(scene="street", line=V[28], sp={"time": "night"}, grade="slowmo", cam=push(720, 560, 1.6, 1.68, dur=d),
          els=[actor("walker", 1, k(0, pose="shocked", x=760, y=G, facing=1, expr=SHOCK)), actor("walker2", 1, k(0, pose="shocked", x=600, y=G, facing=1, expr=OPEN))]))
    P.seq(E(29) + 1.4, lambda d: dict(scene="street", line=V[29], sp={"time": "night"}, tr="flash", cam=push(960, 600, 1.2, 1.3, dur=d),
          els=[prop("zebra", 1, k(0, x=960, y=930)),
               actor("hero", 1, k(0, pose="stand", x=1000, y=G, facing=1, expr=FOCUS), k(0.3, pose="lean_back", x=880, ease="snap", expr=SMIRK), trail=2),
               prop("car", 1.2, k(0, x=2400, y=980, scale=1.0), k(d * 0.5, x=-600, ease="linear"), lights=True, flip=True, trail=2)]))
    P.seq(S(30), lambda d: dict(scene="street", line="(nghỉ: thở phào)", sp={"time": "night"}, cam=push(900, 560, 1.7, 1.8, dur=d),
          els=[actor("hero", 1, k(0, pose="hands_hips", x=900, y=G, facing=0, expr=SMIRK)), actor("walker", 1, k(0, pose="shocked", x=1150, y=G, facing=-1, expr=OPEN))]))

    # ================= HỒI 4 · GAME =================
    P.seq(E(30) + 0.15, lambda d: dict(scene="bedroom", line=V[30], tr="whip", cam=push(1100, 600, 1.0, 1.1, dur=d),
          els=[prop("monitor_desk", 0.98, k(0, x=1180, y=G), screen="#3a46c8"), prop("gaming_chair", 1, k(0, x=950, y=G)),
               actor("hero", 1.01, k(0, pose="game_controller", x=960, y=G, facing=1, expr=FOCUS))]))
    P.seq(E(31) + 0.1, lambda d: dict(scene="gamescreen", line=V[31], cam=push(960, 600, 1.0, 1.06, dur=d),
          els=[actor("opp", 1, k(0, pose="stand", x=1500, y=G, facing=-1, scale=0.6, expr=SMIRK), k(0.3, pose="point")),
               actor("hero", 1, k(0, pose="stand", x=500, y=G, facing=1, scale=0.6, expr=FOCUS))]))
    P.seq(E(32) + 0.05, lambda d: dict(scene="gamescreen", line=V[32], cam=push(1500, 640, 1.8, 1.9, dur=d), els=[actor("opp", 1, k(0, pose="point", x=1500, y=G, facing=-1, scale=0.6, expr=SMIRK))], ovs=[ov("rings", 0, None, cx=960, cy=560)]))
    P.seq(E(33) + 0.05, lambda d: dict(scene="gamescreen", line=V[33], tr="flash", cam=push(1500, 640, 1.9, 2.0, dur=d), els=[actor("opp", 1, k(0, pose="fall_back", x=1500, y=G, facing=-1, scale=0.6, expr=SHOCK))], ovs=[ov("flash", 0, 0.2, color="#ffe9a0")]))
    P.seq(E(34) + 0.3, lambda d: dict(scene="gamescreen", line=V[34], tr="whip", cam=pan(600, 1100, 600, 1.2, dur=d), els=[actor("hero", 1, k(0, pose="run", x=500, y=G, facing=1, scale=0.6, expr=SMIRK), k(d, x=1300, ease="linear"), trail=2)]))
    P.seq(E(35) + 0.2, lambda d: dict(scene="gamescreen", line=V[35], cam=push(960, 540, 1.0, 1.05, dur=d), ovs=[ov("gamehud", 0, None, text="CHIẾN THẮNG", sub="x30", y=300)]),
          lambda d: dict(scene="bedroom", line="(mọi người nghĩ hack)", cam=push(980, 520, 2.0, 2.15, dur=d), els=[actor("hero", 1, k(0, pose="sit_desk", x=960, y=G, facing=1, expr=SMIRK))]))
    P.seq(S(36), lambda d: dict(scene="bedroom", line="(nghỉ: bạn ló cửa)", cam=push(800, 600, 1.3, 1.38, dur=d),
          els=[actor("friend", 1, k(0, pose="facepalm", x=640, y=G, facing=1, expr=ANGRY)), actor("hero", 1.01, k(0, pose="sit+shrug", x=1050, y=G, facing=-1, expr=GRIN))]))

    # ================= HỒI 5 · THỂ THAO =================
    P.seq(E(36) + 0.3, lambda d: dict(scene="hall", line=V[36], tr="fade", cam=push(960, 560, 0.85, 0.95, dur=d), fx=["dust"],
          els=[prop("pingpong_table", 1, k(0, x=960, y=G)), actor("hero", 1, k(0, pose="guard", x=560, y=G, facing=1, expr=FOCUS)), actor("opp", 1, k(0, pose="guard", x=1360, y=G, facing=-1, expr=SMIRK))],
          ovs=[ov("title", 0.2, None, lines=["HIỆP 1", "BÓNG BÀN"], y=150, bigSize=96)]))
    P.seq(E(37) + 0.2, lambda d: dict(scene="hall", line=V[37], cam=push(960, 620, 1.2, 1.3, dur=d),
          els=[prop("pingpong_table", 1, k(0, x=960, y=G)), actor("opp", 1, k(0, pose="swing", x=1360, y=G, facing=-1, expr=ANGRY)),
               prop("pingpong_ball", 1.01, k(0, x=1300, y=640), k(d * 0.6, x=620, y=700, ease="linear"), trail=3, r=10),
               prop("dotted_path", 1.01, k(0, x=0, y=0), d="M1300 640 Q960 560 620 700")],
          ovs=[ov("label", d * 0.35, None, value="0,2 s", x=960, y=300, size=90)]))
    P.seq(E(38) + 0.15, lambda d: dict(scene="hall", line=V[38], cam=push(1360, 500, 2.0, 2.1, dur=d), els=[actor("opp", 1, k(0, pose="guard", x=1360, y=G, facing=-1, expr={"eyes": "side", "mouth": "frown", "sweat": True}))]),
          lambda d: dict(scene="hall", line="(còn bạn thì không)", cam=push(560, 500, 2.0, 2.1, dur=d), els=[actor("hero", 1, k(0, pose="guard", x=560, y=G, facing=1, expr=CALM))]))
    P.seq(E(39) + 0.1, lambda d: dict(scene="hall", line=V[39], grade="slowmo", cam=push(700, 600, 1.5, 1.6, dur=d),
          els=[prop("pingpong_table", 1, k(0, x=960, y=G)), actor("hero", 1, k(0, pose="guard", x=520, y=G, facing=1, expr=FOCUS), k(0.15, x=600, pose="punch", ease="snap"), trail=2),
               prop("pingpong_ball", 1.01, k(0, x=1250, y=620), k(d * 0.7, x=700, y=650, ease="linear"), trail=3, r=10)]))
    P.seq(S(40), *[lambda d, i=i: dict(scene="hall", line="(nghỉ: loạt rally)", tr="whip" if i else None, cam=push(960 + (i - 1) * 200, 600, 1.3, 1.38, dur=d),
          els=[prop("pingpong_table", 1, k(0, x=960, y=G)), actor("hero", 1, k(0, pose="punch" if i % 2 == 0 else "guard", x=560, y=G, facing=1, expr=SMIRK), trail=2),
               actor("opp", 1, k(0, pose="dodge" if i < 2 else "fall_back", x=1360, y=G, facing=-1, expr=SHOCK)),
               prop("pingpong_ball", 1.01, k(0, x=620, y=640), k(d, x=1340, y=600, ease="linear"), trail=3, r=10)]) for i in range(3)])
    P.seq(E(40) + 0.1, lambda d: dict(scene="hall", line=V[40], cam=push(960, 540, 1.0, 1.05, dur=d), ovs=[ov("flipscore", 0.1, None, a="21", b="0", flipA=6, fromA="20")]))
    P.seq(E(41) + 0.5, lambda d: dict(scene="hall", line=V[41], cam=push(1300, 480, 2.2, 2.35, dur=d), els=[actor("coach", 1, k(0, pose="shocked", x=1300, y=G, facing=-1, expr=OPEN), k(d * 0.5, pose="point"))]))

    P.seq(E(42) + 0.2, lambda d: dict(scene="stadium", line=V[42], tr="fade", cam=push(960, 600, 0.85, 0.92, dur=d),
          els=[prop("infield", 0.98, k(0, x=960, y=700)), actor("pitcher", 1, k(0, pose="stand", x=1300, y=820, facing=-1, scale=0.7)), actor("hero", 1, k(0, pose="bat_ready", x=620, y=900, facing=1, scale=0.8), holding={"prop": "bat", "hand": "F", "props": {"tilt": -20}})],
          ovs=[ov("title", 0.2, None, lines=["HIỆP 2", "BÓNG CHÀY"], y=150, bigSize=96)]))
    P.seq(E(43) + 0.2, lambda d: dict(scene="stadium", line=V[43], cam=pan(1100, 800, 620, 1.05, dur=d),
          els=[prop("infield", 0.98, k(0, x=960, y=700)), actor("pitcher", 1, k(0, pose="stand", x=1350, y=820, facing=-1, scale=0.7), k(d * 0.35, pose="swing", ease="snap")),
               prop("baseball", 1.01, k(0, x=1320, y=640, opacity=0), k(d * 0.36, opacity=1), k(d * 0.95, x=640, y=700, ease="linear"), trail=3),
               prop("dotted_path", 1.01, k(0, x=0, y=0), d="M1320 640 L640 700")],
          ovs=[ov("label", d * 0.3, None, rows=[{"k": "", "v": "160 km/h"}, {"k": "=", "v": "0,4 s", "c": "#f6ead8"}], x=960, y=260, size=76, align="center")]))
    P.seq(E(44) + 0.2, lambda d: dict(scene="stadium", line=V[44], cam=push(800, 640, 1.3, 1.38, dur=d),
          els=[actor("walker", 1, k(0, pose="bat_ready", x=620, y=900, facing=1, scale=0.9), k(d * 0.4, pose="swing", ease="snap"), ghost=True, holding={"prop": "bat", "hand": "F", "props": {"tilt": -20}}),
               prop("baseball", 1.01, k(0, x=1300, y=650), k(d, x=980, y=670, ease="linear"), trail=2)],
          ovs=[ov("label", d * 0.3, None, rows=[{"k": "NỬA ĐƯỜNG:", "v": "0,2 s"}], x=1300, y=280, size=70)]))
    P.seq(S(46), lambda d: dict(scene="stadium", line=V[45], grade="slowmo", cam=push(640, 520, 2.0, 2.3, dur=d),
          els=[actor("hero", 1, k(0, pose="bat_ready", x=620, y=900, facing=1, expr=FOCUS), holding={"prop": "bat", "hand": "F", "props": {"tilt": -20}}),
               prop("baseball", 1.2, k(0, x=1600, y=560), k(d, x=900, y=580, ease="linear"), trail=3, r=18)]))
    P.seq(E(46) + 0.6, lambda d: dict(scene="stadium", line=V[46], tr="flash", cam=cam((0, 700, 560, 1.6), (0.2, 700, 560, 1.65, {"shake": 10}), (0.5, 720, 520, 1.5, {"shake": 0}), (d, 760, 480, 1.4)),
          els=[actor("hero", 1, k(0, pose="bat_ready", x=620, y=900, facing=1, expr=FOCUS), k(0.15, pose="swing", ease="snap", expr=GRIN), holding={"prop": "bat", "hand": "F", "props": {"tilt": 60}}),
               prop("baseball", 1.01, k(0, x=820, y=640), k(d, x=2400, y=-200, ease="out"), trail=3)],
          ovs=[ov("speedlines", 0.12, 0.5, cx=820, cy=640)]))
    P.seq(S(47), lambda d: dict(scene="stadium", line="(nghỉ: bóng bay mất)", sp={"cheer": True}, cam=cam((0, 960, 400, 1.0), (d, 960, 300, 1.1)), els=[prop("baseball", 1, k(0, x=1100, y=300, scale=0.6), k(d, x=1200, y=160, scale=0.2))]))

    P.seq(E(47) + 0.2, lambda d: dict(scene="ring", line=V[47], tr="fade", cam=push(960, 560, 0.95, 1.05, dur=d),
          els=[actor("hero", 1, k(0, pose="guard", x=780, y=G, facing=1, expr=CALM)), actor("boxer", 1, k(0, pose="guard", x=1150, y=G, facing=-1, expr=ANGRY))],
          ovs=[ov("title", 0.2, None, lines=["HIỆP 3", "QUYỀN ANH"], y=150, bigSize=96)]))
    P.seq(S(49), *[lambda d, i=i: dict(scene="ring", line=V[48] if i == 0 else "(né)", tr="whip" if i else None, cam=push(960, 520, 1.6 + i * 0.2, 1.7 + i * 0.2, dur=d),
          els=[actor("boxer", 1, k(0, pose="guard", x=1100, y=G, facing=-1, expr=ANGRY), k(d * 0.3, pose="punch", ease="snap")),
               actor("hero", 1, k(0, pose="guard", x=860, y=G, facing=1, expr=FOCUS), k(d * 0.28, pose="dodge", x=820 - i * 30, ease="snap"), trail=3)]) for i in range(3)])
    P.seq(S(50), lambda d: dict(scene="ring", line=V[49], cam=push(860, 500, 1.9, 2.0, dur=d),
          els=[actor("hero", 1, k(0, pose="dodge", x=860, y=G, facing=1, expr=SLEEPY), k(d * 0.5, pose="guard"), trail=2), actor("boxer", 1.4, k(0, pose="punch", x=1250, y=980, facing=-1))]),
          lambda d: dict(scene="ring", line="(nghỉ: đối thủ đuối)", cam=push(1150, 600, 1.4, 1.45, dur=d), els=[actor("boxer", 1, k(0, pose="slump", x=1150, y=G, facing=-1, expr={"eyes": "closed", "mouth": "open", "sweat": True}))]), w=[1, 1.2])
    P.seq(E(51) + 0.3, lambda d: dict(scene="ring", line=V[50]["text"] + " / " + V[51]["text"], cam=push(1150, 470, 2.1, 2.3, dur=d), els=[actor("boxer", 1, k(0, pose="slump", x=1150, y=G, facing=-1, expr=SAD), k(S(51) - P.t, pose="arms_up", expr={"eyes": "closed", "mouth": "open"}))]))
    P.seq(S(52), lambda d: dict(scene="ring", line="(nghỉ: chiến thắng)", fx=["glow"], cam=push(960, 560, 1.2, 1.3, dur=d), els=[actor("hero", 1, k(0, pose="cheer", x=960, y=G, facing=0, expr=GRIN)), actor("boxer", 1, k(0, pose="lie", x=1350, y=G, rot=-88, facing=-1, expr=SLEEPY))]))

    P.seq(E(52) + 0.2, lambda d: dict(scene="pitch", line=V[52], tr="fade", fx=["godrays"], sp={"raysX": 420, "raysY": 560}, cam=push(960, 600, 0.85, 0.92, dur=d),
          els=[prop("goal", 0.98, k(0, x=500, y=760)), actor("keeper", 1, k(0, pose="keeper_ready", x=500, y=760, facing=1, scale=0.7, expr=FOCUS)), actor("striker", 1, k(0, pose="stand", x=1350, y=820, facing=-1, scale=0.75)), prop("soccer_ball", 1, k(0, x=1270, y=800, scale=0.7))],
          ovs=[ov("title", 0.2, None, lines=["HIỆP 4", "BÓNG ĐÁ"], y=150, bigSize=96)]))
    P.seq(E(53) + 0.2, lambda d: dict(scene="pitch", line=V[53], cam=push(900, 640, 1.0, 1.06, dur=d),
          els=[prop("goal", 0.98, k(0, x=500, y=760)), actor("keeper", 1, k(0, pose="keeper_ready", x=500, y=760, facing=1, scale=0.7)), prop("soccer_ball", 1, k(0, x=1270, y=800, scale=0.7)), prop("dotted_path", 1, k(0, x=0, y=0), d="M560 830 H1260")],
          ovs=[ov("label", 0.2, None, value="11 m", x=900, y=880, size=56, align="center"), ov("label", d * 0.45, None, value="0,45 s", x=960, y=260, size=90, align="center")]))
    P.seq(E(54) + 0.2, lambda d: dict(scene="pitch", line=V[54], grade="ghost", cam=push(560, 640, 1.5, 1.6, dur=d),
          els=[prop("goal", 0.98, k(0, x=560, y=840)), actor("walker", 1, k(0, pose="keeper_ready", x=560, y=840, facing=1, scale=0.9), k(d * 0.3, pose="dive", x=360, y=780, rot=-70, ease="snap"), ghost=True),
               prop("soccer_ball", 1, k(0, x=1200, y=780), k(d, x=720, y=640, ease="linear"), trail=2)]))
    P.seq(E(55) + 0.1, lambda d: dict(scene="pitch", line=V[55], cam=push(560, 500, 2.2, 2.35, dur=d), els=[actor("keeper", 1, k(0, pose="keeper_ready", x=560, y=G, facing=1, expr=FOCUS))]))
    P.seq(E(56) + 0.8, lambda d: dict(scene="pitch", line=V[56], tr="flash", cam=cam((0, 620, 600, 1.4), (0.3, 640, 580, 1.45, {"shake": 9}), (0.6, 660, 580, 1.5, {"shake": 0}), (d, 660, 600, 1.45)),
          els=[prop("goal", 0.98, k(0, x=560, y=840)), actor("keeper", 1, k(0, pose="keeper_ready", x=560, y=840, facing=1, expr=FOCUS), k(0.25, pose="dive", x=720, y=640, rot=-75, ease="snap", expr=GRIN), trail=2, noShadow=True),
               prop("soccer_ball", 1.01, k(0, x=1200, y=700), k(0.3, x=800, y=600, ease="linear"), attach=hand(1, "F", 0.32, blend=0.05))],
          ovs=[ov("speedlines", 0.28, 0.6, cx=780, cy=600)]))
    P.seq(E(57) + 0.2, lambda d: dict(scene="pitch", line=V[57], cam=push(560, 600, 1.4, 1.48, dur=d),
          els=[prop("goal", 0.98, k(0, x=560, y=840)), actor("keeper", 1, k(0, pose="keeper_ready", x=560, y=840, facing=1, expr=FOCUS), k(d * 0.3, pose="stretch_save", x=470, y=760, rot=40, ease="snap", expr=SHOCK), trail=2),
               prop("soccer_ball", 1.01, k(0, x=1200, y=700), k(d * 0.45, x=290, y=625, ease="linear"), k(d, x=270, y=760, ease="in"), trail=2)]))
    P.seq(E(58) + 0.4, *[lambda d, i=i: dict(scene="pitch", line=V[58] if i == 0 else "(cản)", tr="whip", cam=push(560, 600, 1.4, 1.48, dur=d),
          els=[prop("goal", 0.98, k(0, x=560, y=840)), actor("keeper", 1, k(0, pose="keeper_ready", x=560, y=840, facing=1, expr=FOCUS), k(0.15, pose="dive", x=560 + (1 if i else -1) * 170, y=680, rot=(-1 if i else 1) * 75, ease="snap", expr=GRIN), trail=2, noShadow=True),
               prop("soccer_ball", 1.01, k(0, x=1200, y=700), k(0.2, x=560 + (1 if i else -1) * 200, y=640, ease="linear"), k(d, x=1100, y=500, ease="out"))]) for i in range(2)])
    P.seq(E(59) + 0.1, lambda d: dict(scene="pitch", line=V[59], cam=push(1200, 500, 2.0, 2.1, dur=d), els=[actor("coach", 1, k(0, pose="hold_both", x=1200, y=G, facing=-1, expr=OPEN), holding={"prop": "clipboard", "hand": "F"})],
          ovs=[ov("label", 0.2, None, value="9/10", x=760, y=320, size=110)]))
    P.seq(E(60) + 0.2, lambda d: dict(scene="studio", line=V[60], grade="sepia", tr="dip", cam=push(960, 480, 1.0, 1.06, dur=d), ovs=[ov("title", 0.2, None, lines=["TIN NÓNG", "LÊN TUYỂN QUỐC GIA!"], y=720, bigSize=84)]))
    P.seq(E(61) + 0.4, lambda d: dict(scene="stadium", line=V[61], cam=push(960, 560, 1.0, 1.05, dur=d), ovs=[ov("zerogrid", 0.1, None, n=11, cols=6, y=260, stagger=2, title="11 TRẬN SẠCH LƯỚI")]))
    P.seq(S(63), lambda d: dict(scene="stadium", line=V[62], sp={"cheer": True}, fx=["glow"], cam=push(960, 520, 1.0, 1.08, dur=d),
          els=[prop("crowd_row", 1.3, k(0, x=960, y=1090), n=34, cheer=True, color="#2a2a45"), actor("keeper", 1, k(0, pose="cheer", x=960, y=820, facing=0, expr=GRIN))],
          ovs=[ov("title", 0.3, None, lines=["CỔ ĐỘNG VIÊN GỌI BẠN LÀ", "BỨC TƯỜNG THÉP"], y=140, bigSize=110)]))

    # ================= HỒI 6 · KIỂM TRA & LUẬT =================
    P.seq(E(63) + 0.2, lambda d: dict(scene="lab", line=V[63], tr="whip", cam=push(960, 600, 1.1, 1.18, dur=d),
          els=[actor("hero", 1, k(0, pose="sit", x=800, y=G, facing=1, expr=SAD)), prop("chair", 0.99, k(0, x=760, y=G)), actor("sci", 1, k(0, pose="hold_out", x=1150, y=G, facing=-1, expr=CALM), holding={"prop": "paper", "hand": "F"})]))
    P.seq(E(64) + 0.1, lambda d: dict(scene="lab", line=V[64], cam=push(1120, 520, 2.0, 2.15, dur=d), els=[actor("sci", 1, k(0, pose="hold_out", x=1150, y=G, facing=-1, expr=CALM), holding={"prop": "paper", "hand": "F"})]))
    P.seq(E(65) + 0.3, lambda d: dict(scene="lab", line=V[65], cam=push(900, 520, 1.6, 1.7, dur=d),
          els=[actor("hero", 1, k(0, pose="sit", x=800, y=G, facing=1, expr=BRAIN)), actor("sci", 1, k(0, pose="point", x=1100, y=G, facing=-1, expr=GRIN))]))
    P.seq(E(66) + 0.2, lambda d: dict(scene="track", line=V[66], tr="fade", cam=pan(700, 1100, 640, 1.0, dur=d),
          els=[*[actor("walker" if j % 2 else "walker2", 0.9 + j * 0.03, k(0, pose="sprint_set", x=500 + j * 60, y=700 + j * 70, facing=1, scale=0.6 + j * 0.08)) for j in range(3)],
               actor("hero", 1.0, k(0, pose="sprint_set", x=700, y=920, facing=1, expr=FOCUS))],
          ovs=[ov("label", 0.2, None, value="100 m", x=1400, y=260, size=96)]))
    P.seq(S(67), lambda d: dict(scene="track", line="(trọng tài giơ súng)", cam=push(1300, 520, 2.0, 2.15, dur=d), els=[actor("ref", 1, k(0, pose="stand", x=1300, y=G, facing=-1, expr=FOCUS), k(0.3, pose="pistol_up"), holding={"prop": "starter_pistol", "hand": "F"})]))
    P.seq(E(67) + 0.1, lambda d: dict(scene="track", line=V[67], tr="flash", cam=pan(700, 1300, 640, 1.1, dur=d),
          els=[*[actor("walker" if j % 2 else "walker2", 0.9 + j * 0.03, k(0, pose="sprint_set", x=500 + j * 60, y=700 + j * 70, facing=1, scale=0.6 + j * 0.08)) for j in range(3)],
               actor("hero", 1.0, k(0, pose="sprint_set", x=700, y=920, facing=1, expr=FOCUS), k(0.12, pose="run", x=760), k(d, x=1700, ease="linear"), trail=3)]))
    P.seq(E(68) + 0.3, lambda d: dict(scene="track", line=V[68], cam=push(1100, 560, 1.4, 1.5, dur=d), els=[actor("ref", 1, k(0, pose="point", x=1100, y=G, facing=-1, expr=ANGRY))], ovs=[ov("stamp", 0.1, None, text="PHẠM QUY", x=960, y=420)]))
    P.seq(E(70) + 0.4, lambda d: dict(scene="track", line=V[69]["text"] + " / " + V[70]["text"], cam=push(960, 540, 1.0, 1.04, dur=d), note="rule chart holds through the explanation",
          ovs=[ov("bars", 0.2, None, title="DƯỚI 0,1 GIÂY = PHẠM QUY", threshold=0.1, max=0.2, bars=[{"label": str(i + 1), "v": v, "text": f"{v:.3f}".replace(".", ","), "hi": i == 3} for i, v in enumerate([0.162, 0.171, 0.158, 0.021, 0.166, 0.180, 0.159, 0.174])])]))
    P.seq(S(71), lambda d: dict(scene="track", line="(bạn chán nản)", cam=push(960, 500, 2.0, 2.1, dur=d), els=[actor("hero", 1, k(0, pose="slump", x=960, y=G, facing=0, expr=SAD))]))

    # ================= HỒI 7 · CÁI GIÁ =================
    P.seq(E(71) + 0.2, lambda d: dict(scene="bedroom", line=V[71], grade="night", tr="fade", cam=push(900, 600, 1.1, 1.18, dur=d),
          els=[prop("bed", 0.98, k(0, x=760, y=G)), actor("hero", 1, k(0, pose="sit_slump", x=860, y=G, facing=1, expr=SAD))]))
    P.seq(E(72) + 0.2, lambda d: dict(scene="bedroom", line=V[72], grade="night", cam=push(1180, 520, 1.8, 1.9, dur=d), els=[prop("tv_screen", 1, k(0, x=1180, y=700), show="slides", w=520, h=300)]))
    P.seq(E(73) + 0.2, lambda d: dict(scene="bedroom", line=V[73], grade="night", cam=push(900, 480, 2.0, 2.15, dur=d), els=[actor("hero", 1, k(0, pose="sit+hands_on_head", x=900, y=G, facing=0, expr={"eyes": "closed", "mouth": "frown"}))]))
    P.seq(E(74) + 0.3, lambda d: dict(scene="bedroom", line=V[74], grade="night", cam=push(900, 700, 1.4, 1.5, dur=d), els=[prop("bed", 0.98, k(0, x=900, y=G)), actor("hero", 1.01, k(0, pose="lie", x=820, y=790, rot=-90, facing=1, expr=SAD), noShadow=True)]))
    P.seq(E(75) + 0.15, lambda d: dict(scene="bedroom", line=V[75], grade="night", cam=push(600, 520, 1.8, 1.9, dur=d), els=[actor("friend", 1, k(0, pose="hands_hips", x=600, y=G, facing=1, expr=SMIRK))]))
    P.seq(S(77), lambda d: dict(scene="bedroom", line=V[76], grade="night", cam=push(960, 490, 2.2, 2.35, dur=d), els=[actor("hero", 1, k(0, pose="sit_slump", x=960, y=G, facing=0, expr=SLEEPY))]))

    # ================= HỒI 8 · CHUNG KẾT =================
    P.seq(E(77) + 0.3, lambda d: dict(scene="stadium", line=V[77], tr="fade", cam=cam((0, 960, 300, 0.8), (d, 960, 420, 0.9, {"ease": "out"})), sp={"cheer": True},
          ovs=[ov("title", 0.3, None, lines=["HAI NĂM SAU", "CHUNG KẾT WORLD CUP"], y=150, bigSize=100)]))
    P.seq(E(78) + 0.2, lambda d: dict(scene="stadium", line=V[78], cam=push(960, 540, 1.0, 1.05, dur=d), ovs=[ov("label", 0.1, None, value="120:00", x=960, y=230, size=80, align="center"), ov("flipscore", 0.3, None, a="0", b="0", y=560)]))
    P.seq(E(79) + 0.2, lambda d: dict(scene="stadium", line=V[79], cam=push(800, 640, 1.1, 1.18, dur=d),
          els=[prop("goal", 0.98, k(0, x=640, y=840)), actor("keeper", 1, k(0, pose="keeper_ready", x=640, y=840, facing=1, expr=FOCUS)), actor("striker", 1.05, k(0, pose="stand", x=1350, y=920, facing=-1)), prop("soccer_ball", 1.05, k(0, x=1250, y=900))],
          ovs=[ov("viewfinder", 0, None, tc=7200)]))
    for i, (line, side, ok) in enumerate([(80, -1, True), (81, 1, True), (82, 1, False), (83, -1, True)]):
        def mk(d, side=side, ok=ok, line=line):
            dive = k(0.18, pose="dive", x=640 + side * 170, y=680, rot=-75 if side > 0 else 75, ease="snap", expr=GRIN if ok else SHOCK)
            ball_end = k(0.24, x=640 + side * 210, y=620, ease="linear")
            els = [prop("goal", 0.98, k(0, x=640, y=840)),
                   actor("keeper", 1, k(0, pose="keeper_ready", x=640, y=840, facing=1, expr=FOCUS), dive if ok else k(0.2, pose="stretch_save", x=640 - side * 60, y=780, rot=side * 30, ease="snap", expr=SHOCK), trail=2, noShadow=ok),
                   prop("soccer_ball", 1.01, k(0, x=1250, y=760), ball_end if ok else k(0.3, x=640 + side * 300, y=600, ease="linear"), k(d, x=(1100 if ok else 640 + side * 280), y=(480 if ok else 800), ease="out"), trail=2)]
            return dict(scene="stadium", line=V[line], tr="whip", cam=push(700, 640, 1.3, 1.36, dur=d), els=els, ovs=[ov("viewfinder", 0, None, tc=7230 + i * 40)])
        P.seq(E(line) + (0.4 if line == 83 else 0.1), mk)
    P.seq(E(84) + 0.1, lambda d: dict(scene="stadium", line=V[84], lb=[2.0, 2.2], cam=push(640, 470, 2.1, 2.3, dur=d), els=[actor("keeper", 1, k(0, pose="keeper_ready", x=640, y=G, facing=1, expr=FOCUS))]))
    P.seq(E(85) + 0.5, lambda d: dict(scene="bokeh", line=V[85], lb=2.2, fx=["glow"], sp={"c1": "#1d1a3a", "c2": "#6a4a2a", "dot": "#ffd56a", "glowX": 960, "glowY": 560}, cam=push(960, 560, 1.0, 1.12, dur=d), els=[prop("trophy", 1, k(0, x=960, y=820, scale=2.2))]))
    P.seq(E(86) + 0.1, lambda d: dict(scene="stadium", line=V[86], grade="slowmo", lb=2.2, cam=pan(1400, 1150, 620, 1.3, dur=d), els=[actor("striker", 1, k(0, pose="run", x=1550, y=G, facing=-1, expr=ANGRY), k(d, x=1150, ease="linear")), prop("soccer_ball", 1, k(0, x=1000, y=860))]))
    P.seq(E(87) + 0.2, lambda d: dict(scene="stadium", line=V[87], grade="slowmo", lb=[2.2, 2.35], cam=push(640, 460, 2.6, 3.0, dur=d), els=[actor("keeper", 1, k(0, pose="keeper_ready", x=640, y=G, facing=0, expr={"eyes": "wide", "mouth": "flat"}))], ovs=[ov("rings", 0, None, cx=960, cy=480)]))
    P.seq(E(88) + 0.3, lambda d: dict(scene="stadium", line=V[88], grade="slowmo", lb=2.35, fx=["glow"], sp={"glowX": 1100, "glowY": 300}, cam=push(1100, 360, 1.6, 1.75, dur=d),
          els=[prop("tv_camera", 1, k(0, x=1100, y=420, rot=0), k(d * 0.4, rot=18), k(d, x=1060, y=520, rot=30, ease="in"))]))
    P.seq(E(89) + 0.4, lambda d: dict(scene="stadium", line=V[89], grade="slowmo", lb=2.35, cam=push(1000, 700, 1.4, 1.5, dur=d),
          els=[prop("goal", 0.98, k(0, x=640, y=840)), actor("kid", 1, k(0, pose="hold_both", x=1000, y=G, facing=-1, expr=CALM), holding={"prop": "soccer_ball", "hand": "F", "props": {"r": 24}}),
               prop("tv_camera", 1, k(0, x=1010, y=180, rot=30), k(d, x=1005, y=260, rot=32, ease="linear"))]))
    P.seq(E(90) + 0.4, lambda d: dict(scene="stadium", line=V[90], grade="slowmo", lb=2.35, cam=push(960, 540, 1.0, 1.05, dur=d), ovs=[ov("clock", 0, None, **{"from": 0.5, "decimals": 1, "comma": True, "x": 960, "y": 470})]))
    P.seq(E(91) + 0.3, lambda d: dict(scene="stadium", line=V[91], lb=2.35, cam=push(640, 470, 2.2, 2.4, dur=d), els=[actor("keeper", 1, k(0, pose="keeper_ready", x=640, y=G, facing=1, expr=FOCUS), k(d * 0.5, facing=-1, expr={"eyes": "wide", "mouth": "flat"}))]))
    P.seq(E(92) + 0.2, lambda d: dict(scene="bokeh", line=V[92], grade="slowmo", lb=2.35, sp={"c1": "#151a33", "c2": "#2c3a5a"}, cam=push(960, 540, 1.0, 1.15, dur=d), els=[prop("soccer_ball", 1, k(0, x=900, y=560, scale=3.2), k(d, x=1000, y=540, scale=3.5), spin=2)]))
    P.seq(E(93) + 0.3, lambda d: dict(scene="stadium", line=V[93], grade="slowmo", lb=2.35, cam=push(1000, 640, 2.0, 2.15, dur=d),
          els=[actor("kid", 1, k(0, pose="stand", x=1000, y=G, facing=-1, expr={"eyes": "wide", "mouth": "o"})), prop("tv_camera", 1, k(0, x=1005, y=280, rot=32), k(d, x=1003, y=330, ease="linear"))]))
    t_save = S(94)
    P.seq(t_save, lambda d: dict(scene="stadium", line="(nghỉ: lao ra cứu)", lb=2.35, grade="slowmo", cam=pan(700, 1000, 640, 1.2, dur=d),
          els=[actor("keeper", 1, k(0, pose="keeper_ready", x=640, y=G, facing=1, expr=FOCUS), k(0.3, pose="dive", x=1000, y=760, rot=-80, ease="snap", expr=FOCUS), trail=3, noShadow=True),
               actor("kid", 1, k(0, pose="stand", x=1000, y=G, facing=-1, expr=SHOCK)), prop("tv_camera", 1, k(0, x=1005, y=330, rot=32), k(d * 0.6, x=1000, y=760, rot=50, ease="in"))]),
          lambda d: dict(scene="stadium", line="(nghỉ: camera vỡ)", tr="flash", lb=2.35, cam=cam((0, 1000, 640, 1.4, {"shake": 14}), (0.4, 1000, 640, 1.42, {"shake": 0}), (d, 1000, 640, 1.45)),
          els=[prop("tv_camera", 1, k(0, x=1040, y=830, rot=80)), actor("keeper", 1.02, k(0, pose="hug", x=1350, y=G, facing=-1, expr={"eyes": "closed", "mouth": "flat"})), actor("kid", 1.03, k(0, pose="hug", x=1430, y=G, facing=-1, expr=SHOCK))],
          ovs=[ov("speedlines", 0, 0.4, cx=1040, cy=780)]),
          lambda d: dict(scene="stadium", line="(nghỉ: bóng lăn vào lưới)", lb=2.35, cam=push(640, 700, 1.3, 1.36, dur=d), els=[prop("goal", 0.98, k(0, x=640, y=840)), prop("soccer_ball", 1, k(0, x=1100, y=830), k(d, x=640, y=800, ease="out"), spin=4)]),
          w=[1.2, 1, 1.4])
    P.seq(E(95) + 0.2, lambda d: dict(scene="stadium", line=V[94]["text"] + " / " + V[95]["text"], lb=2.35, cam=push(1380, 520, 1.8, 1.95, dur=d),
          els=[actor("keeper", 1, k(0, pose="hug", x=1350, y=G, facing=-1, expr=SAD)), actor("kid", 1.01, k(0, pose="hug", x=1430, y=G, facing=-1, expr={"eyes": "closed", "mouth": "frown"}))]))
    P.seq(E(96) + 0.6, lambda d: dict(scene="stadium", line=V[96], lb=2.35, cam=cam((0, 960, 380, 0.9), (d, 960, 360, 0.95)), ovs=[ov("label", 0.3, None, value="80.000", x=960, y=230, size=96, align="center")]))
    P.seq(E(97) + 0.2, lambda d: dict(scene="stadium", line=V[97], lb=[2.35, 2.0], cam=push(960, 360, 1.1, 1.2, dur=d), els=[prop("giant_screen", 0.9, k(0, x=960, y=620))]))
    P.seq(E(98) + 0.6, lambda d: dict(scene="stadium", line=V[98], sp={"cheer": True}, fx=["glow"], cam=push(960, 520, 1.0, 1.06, dur=d),
          els=[prop("crowd_row", 1.3, k(0, x=960, y=1090), n=34, cheer=True, color="#2a2a45"), prop("crowd_row", 1.6, k(0, x=900, y=1150), n=24, cheer=True, color="#1f1f35")]))
    P.seq(S(100), lambda d: dict(scene="stadium", line=V[99], fx=["godrays", "glow"], sp={"raysX": 960, "raysY": 300, "glowX": 960, "glowY": 500}, cam=push(960, 560, 1.3, 1.42, dur=d),
          els=[actor("keeper", 1, k(0, pose="hug", x=900, y=G, facing=1, expr={"eyes": "happy", "mouth": "smile"})), actor("kid", 1.01, k(0, pose="hug", x=990, y=G, facing=-1, expr=HAPPY)), actor("friend", 0.99, k(0, pose="run", x=1500, y=G, facing=-1, expr=GRIN), k(d * 0.6, pose="hug", x=1080))]))
    P.seq(E(101) + 0.3, lambda d: dict(scene="studio", line=V[100]["text"] + " / " + V[101]["text"], tr="fade", cam=push(960, 560, 1.0, 1.1, dur=d), note="news anchor reads two sentences",
          els=[actor("reporter", 1, k(0, pose="hands_front", x=1350, y=G, facing=-1, expr=CALM)), prop("news_desk", 1.02, k(0, x=1350, y=G))]))
    P.seq(S(104), lambda d: dict(scene="street", line=V[102]["text"] + " / " + V[103]["text"], sp={"time": "night"}, grade="night", fx=["glow"], cam=push(960, 620, 1.3, 1.4, dur=d), note="quiet two-shot on the stoop",
          els=[prop("stoop", 0.98, k(0, x=960, y=G)), actor("keeper", 1, k(0, pose="sit", x=880, y=800, facing=1, expr=CALM), holding={"prop": "soccer_ball", "hand": "F", "props": {"r": 26}}), actor("friend", 1, k(0, pose="sit+hands_front", x=1060, y=800, facing=-1, expr=HAPPY))]))

    # ================= HỒI 9 · MỞ VÒNG =================
    P.seq(E(104) + 0.8, lambda d: dict(scene="street", line=V[104], sp={"time": "night"}, grade="night", tr="fade", cam=pan(1200, 960, 600, 0.95, dur=d),
          els=[prop("stoop", 0.98, k(0, x=760, y=G)), actor("keeper", 1, k(0, pose="sit", x=700, y=800, facing=1, expr=CALM)),
               prop("car", 1.02, k(0, x=2600, y=G, scale=1.0, opacity=1), k(d * 0.8, x=1300, ease="out"), lights=True, flip=True, color="#141218")]))
    P.seq(E(105) + 0.1, lambda d: dict(scene="street", line=V[105], sp={"time": "night"}, grade="night", cam=push(1250, 470, 2.1, 2.25, dur=d), els=[actor("mib", 1, k(0, pose="stand", x=1250, y=G, facing=-1, expr={"eyes": "dot", "mouth": "flat"}))]))
    P.seq(E(106) + 0.2, lambda d: dict(scene="street", line=V[106], sp={"time": "night"}, grade="night", cam=push(1000, 560, 1.5, 1.6, dur=d),
          els=[actor("mib", 1, k(0, pose="stand", x=1250, y=G, facing=-1, expr={"eyes": "dot", "mouth": "smirk"}), k(d * 0.4, pose="hold_out")), actor("keeper", 1, k(0, pose="hold_both", x=820, y=G, facing=1, expr=CALM), holding={"prop": "soccer_ball", "hand": "F", "props": {"r": 26}})]))
    P.seq(E(107) + 0.1, lambda d: dict(scene="street", line=V[107], sp={"time": "night"}, grade="night", cam=push(820, 480, 2.1, 2.25, dur=d), els=[actor("keeper", 1, k(0, pose="hold_both", x=820, y=G, facing=1, expr=OPEN), holding={"prop": "soccer_ball", "hand": "F", "props": {"r": 26}})]))
    P.seq(E(108) + 0.2, lambda d: dict(scene="street", line=V[108], sp={"time": "night"}, grade="night", cam=push(1300, 600, 1.4, 1.5, dur=d),
          els=[prop("car", 0.98, k(0, x=1650, y=G), lights=True, flip=True, color="#141218"), actor("mib", 1, k(0, pose="point", x=1250, y=G, facing=1, expr=SMIRK))]))
    P.seq(E(109) + 1.0, lambda d: dict(scene="street", line=V[109], sp={"time": "night"}, grade="night", cam=push(960, 470, 2.4, 3.2, dur=d, ease="in"), els=[actor("keeper", 1, k(0, pose="stand", x=960, y=G, facing=0, expr=BRAIN), k(d * 0.5, expr={"eyes": "focus", "mouth": "smirk", "brain": True}))]))

    # ================= HỒI 10 · CTA =================
    lineup = ["walker", "friend", "coach", "sci", "keeper", "kid", "boxer", "ref", "mib"]
    end = E(113) + 2.5
    P.seq(end, lambda d: dict(scene="void", line=" / ".join(V[i]["text"] for i in range(110, 114)), tr="fade", cam=push(960, 560, 1.0, 1.05, dur=d), note="end card holds the whole CTA",
          els=[actor(c, 1, k(0, pose="cheer" if c in ("keeper", "kid") else "stand_relaxed", x=320 + j * 160, y=900, facing=0, scale=0.55, expr=GRIN if c != "mib" else SMIRK)) for j, c in enumerate(lineup)],
          ovs=[ov("cta", 0.2, None, text="Bạn sẽ thống trị môn thể thao nào?", hi="Bạn", icons=["🏓", "⚾", "🥊", "⚽"], button="Đăng ký")]))
