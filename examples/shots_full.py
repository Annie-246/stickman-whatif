"""Full video per shotlist.md: Act 1 here, Acts 2-10 in acts.py. Run: python shots.py -> public/plan.json"""
import sys
sys.path.insert(0, ".")
from whatif import *

V = Voice(sys.argv[1] if len(sys.argv) > 1 else "public/voice/lines.json")  # argv: estimated timeline for dry runs
import acts

C = {
    "hero": {"hoodie": "#d8312b"},
    "friend": {"cap": "#f2c230"},
    **acts.CHARS,
}
P = Plan(C)

S = V.start
E = V.end

# Table setup shared by the cafe shots: table at x=960, hero left, friend right.
def cafe_set(hero_keys, friend_keys, cup=True, hero_hold=None):
    els = [
        prop("chair", 0.97, k(0, x=760, y=880)),
        prop("chair", 0.97, k(0, x=1160, y=880)),
        prop("table_round", 1.0, k(0, x=960, y=880)),
        actor("hero", 1.0, *hero_keys),
        actor("friend", 1.0, *friend_keys),
    ]
    if cup:
        els.append(prop("cup", 1.01, k(0, x=930, y=732, scale=0.55)))
    return els

SIT_HERO = dict(x=800, y=880, facing=1)
SIT_FRIEND = dict(x=1120, y=880, facing=-1)

# 1 establishing wide, slow pull-back, sunset
t1 = S(0)
P.shot("cafe", t1, line="(mở cảnh)", cam=push(960, 600, 0.72, 0.66, dur=t1), fx=["godrays", "glow"], sp={"raysX": 960, "raysY": 120, "glowX": 960, "glowY": 300},
       els=cafe_set([k(0, pose="sit", **SIT_HERO, expr={"eyes": "happy", "mouth": "smile"})], [k(0, pose="sit_lean", **SIT_FRIEND, expr={"eyes": "dot", "mouth": "grin"})]))

# 2 ECU: fly lands on the steaming cup, then takes off
d = E(0) + 0.15 - P.t
P.shot("bokeh", d, line=V[0], cam=push(960, 620, 1.0, 1.1, dur=d), sp={"c1": "#3b2a55", "c2": "#d0866a"},
       els=[prop("cup", 1.0, k(0, x=960, y=1000, scale=2.6)),
            prop("fly", 1.0, k(0, x=1500, y=360, scale=1.3, rot=-10), k(0.5, x=1010, y=780, rot=0, ease="out"), k(d - 0.45, x=1010, y=780), k(d, x=600, y=420, ease="in"))])

# 3 CU hero; fly zips past in the blurred foreground, eyes track it
d = E(1) + 0.1 - P.t
P.shot("cafe", d, line=V[1], cam=push(830, 560, 2.0, 2.15, dur=d), sp={"blur": 7},
       els=[actor("hero", 1.0, k(0, pose="sit", **SIT_HERO, expr={"eyes": "happy", "mouth": "smile"}), k(d * 0.45, expr={"eyes": "side", "mouth": "flat"})),
            prop("fly", 1.6, k(0, x=420, y=520, scale=1.2), k(d * 0.7, x=1250, y=470, ease="inOut"))])

# 4 insert: hand snaps up and closes on the fly, slow-mo, speed lines at the catch
d = E(2) + 0.9 - P.t
tc = max(0.35, E(2) - 0.2 - P.t)  # the fist closes on the word "gọn"
P.shot("street", d, line=V[2], cam=cam((0, 960, 520, 2.3, {"focus": 1}), (tc, 975, 480, 2.45, {"ease": "out", "shake": 0}), (tc + 0.05, 975, 480, 2.5, {"shake": 9}), (tc + 0.3, 975, 480, 2.55, {"shake": 0})),
       grade="slowmo", sp={"time": "dusk", "blur": 8},
       els=[actor("hero", 1.0, k(0, pose="stand_relaxed", x=960, y=880, facing=1, expr={"eyes": "focus", "mouth": "flat"}), k(tc, pose="reach_up", ease="snap")),
            prop("fly", 1.0, k(0, x=1300, y=360, scale=0.9), k(tc, x=1010, y=430, opacity=1), k(tc + 0.04, opacity=0))],
       ovs=[ov("speedlines", tc, tc + 0.35, cx=1000, cy=440)])

# 5 two-shot relief: hero lets the fly go, friend stunned
d = S(3) - P.t
P.shot("cafe", d, line="(nghỉ: thả ruồi)", cam=push(960, 650, 1.25, 1.33, dur=d), tr="flash",
       els=cafe_set([k(0, pose="sit", **SIT_HERO, expr={"eyes": "happy", "mouth": "smirk"}), k(0.6, pose="sit_lean")],
                    [k(0, pose="sit", **SIT_FRIEND, expr={"eyes": "shock", "mouth": "o"})])
       + [prop("fly", 1.05, k(0, x=900, y=650, scale=0.5, opacity=0), k(0.7, opacity=1), k(d, x=1500, y=300))])

# 6 friend's elbow knocks the cup; it slides off the table edge
d = E(3) + 0.1 - P.t
tk = d * 0.55
P.shot("cafe", d, line=V[3], cam=pan(1000, 1080, 700, z=1.7, dur=d),
       els=[prop("chair", 0.97, k(0, x=1160, y=880)),
            prop("table_round", 1.0, k(0, x=960, y=880)),
            actor("friend", 1.0, k(0, pose="sit", **SIT_FRIEND, expr={"eyes": "dot", "mouth": "grin"}), k(tk - 0.2, pose="sit_desk", ease="out"), k(tk + 0.3, pose="sit", expr={"eyes": "shock", "mouth": "o"})),
            prop("cup", 1.01, k(0, x=1000, y=732, scale=0.55), k(tk, x=1040, y=732), k(tk + 0.35, x=1100, y=735, rot=25, ease="in"), k(d, x=1130, y=780, rot=55, ease="in"))])

# 7 ECU: cup hangs mid-air, slow-mo
d = E(4) + 0.3 - P.t
P.shot("bokeh", d, line=V[4], cam=push(960, 560, 1.0, 1.12, dur=d), grade="slowmo", sp={"c1": "#2a2140", "c2": "#a36a5c"},
       els=[prop("cup", 1.0, k(0, x=960, y=640, scale=2.2, rot=40), k(d, y=700, rot=62, ease="linear"))])

# 8 the hand is already waiting below; cup lands into it
d = E(5) + 1.0 - P.t
tl = max(0.6, E(5) - 0.3 - P.t)
P.shot("cafe", d, line=V[5], cam=push(1060, 690, 1.55, 1.65, dur=d), grade="slowmo",
       els=[prop("chair", 0.97, k(0, x=760, y=880)),
            prop("table_round", 0.99, k(0, x=1000, y=880)),
            actor("hero", 1.0, k(0, pose="sit_reach_low", x=800, y=880, facing=1, expr={"eyes": "focus", "mouth": "flat"})),
            prop("cup", 1.02, k(0, x=1090, y=430, scale=0.55, rot=60), k(tl * 0.7, x=1040, y=620, rot=20, ease="in"), k(tl, x=960, y=740, rot=0, ease="out"), attach=hand(2, "F", tl, blend=0.25, dy=-8))])

# 9 hero places the cup back on the table, pleased
d = S(6) - P.t
P.shot("cafe", d, line="(nghỉ: đặt ly)", cam=push(900, 640, 1.35, 1.42, dur=d), tr="flash",
       els=cafe_set([k(0, pose="sit+hold_out", **SIT_HERO, expr={"eyes": "happy", "mouth": "smile"}), k(d * 0.6, pose="sit")],
                    [k(0, pose="shocked", **SIT_FRIEND, expr={"eyes": "shock", "mouth": "open"})], cup=False)
       + [prop("cup", 1.02, k(0, x=930, y=732, scale=0.55), k(d * 0.6, x=930, y=732), attach=hand(3, "F", 0, d * 0.55, dy=-6))])

# 10 CU friend over the hero's blurred shoulder, rack focus hero -> friend
d = E(6) + 0.6 - P.t
P.shot("cafe", d, line=V[6], cam=cam((0, 1110, 560, 2.0, {"focus": 1.7}), (0.5, 1110, 560, 2.05, {"focus": 1.0}), (d, 1115, 555, 2.15, {"focus": 1.0})),
       els=[actor("friend", 1.0, k(0, pose="shocked", **SIT_FRIEND, expr={"eyes": "shock", "mouth": "open", "sweat": True}), k(d * 0.5, pose="point")),
            actor("hero", 1.7, k(0, pose="sit", x=990, y=1000, facing=1, expr={"mouth": "none"}))])

# 11 hero sips coffee; stopwatch shows the normal 0.25 s
d = E(7) + 0.15 - P.t
P.shot("cafe", d, line=V[7], cam=push(820, 600, 1.6, 1.72, dur=d), fx=["glow"], sp={"glowX": 700, "glowY": 300},
       els=[prop("table_round", 1.0, k(0, x=960, y=880)),
            actor("hero", 1.0, k(0, pose="sit", **SIT_HERO, expr={"eyes": "happy", "mouth": "smile"}), k(0.4, pose="sit+hold_out"), k(d * 0.7, pose="sit+think", expr={"eyes": "closed", "mouth": "none"})),
            prop("cup", 1.02, k(0, x=930, y=732, scale=0.5), attach=hand(1, "F", 0.4, blend=0.3, dy=-6))],
       ovs=[ov("clock", 0.3, None, **{"from": 0.25, "decimals": 2, "comma": True})])

# 12-13 low-angle hero against the sun; clock counts 0,25 -> 0,02
d = E(9) + 0.35 - P.t
tm = S(9) - P.t
P.shot("street", d, line=V[8]["text"] + " / " + V[9]["text"], cam=push(960, 520, 1.55, 1.8, dur=d, ease="out"), fx=["godrays"], grade="warm",
       sp={"time": "dusk", "sunX": 960, "raysX": 960, "raysY": 360, "blur": 7},
       els=[actor("hero", 1.0, k(0, pose="stand", x=960, y=880, facing=0, expr={"eyes": "dot", "mouth": "flat"}), k(S(8) - P.t + 0.3, pose="hands_hips", expr={"eyes": "focus", "mouth": "smirk"}))],
       ovs=[ov("clock", 0, None, **{"from": 0.25, "to": 0.02, "at": F(tm + 0.6), "morph": 14, "decimals": 2, "comma": True})])

# 14 crane up and back over the street; title card
d = S(11) - 0.1 - P.t
tt = S(10) + 0.4 - P.t
P.shot("street", d, line=V[10], cam=cam((0, 960, 640, 1.0), (d, 960, 470, 0.72, {"ease": "out"})), fx=["godrays", "glow"], tr="fade",
       sp={"time": "dusk", "sunX": 960, "raysX": 960, "raysY": 560, "glowX": 960, "glowY": 560},
       els=[actor("hero", 1.0, k(0, pose="walk", x=880, y=880, facing=1, scale=0.55), k(d, x=1000)),
            actor("friend", 1.0, k(0, pose="walk", x=820, y=880, facing=1, scale=0.55), k(d, x=940)),
            prop("lamp_post", 1.0, k(0, x=520, y=880), on=True), prop("lamp_post", 1.0, k(0, x=1420, y=880), on=True),
            prop("tree", 1.0, k(0, x=260, y=880)), prop("tree", 1.0, k(0, x=1680, y=880))],
       note="title card holds for the full question + beat", ovs=[ov("title", tt, None, lines=["NẾU PHẢN XẠ CỦA BẠN", "NHANH GẤP 10 LẦN?"], sub="MỘT CÂU CHUYỆN NGƯỜI QUE", y=150)])


acts.acts(P, V)

# ---- audio ----
P.voice(V)
title_end = S(11) - 0.1
for src, a, b in [("music/act1.mp3", 0, title_end), ("music/science.mp3", title_end, S(21)), ("music/slowmo.mp3", S(21), S(30)),
                  ("music/game.mp3", S(30), S(36)), ("music/sports.mp3", S(36), S(63)), ("music/tension.mp3", S(63), S(71)),
                  ("music/sad.mp3", S(71), S(77)), ("music/final.mp3", S(77), S(91)), ("music/emotional.mp3", S(94), S(104)),
                  ("music/mystery.mp3", S(104), S(110)), ("music/act1.mp3", S(110), P.t)]:
    P.music(src, a, b, vol=0.2, fade_in=0.8, fade_out=1.0)

def sfx(rule, name, t, vol, note, dur=None):
    P.sfx(rule, f"sfx/{name}.mp3", t, vol, note, dur)

# Act 1
sfx("L20", "fly", S(0) - 0.2, 0.25, "ruồi vo ve bay tới ly", 1.6)
sfx("L1", "whoosh", S(1) + 0.6, 0.3, "ruồi vụt qua mặt")
sfx("L1", "slowmo", E(1) + 0.15, 0.35, "vào slow-mo tay vươn lên", 1.2)
sfx("L20", "catch", E(2) - 0.2, 0.55, "nắm tay tóm ruồi")
sfx("L1", "slowmo", S(4) - 0.1, 0.3, "ly lơ lửng slow-mo", 1.2)
sfx("L20", "catch", E(5) - 0.3, 0.4, "ly rơi vào tay")
sfx("L6", "pop", E(6) + 0.6 + 0.3, 0.35, "đồng hồ 0,25 s hiện")
sfx("L7", "ding", S(9) + 0.6 + 14 / 24, 0.4, "số chạm 0,02 s")
sfx("L4", "impact", S(10) + 0.4 + 8 / 24, 0.45, "tiêu đề lớn hiện", 2.5)
# Act 2
sfx("L1", "whoosh", title_end, 0.3, "lia vào phòng lab")
t = E(11) + 0.15; d = E(12) + 0.15 - t
for j, v in enumerate((0.3, 0.25, 0.2)):
    sfx("L6", "pop", t + 0.1 + j * d / 3, v, f"nhãn MẮT/NÃO/CƠ BẮP thứ {j + 1}")
sfx("L7", "ding", E(12) + 0.15 + 0.3, 0.35, "nhãn x10")
sfx("L6", "pop", E(13) + 0.15 + 0.3, 0.3, "nhãn x1")
sfx("L1", "whoosh", E(14) + 0.2, 0.25, "vào sơ đồ blueprint")
sfx("L6", "pop", E(16) + 0.15 + (E(17) + 0.3 - E(16) - 0.15) * 0.75, 0.3, "nhãn 30 cm")
sfx("L20", "catch", E(18) + 0.15 + 0.22, 0.45, "tay chụp thước")
sfx("L7", "ding", E(18) + 0.15 + 0.6, 0.35, "nhãn 3 mm")
# Act 3
sfx("L1", "slowmo", S(21), 0.3, "thế giới chuyển slow-mo", 1.5)
t = E(21) + 0.2; total = S(23) - t
sfx("L3", "riser", t + total * 1.4 / 2.4, 0.3, "não sáng trước cú bắt chậu hoa")
sfx("L20", "catch", S(23) + 0.25, 0.5, "bắt chậu hoa")
sfx("L20", "catch", S(24) + (E(24) + 0.3 - S(24)) * 0.5, 0.4, "tóm điện thoại")
sfx("L1", "whoosh", E(24) + 0.3 + (E(25) + 0.15 - E(24) - 0.3) * 0.4, 0.3, "bóng bay tới")
sfx("L20", "catch", E(25) + 0.15 + 0.22, 0.5, "đỡ bóng")
sfx("L20", "horn", S(27) + 0.3, 0.3, "xe vượt đèn đỏ bấm còi", 1.5)
sfx("L1", "whoosh", E(28) + 0.1 + 0.35, 0.45, "xe lao sát qua")
# Act 4
sfx("L1", "whoosh", S(30), 0.3, "lia vào phòng game")
sfx("L20", "laser", E(32) + 0.05, 0.35, "bắn trong game")
sfx("L2", "swipe", E(33) + 0.05, 0.3, "cắt nhanh di chuyển")
sfx("L7", "ding", E(34) + 0.3, 0.4, "CHIẾN THẮNG x30")
# Act 5
sfx("L1", "whoosh", S(36), 0.3, "vào chương thể thao")
sfx("L20", "pingpong", E(36) + 0.3 + 0.05, 0.35, "cú đập bóng bàn", 0.5)
sfx("L6", "pop", E(36) + 0.3 + (E(37) + 0.2 - E(36) - 0.3) * 0.35, 0.3, "nhãn 0,2 s")
sfx("L20", "pingpong", E(38) + 0.15 + 0.15, 0.35, "bạn đánh trả", 0.5)
t = E(39) + 0.1; d = (S(40) - t) / 3
for j in range(3):
    sfx("L2", "swipe", t + j * d, 0.25, f"cắt rally {j + 1}")
    sfx("L20", "pingpong", t + j * d + 0.1, 0.3, f"chạm bóng rally {j + 1}", 0.4)
sfx("L17", "tick", S(40) + 6 / 24, 0.3, "bảng điểm lật", 0.4)
sfx("L7", "ding", S(40) + 0.5, 0.35, "21-0")
sfx("L1", "whoosh", E(41) + 0.5, 0.3, "vào chương bóng chày")
sfx("L1", "whoosh", E(42) + 0.2 + (E(43) + 0.2 - E(42) - 0.2) * 0.35, 0.3, "cú ném bóng")
sfx("L1", "slowmo", E(44) + 0.2, 0.3, "bóng bay chậm", 1.2)
sfx("L20", "bat", S(46) + 0.15, 0.5, "vụt bóng")
sfx("L4", "impact", S(46) + 0.15, 0.3, "cú vụt bay khỏi sân", 1.5)
sfx("L21", "cheer", E(46) + 0.6, 0.25, "khán giả hò reo", 3.0)
sfx("L1", "whoosh", S(47), 0.3, "vào chương quyền Anh")
t = E(47) + 0.2; d = (S(49) - t) / 3
for j in range(3):
    sfx("L20", "punch", t + j * d + d * 0.3, 0.4, f"cú đấm hụt {j + 1}")
sfx("L21", "cheer", E(51) + 0.3, 0.25, "thắng quyền Anh", 3.0)
sfx("L1", "whoosh", S(52), 0.3, "vào chương bóng đá")
sfx("L6", "pop", E(52) + 0.2 + 0.2, 0.3, "nhãn 11 m")
sfx("L20", "catch", E(55) + 0.1 + 0.3, 0.5, "đổ người cản bóng")
sfx("L21", "gasp", E(56) + 0.8 + (E(57) + 0.2 - E(56) - 0.8) * 0.45, 0.35, "bóng vào góc chết")
t = E(57) + 0.2; d = (E(58) + 0.4 - t) / 2
for j in range(2):
    sfx("L20", "catch", t + j * d + 0.2, 0.45, f"cản phá {j + 1}")
sfx("L7", "ding", E(58) + 0.4 + 0.2, 0.35, "9/10")
sfx("L17", "tick", E(60) + 0.2 + 0.1, 0.25, "11 thẻ số 0 hiện", 1.0)
sfx("L4", "impact", E(61) + 0.4 + 0.3 + 8 / 24, 0.4, "BỨC TƯỜNG THÉP", 2.0)
sfx("L21", "cheer", E(61) + 0.4, 0.22, "cổ động viên tung hô", 3.0)
# Act 6
sfx("L1", "whoosh", S(63), 0.3, "lia vào phòng xét nghiệm")
sfx("L20", "gun", S(67) - 0.05, 0.45, "súng hiệu xuất phát", 1.2)
sfx("L11", "buzz", E(67) + 0.1 + 0.1, 0.35, "dấu PHẠM QUY")
sfx("L20", "whistle", E(67) + 0.3, 0.3, "trọng tài thổi còi", 1.2)
sfx("L6", "pop", E(68) + 0.3 + 0.2, 0.3, "biểu đồ hiện")
# Act 8
sfx("L4", "impact", S(77) + 0.3 + 8 / 24, 0.4, "CHUNG KẾT WORLD CUP", 2.0)
sfx("L21", "cheer", S(77), 0.2, "sân vận động", 3.0)
sfx("L17", "tick", E(77) + 0.3 + 0.3, 0.3, "bảng 0:0", 0.4)
for ln in (80, 81, 83):
    start = E(ln - 1) + (0.2 if ln == 80 else 0.1)
    sfx("L20", "catch", start + 0.2, 0.45, f"cản quả {ln - 79}")
sfx("L21", "gasp", E(81) + 0.1 + 0.3, 0.35, "bóng găm góc chết")
sfx("L16", "heartbeat", S(86), 0.35, "chạy đà cú sút quyết định", 6.0)
sfx("L1", "whoosh", E(87) + 0.2, 0.35, "dây cáp đứt")
t = E(93) + 0.3; total = S(94) - t
sfx("L1", "whoosh", t + 0.3, 0.4, "lao ra cứu cậu bé")
sfx("L5", "crash", t + total * 1.2 / 3.6, 0.5, "máy quay rơi vỡ")
sfx("L21", "clap", S(98), 0.3, "khán đài vỗ tay", 4.0)
# Act 10
sfx("L6", "pop", E(109) + 1.0 + 0.2 + 40 / 24, 0.35, "nút Đăng ký")
P.save("public/plan.json")
