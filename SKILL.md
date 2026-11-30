---
name: stickman-whatif
description: Dựng trọn một video hoạt hình người que ngang 16:9 kiểu kênh "What If" (Ifverse) từ kịch bản tiếng Việt HOẶC tiếng Anh dài 3–10 phút, 100% bằng code Remotion (không dùng AI sinh hình). Người que đen viền sáng đào, nhân vật chính hoodie đỏ, nhân vật phụ nhận diện bằng mũ/phụ kiện màu, bối cảnh vector nhiều lớp có gradient và đổ bóng, camera 2.5D đẩy/lùi/lia + mờ hậu cảnh, slow-mo, nhãn số font Montserrat, đồng hồ/biểu đồ/bảng điểm, viền đen điện ảnh. Một giọng đọc duy nhất cho cả video (ElevenLabs API hoặc OmniVoice chạy máy), Whisper nghe lại từng câu để chặn sai phát âm, sai ngắt nghỉ, giọng lơ lớ. SFX theo luật L1–L23, nhạc Kevin MacLeod. Dùng khi người dùng gửi kịch bản và nói "làm video người que", "stickman what if", "làm video điều gì sẽ xảy ra nếu", "what if video", hoặc gọi /stickman-whatif. Cũng dùng để sửa/render lại một hồi, hoặc lồng tiếng một video đã dựng sang ngôn ngữ khác.
---

# Stickman What-If: kịch bản → video hoàn chỉnh

`$K` = thư mục skill này. `$P` = thư mục dự án (hỏi người dùng nếu chưa rõ; mặc định cạnh nơi họ để kịch bản, tên ngắn không dấu).
Người dùng cài đặt theo `HUONG-DAN.md`. AI đọc trước khi làm: `references/style-bible.md` (phân tích video mẫu), `references/shot-grammar.md` (luật chuyển câu → cảnh), `references/sound-effects-guide.md` (luật SFX L1–L23). Ví dụ trọn bộ: `examples/` (kịch bản, shot list, `shots_full.py` + `acts.py` của video "phản xạ nhanh gấp 10 lần").

## Nguyên tắc cứng
1. **Hình đi theo nội dung.** Mỗi câu thoại và mỗi `[pause]` có cảnh riêng, minh hoạ đúng điều câu đó nói (ai, làm gì, ở đâu, con số nào). Thiếu bối cảnh/đạo cụ/tư thế thì vẽ mới, không lấy thứ gần giống.
2. **Một giọng cho cả video.** Mọi vai (dẫn chuyện, nhân vật phụ) cùng một giọng; mã vai trong `script.txt` chỉ để biết ai đang nói trên hình.
3. **Giọng phải đạt QC.** Không bàn giao câu nào còn bị `check_voice.py` gắn BAD mà không nói rõ cho người dùng. Không bao giờ báo "chuẩn 100%" khi còn câu bị gắn cờ.
4. **Chữ trên hình cùng ngôn ngữ với kịch bản**, font Montserrat (đã nhúng trong template), không vẽ chữ bằng path.
5. **Giữ nguyên lời người dùng.** Chỉ tách câu, viết số thành chữ, gán vai.

## B0 · Kiểm tra máy + tạo dự án
- Ngôn ngữ: kịch bản tiếng Việt → `vi`, tiếng Anh → `en`.
- Engine giọng: có `ELEVENLABS_API_KEY` (biến môi trường hoặc `.env` trong `$P`) → `elevenlabs`; không có mà có `OMNIVOICE_PY` → `omnivoice`; không có cả hai → dừng, chỉ người dùng mục "Giọng đọc" trong `HUONG-DAN.md`.
```bash
python "$K/scripts/new_project.py" "$P" --lang vi --engine elevenlabs
```
ElevenLabs: điền `voice_id` vào `$P/public/voice/voice.json` (người dùng cho; chưa có thì gợi ý họ chọn một giọng sẵn có trong thư viện ElevenLabs, giọng nam trầm, nghe thử đúng ngôn ngữ). OmniVoice: để trống `ref`, `tts.py` tự thiết kế một giọng tham chiếu `ref.wav` theo `instruct` rồi clone giọng đó cho mọi câu. Người dùng có file giọng mẫu hợp pháp của chính họ → đặt vào `public/voice/`, ghi `ref` + `ref_text` (lời đọc chính xác của file).

## B1 · Kịch bản → `$P/public/voice/script.txt`
- Dòng `MÃ | lời`. Vai: `N` dẫn chuyện, `H` nhân vật chính, mã khác cho nhân vật phụ có lời trong ngoặc kép. Dòng `# ...` là ghi chú, `[pause X]` là quãng hình không lời.
- **Ngắt nghỉ đúng chỗ:** mỗi dòng là một cụm ý trọn (≤ ~14 chữ), chỉ cắt dòng tại dấu câu hoặc ranh giới cụm; không bao giờ cắt giữa cụm danh từ/động từ ("cú sút | phạt đền" là sai). Dấu phẩy, "...", chấm đặt đúng chỗ người thật sẽ thở; cú chốt 1–3 chữ tách thành dòng riêng nhưng **phải là một vế đọc được tự nhiên** (vế quá ngắn kiểu "tóm gọn." hay bị đọc lệch thanh: nếu QC bắt lỗi thì gộp vào dòng trước, giữ nguyên chữ).
- Số viết thành chữ theo ngôn ngữ ("30 cm" → "ba mươi xen ti mét" / "thirty centimeters"; "21-0" → "hai mốt không" / "twenty-one to zero").
- Từ nước ngoài trong câu tiếng Việt (World Cup, game, Like) giữ nguyên chữ; nếu QC báo đọc sai, thêm cách đọc vào `public/voice/lexicon.json` (`{"Like": "Lai"}`): chỉ áp vào đầu vào TTS, chữ trên hình và phụ đề không đổi.
- `[pause X]` sau pha hình cần thở: sau cú chốt hành động 2,5–3,5 s, sau phản ứng 1–2 s, cao trào lựa chọn 8–10 s. Đích: lời chiếm ~50% thời lượng (mẫu 48%).

## B2 · Giọng đọc + QC (chạy nền ngay, song song với B3–B5)
```bash
# ElevenLabs: python ;  OmniVoice: "$OMNIVOICE_PY" (CPU ~6–8 phút cho mỗi phút giọng)
python "$K/scripts/tts.py" --dir "$P/public/voice"
python "$K/scripts/voice_qc.py" --dir "$P/public/voice"
python "$K/scripts/build_voice.py" --dir "$P/public/voice"
```
`voice_qc.py` cho Whisper nghe lại từng câu và gắn BAD khi: sai/thiếu chữ (kể cả từ tiếng Anh trong câu Việt), giọng nghe ra ngôn ngữ khác hoặc không chắc (lơ lớ), chữ bị nuốt, nghỉ giữa chỗ không có dấu câu hoặc không nghỉ ở "..."/chấm, tốc độ lệch hẳn các câu khác. Câu BAD được đọc lại bằng take mới, từ vòng 3 đọc chậm hơn 5%.
Câu vẫn BAD sau các vòng, xử lý theo thứ tự: (1) thêm cách đọc vào `lexicon.json` cho đúng chữ bị sai, (2) gộp vế quá ngắn vào dòng kề, (3) dòng tiếng Việt bị lẫn giọng: thêm dấu câu cho rõ nhịp, (4) chạy lại `voice_qc.py --only <id>`. Còn sót thì ghi vào bàn giao kèm mốc thời gian để người dùng nghe lại.
Trong lúc chờ giọng: `build_voice.py --dir ... --estimate 14 --out "$P/out/lines_est.json"` cho timeline ước lượng để viết cảnh trước (`python shots.py out/lines_est.json`).

## B3 · Shot list chi tiết → `$P/shotlist.md`
Theo `references/shot-grammar.md` mục 1, cho TỪNG dòng thoại và từng `[pause]`: cỡ cảnh, góc, chuyển động máy, bối cảnh, tư thế + biểu cảm từng nhân vật, đạo cụ, lớp phủ (mọi con số được đọc lên đều thành nhãn), màu/grade, chuyển cảnh, SFX kèm mã luật, nhạc mỗi hồi. Cuối file liệt kê **bối cảnh / đạo cụ / tư thế còn thiếu** trong thư viện. Gửi người dùng bản tóm tắt theo hồi rồi làm tiếp, không chờ duyệt.

## B4 · Bổ sung thư viện hình
Vẽ mọi thứ còn thiếu vào `$P/src/scenes.tsx`, `props.tsx`, `poses.ts` (quy cách chi tiết, gradient, đổ bóng ở `shot-grammar.md` mục 7).

## B5 · Code từng hồi → `$P/shots.py` → `public/plan.json`
Theo mẫu `examples/shots_full.py` + `examples/acts.py` (API trong docstring `whatif.py`; `P.seq(t_end, *makers, w=...)` chia một quãng thoại cho nhiều cảnh). Mọi mốc thời gian neo vào `V.start(i)` / `V.end(i)`, không gõ số giây tuyệt đối. Sau MỖI hồi:
```bash
python shots.py
python "$K/scripts/lint_plan.py" --project "$P"     # 0 ERROR mới đi tiếp
python "$K/scripts/preview.py" --project "$P" --shots <id các cảnh mới>   # rồi Read out/preview*.jpg
```
Soi ảnh preview với checklist bên dưới, sửa đến khi đạt rồi mới sang hồi sau.

## B6 · Âm thanh
```bash
python "$K/scripts/fetch_sfx.py" --out "$P/public/sfx" whoosh="whoosh" pop="pop" ding="ding" ...
python "$K/scripts/fetch_music.py" --out "$P/public/music" act1="Inspired" sports="Heroic Age" ...
```
Nguồn SFX: myinstants trước (thử `--pick 2` khi kết quả sai nội dung), ElevenLabs Sound Effects sau. Đọc tên file nguồn trước khi dùng, myinstants hay trả nhầm bài hát. Ghi SFX vào `shots.py` qua `P.sfx(mã_luật, file, giây, vol, "sự kiện trên hình")`; mỗi SFX phải trỏ về một sự kiện trong bảng L1–L23, điểm cắt thường im.

## B7 · Render (giọng đã qua QC, `build_voice.py` + `shots.py` chạy lại với giọng thật)
```bash
cd "$P" && npx remotion render src/index.ts WhatIf out/draft.mp4 --timeout=120000
ffmpeg -i out/draft.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy out/final.mp4
```
Ổ C đầy thì đặt `TEMP`/`TMP` sang ổ khác trước khi render. Lỗi "Timed out ... connect to the browser" là Chrome khởi động chậm (thường do máy đang bận), chạy lại là được. Render xong: tạo contact sheet (`ffmpeg -i out/final.mp4 -vf "fps=1/8,scale=384:-1,tile=6x8" -frames:v 1 out/final_sheet.jpg`) và soi.

## B8 · Lồng tiếng sang ngôn ngữ khác (không render lại hình)
1. Dịch `public/voice/script.txt` sang `public/voice_<lang>/script.txt`: **đúng số dòng, đúng thứ tự**, mỗi dòng không dài hơn dòng gốc (xem độ dài từng khe bằng `voiceClips` trong `plan.json`).
2. Chép `voice.json` sang thư mục mới, đổi `language` (OmniVoice: xoá `ref`/`ref_text` để thiết kế giọng mới đúng ngôn ngữ). Chạy `tts.py` + `voice_qc.py` cho thư mục đó.
3. `python "$K/scripts/dub_mix.py" --project "$P" --voice public/voice_<lang> --video out/final.mp4 --out out/final_<lang>.mp4`: đặt mỗi câu đúng chỗ câu gốc, tự tăng tốc tối đa 1,35× khi dài hơn khe (in OVERRUN nếu vẫn tràn → rút gọn câu dịch rồi chạy lại), trộn lại nhạc + ducking + SFX như Remotion, giữ nguyên hình.
Chữ trên hình vẫn là ngôn ngữ gốc; muốn đổi chữ thì phải sửa `shots.py` và render lại.

## Checklist QC (mỗi preview và bản render)
- [ ] Không cảnh nào đứng máy; trung bình ~2,3 s/cảnh.
- [ ] Mỗi con số đọc lên đều có nhãn trên hình đúng lúc.
- [ ] Mỗi cú chốt có cận cảnh/slow-mo; mỗi kỳ tích có cảnh phản ứng của nhân vật phụ.
- [ ] Nhân vật đúng phụ kiện màu suốt video; chỉ nhân vật chính mặc đỏ.
- [ ] Đồ vật cầm tay bám đúng bàn tay; chữ trên đồ vật cầm tay không bị lật ngược.
- [ ] Không lộ mép bối cảnh khi lùi máy / lia máy; không cắt mất đầu nhân vật.
- [ ] Chữ soi ở độ phân giải gốc: đủ dấu, không vạch lạ, không bị viền che.
- [ ] Không mảng lớn nào phẳng một màu: có gradient, đổ bóng, quầng sáng.
- [ ] Viền điện ảnh 2:1; cao trào siết 2,35.
- [ ] Giọng: `voice_qc.py` báo "every line passes", hoặc các câu còn cờ đã ghi vào bàn giao.

## Bàn giao
Đường dẫn `out/final.mp4` (và `final_<lang>.mp4` nếu có), các câu giọng còn bị gắn cờ kèm mốc thời gian, danh sách SFX (mốc thời gian + mã luật + sự kiện), dòng credit nhạc Kevin MacLeod (CC BY 4.0, phải đưa vào mô tả video), nếu dùng ElevenLabs gói Free thì nhắc điều kiện ghi nguồn và không dùng thương mại, các cảnh còn WARN của linter kèm lý do.
