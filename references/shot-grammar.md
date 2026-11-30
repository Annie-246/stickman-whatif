# Ngữ pháp cảnh: từ câu kịch bản → cảnh code

Đọc file này trước khi viết `shotlist.md` và `shots.py`. Mọi luật ở đây rút từ video mẫu (`style-bible.md`).

## 1. Bóc một câu thoại thành cảnh

Với MỖI dòng trong `script.txt`, trả lời 6 câu hỏi rồi mới ghi vào shot list:

1. **Câu này khoe điều gì người xem phải THẤY?** (hành động, con số, so sánh, cảm xúc). Vẽ đúng thứ đó, không vẽ "người đang nói".
2. **Có con số không?** → bắt buộc một lớp phủ (`label`, `clock`, `bars`, `flipscore`, `title`) hiện đúng lúc đọc số. Linter báo nếu thiếu.
3. **Có so sánh "người thường vs bạn" không?** → cảnh người thường dùng `ghost=True` (xám, mờ) hoặc `grade="ghost"`; cảnh "bạn" màu đầy đủ, ngay sau đó.
4. **Câu có kết bằng "..." hoặc cú chốt 1–3 chữ không?** → cắt cảnh ĐÚNG lúc vào cú chốt, cú chốt là cận cảnh/đặc tả hoặc khoảnh khắc slow-mo, sau đó nghỉ 1–2 s cho hình.
5. **Ai phản ứng?** Sau mỗi kỳ tích phải có 1 cảnh cận nhân vật phụ đổi biểu cảm (`shock` + `o`/`open`).
6. **Câu này ở bối cảnh mới?** → cảnh đầu tiên là toàn cảnh (establishing), rồi trung → cận → chèn chi tiết.

Số cảnh mỗi câu: câu ≤ 1,5 s → 1 cảnh; 1,5–4 s → 1–2 cảnh; > 4 s → 2–3 cảnh. Mỗi `[pause]` ≥ 2 s → ít nhất 1 cảnh hành động không lời. Đích: trung bình 2,3 s/cảnh, không cảnh nào > 5 s trừ title card (ghi `note=`).

## 2. Công thức cảnh (cỡ cảnh + máy) — dùng helper trong `whatif.py`

| Ý đồ | Cách code |
|---|---|
| Toàn cảnh mở bối cảnh | `push(960, 600, 0.72, 0.66)` (lùi chậm), `fx=["godrays","glow"]` |
| Trung cảnh 2 người | `push(960, 650, 1.25, 1.33)` |
| Cận mặt | zoom 2.0–2.2 vào đầu: đầu người đứng ở y ≈ 880−390, ngồi ở y ≈ 880−314 |
| Đặc tả đồ vật | scene `bokeh` + prop `scale` 2–2.6, `push(...,1.0,1.1)` |
| Chèn tay (insert) | zoom 2.3–2.6 vào vị trí bàn tay; rung (`shake` 8–10) đúng frame va chạm |
| Qua vai (OTS) | nhân vật tiền cảnh `p=1.7`, `y≈1000`; camera `focus` 1.7 → 1.0 trong 0,5 s (rack focus) |
| Góc thấp anh hùng | `facing=0`, camera y thấp hơn ngực, `grade="warm"`, `fx=["godrays"]`, `raysY` sau đầu |
| Cẩu lùi + tiêu đề | `cam((0,960,640,1.0),(d,960,470,0.72,{"ease":"out"}))` + overlay `title` |
| Góc trên xuống / sơ đồ | scene `blueprint` hoặc bối cảnh vẽ góc trên (thêm scene mới) |
| Va chạm mạnh | overlay `speedlines` 0,3 s + `tr="flash"` ở cảnh sau |

Không bao giờ để máy đứng yên (linter ERROR). Đẩy nhẹ 5–10% zoom là đủ.

## 3. Diễn xuất nhân vật

- Tư thế lấy từ `src/poses.ts`; ghép thân dưới + thân trên bằng `"sit+hold_out"`. `walk`/`run` là chu kỳ tự động.
- Hành động nhanh (chụp, đấm, né): key tư thế đích với `ease="snap"`; thêm 2–3 frame "chuẩn bị" ngược chiều trước đó nếu cảnh đủ dài.
- Tốc độ siêu nhanh: `trail=2..3` (bóng lưu ảnh) + `grade="slowmo"` cho thế giới xung quanh.
- Đổi biểu cảm theo nhịp câu (key `expr` tại giây đó). Chớp mắt và thở là tự động.
- Đồ vật nằm trong tay: `attach=hand(i, "F", t_from, t_to)` — `i` là chỉ số nhân vật trong `els`. Không đoán toạ độ bàn tay.
- Nhân vật mỗi người một phụ kiện màu cố định trong `characters` (hoodie đỏ = nhân vật chính, không ai khác dùng đỏ).

## 4. Màu, ánh sáng, khung

- Mặc định hoàng hôn (`time: "dusk"`); đêm `night`; slow-mo `grade="slowmo"`; hồi tưởng/bản tin `sepia`; người thường `ghost`.
- `fx`: `godrays` (tia nắng), `glow` (quầng ấm, đặt `glowX/glowY` ở nguồn sáng), `dust` (bụi bay trong nắng).
- Viền đen điện ảnh 2:1 luôn có; cao trào dùng `lb=[2.0, 2.35]` để siết dần.
- Chuyển cảnh: mặc định cắt cứng; `tr="flash"` sau va chạm; `tr="fade"` vào tiêu đề/chương mới; `tr="dip"` (trắng ấm) cho hồi tưởng; `tr="whip"` khi đổi bối cảnh nhanh.

## 5. Lớp phủ

| Overlay | Dùng khi | Tham số chính |
|---|---|---|
| `label` | con số / so sánh 2 dòng | `rows=[{"k":"NGƯỜI THƯỜNG:","v":"30 cm","c":"#f6ead8"},{"k":"BẠN:","v":"3 mm"}]`, `x,y,size` |
| `clock` | thời gian phản xạ, đếm giây | `from`, `to`, `at` (frame bắt đầu chạy số), `decimals`, `comma=True` |
| `title` | tên video / tên chương | `lines=[dòng nhỏ, dòng lớn]`, `sub` |
| `bars` | biểu đồ so sánh nhiều người | `title`, `bars=[{label,v,hi,text}]`, `threshold` |
| `flipscore` | bảng điểm lật | `a`, `b`, `flipB`, `fromB` |
| `magnifier` | kính lúp phóng chi tiết | `x,y,r,markY` |
| `viewfinder` | khung ngắm camera truyền hình | `tc` |
| `speedlines` | khoảnh khắc va chạm | `cx,cy` |
| `rings` | khoảnh khắc lựa chọn/tập trung | `cx,cy` |
| `flash` | chớp sáng | `color, peak` |
| `cta` | thẻ kết | `text`, `hi`, `icons`, `button` |

Chữ trên hình viết tiếng Việt có dấu, in hoa cho nhãn và tiêu đề; số thập phân dùng dấu phẩy.

## 6. Âm thanh

- SFX: chỉ đặt khi có sự kiện trên hình, mã luật theo `<author-docs, not included>/am-thanh/sound-effects-guide.md`. Bảng ánh xạ cho thể loại này nằm ở `style-bible.md` mục 4. Pha lời thoại thưa SFX, pha hành động dày (đích ~11/phút toàn video).
- Nhạc: mỗi hồi một bài đúng tâm trạng (`fetch_music.py` có gợi ý), `vol` 0.18–0.25, tự ducking dưới giọng. Cao trào lựa chọn: tắt nhạc (L15) đúng câu chốt.

## 7. Thiếu thư viện thì vẽ thêm, không lấy gần đúng

Shot list cần bối cảnh/đạo cụ/tư thế chưa có → thêm vào `src/scenes.tsx` / `src/props.tsx` / `src/poses.ts` của dự án TRƯỚC khi viết `shots.py`:
- Bối cảnh: nhiều lớp `p` (0 trời, 0.2–0.35 xa, 0.5–0.6 giữa, 1 mặt đất, >1 tiền cảnh), mặt đất kéo xuống ≥ 900 px dưới y=880, chỉ dùng bảng màu `PALETTE`.
- Đạo cụ: gốc toạ độ ở đáy (vật đặt trên đất) hoặc tâm (vật nhỏ), viền `RIM` 2–3 px, chi tiết đủ để nhận ra ở cận cảnh.
- **Độ chi tiết tối thiểu** (hình phẳng một màu là lỗi): mọi mảng lớn (tường, mái hiên, mặt bàn, áo, ly) tô màu nền rồi phủ thêm lớp gradient dùng chung trong `src/defs.tsx` (`shadeV` tối dần xuống, `lightTop`/`lightLeft` ánh hoàng hôn, `cyl` khối tròn, `awning`, `tableTop`); cửa sổ dùng component `Window` (quầng sáng, khung, bóng người/đèn bên trong, ánh kính, bậu); dưới nguồn sáng có vũng sáng `pool`; chân vật có bóng tiếp đất `ao`; giữa lớp xa và lớp gần có dải sương màu chân trời.
- Thêm xong, chép bản tốt vào `template/` của skill để video sau dùng lại.

## 8. Chữ trên hình

- **Font cố định cho cả video:** Montserrat Black (tiêu đề, con số, nhãn) và Montserrat Bold (chữ nhỏ), file tĩnh trong `public/fonts/`. Thẻ kết dùng thêm Playfair Display ExtraBold Italic. Không đổi font giữa các cảnh, không dùng font biến thiên (variable).
- Chữ có viền dùng component `OutlinedText` (màu đặc + viền + bóng đổ). Chữ tự viết thêm cũng phải dùng font này.
- Khung chữ chừa chỗ cho dấu chồng (Ầ, Ấ, Ỗ…).
- QC chữ: cắt vùng chữ ở độ phân giải gốc rồi xem, không xem ở ảnh thu nhỏ.
