# Hướng dẫn dùng skill Stickman What-If

Skill này giúp Claude Code biến một kịch bản (tiếng Việt hoặc tiếng Anh, 3–10 phút) thành video hoạt hình người que 16:9 hoàn chỉnh: hình vẽ bằng code, giọng đọc, nhạc nền, hiệu ứng âm thanh. Bạn chỉ cần cài đặt một lần theo các bước dưới đây.

---

## 1. Cài đặt chung (bắt buộc)

| Phần mềm | Dùng để | Cách cài |
|---|---|---|
| Claude Code | chạy skill | https://claude.com/claude-code |
| Node.js 18 trở lên | dựng hình (Remotion) | https://nodejs.org (bản LTS) |
| Python 3.10 trở lên | các script xử lý giọng, âm thanh | https://python.org (Windows: tick "Add python.exe to PATH") |
| ffmpeg | ghép và chuẩn hoá âm thanh/video | Windows: `winget install ffmpeg` · macOS: `brew install ffmpeg` |

Sau đó mở Terminal (Windows: PowerShell) và cài thư viện kiểm tra giọng:

```bash
pip install faster-whisper numpy
```

Lần đầu kiểm tra giọng, máy sẽ tự tải mô hình nghe Whisper large-v3 (khoảng 3 GB).

**Cài skill:** chép nguyên thư mục `stickman-whatif` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`). Mở lại Claude Code là dùng được.

---

## 2. Giọng đọc: chọn 1 trong 2 cách

Cả hai cách đều dùng **một giọng duy nhất cho cả video** và đều được Claude kiểm tra lại từng câu (sai chữ, sai dấu, ngắt nghỉ sai chỗ, giọng lơ lớ) rồi tự đọc lại câu lỗi.

### Cách 1: ElevenLabs (dễ nhất, giọng đẹp, dùng credit miễn phí)

**Bước 1. Tạo tài khoản.** Vào https://elevenlabs.io, bấm **Sign up**, đăng ký bằng email hoặc Google. Gói Free không cần thẻ.

**Bước 2. Lấy API key.**
1. Vào https://elevenlabs.io/app/settings/api-keys (hoặc bấm avatar/tên tài khoản ở góc trái dưới, chọn **API Keys**).
2. Bấm **Create API Key**, đặt tên tuỳ ý (ví dụ `stickman`).
3. Ở phần quyền (permissions), bật **Text to Speech** và **Sound Effects**. Nếu thấy mục **Voices** thì bật quyền đọc (Read).
4. Bấm tạo, rồi **copy key ngay**. Key chỉ hiện một lần, có dạng `sk_...`.

**Bước 3. Lưu key vào máy** (làm một lần, dùng cho mọi video):
- Windows (PowerShell): `setx ELEVENLABS_API_KEY "sk_dán_key_vào_đây"`, rồi đóng và mở lại Terminal và Claude Code.
- macOS: thêm dòng `export ELEVENLABS_API_KEY="sk_..."` vào cuối file `~/.zshrc`, rồi mở lại Terminal.

Không gửi key cho ai và không dán key vào nơi công khai. Lộ key thì vào lại trang API Keys để xoá key cũ và tạo key mới.

**Bước 4. Chọn giọng và lấy Voice ID.**
1. Vào mục **Voices** trên ElevenLabs, nghe thử các giọng có sẵn. Nên chọn giọng nam trầm, kể chuyện, đọc được tiếng Việt (nếu kịch bản là tiếng Việt).
2. Bấm vào giọng đó, chọn **Copy voice ID** (một chuỗi khoảng 20 ký tự).
3. Gửi Voice ID cho Claude khi yêu cầu làm video, ví dụ "dùng giọng ElevenLabs voice id abc123...".

Với gói Free, nên chọn giọng mặc định (premade) của ElevenLabs. Một số giọng trong thư viện cộng đồng có thể yêu cầu gói trả phí khi gọi qua API. Nếu Claude báo lỗi quyền giọng, hãy đổi sang giọng mặc định.

**Credit miễn phí dùng được bao nhiêu?** Gói Free có khoảng 10.000 credit mỗi tháng, không cộng dồn sang tháng sau.
- Mô hình mặc định của skill là `eleven_v4`, chất lượng tốt nhất, tốn khoảng 1 credit cho mỗi ký tự.
- Muốn tiết kiệm gấp đôi, nhờ Claude đổi sang `eleven_v4_turbo`.
- Một video 6 phút có khoảng 3.500 ký tự lời, cộng thêm các lần đọc lại câu lỗi. Vậy một tháng Free đủ cho khoảng 2 video.

ElevenLabs hay thay đổi bảng giá, nên hãy xem lại con số mới nhất ở https://elevenlabs.io/pricing.

**Lưu ý bản quyền.** Gói Free **không cho dùng thương mại** và **bắt buộc ghi nguồn** ElevenLabs khi đăng (ví dụ ghi "Voice: elevenlabs.io" trong mô tả video). Muốn kiếm tiền từ video (bật kiếm tiền YouTube, làm cho khách hàng), hãy nâng lên gói trả phí (Starter trở lên).

### Cách 2: OmniVoice cài trên máy (miễn phí hoàn toàn, chạy offline)

Cách này không tốn credit và không giới hạn số video, nhưng chậm hơn: máy không có card đồ hoạ (chạy bằng CPU) cần khoảng 6–8 phút để đọc 1 phút giọng. Máy cần còn trống khoảng 10 GB và có từ 16 GB RAM.

**Bước 1. Tạo môi trường Python riêng cho OmniVoice** (ví dụ đặt ở ổ D, đổi đường dẫn tuỳ máy):

Windows (PowerShell):
```powershell
python -m venv D:\omnivoice-env
D:\omnivoice-env\Scripts\python.exe -m pip install --upgrade pip
D:\omnivoice-env\Scripts\python.exe -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
D:\omnivoice-env\Scripts\python.exe -m pip install omnivoice soundfile
```
macOS:
```bash
python3 -m venv ~/omnivoice-env
~/omnivoice-env/bin/pip install torch torchaudio omnivoice soundfile
```
Nếu `pip install omnivoice` báo không tìm thấy, thay bằng `pip install git+https://github.com/k2-fsa/OmniVoice`.

**Bước 2. Cho Claude biết chỗ cài** (làm một lần):
- Windows: `setx OMNIVOICE_PY "D:\omnivoice-env\Scripts\python.exe"`
- macOS: thêm `export OMNIVOICE_PY="$HOME/omnivoice-env/bin/python"` vào `~/.zshrc`

Đóng và mở lại Terminal và Claude Code.

**Bước 3 (không bắt buộc). Đưa thư mục tải mô hình sang ổ khác** nếu ổ C ít chỗ: `setx HF_HOME "D:\hf-cache"`. Lần chạy đầu, OmniVoice tự tải mô hình về đây.

**Giọng.** Lần đầu, Claude tự thiết kế một giọng mẫu (`ref.wav`, mặc định "nam, trung niên, trầm") rồi dùng đúng giọng đó cho mọi câu. Nghe file `ref.wav` trước. Không ưng thì bảo Claude "đổi giọng mẫu khác" hoặc mô tả giọng bạn muốn. Bạn cũng có thể đưa một đoạn ghi âm 6–15 giây **giọng của chính bạn** (hoặc giọng bạn có quyền sử dụng) kèm lời đọc chính xác của đoạn đó để Claude clone.

Không clone giọng người khác khi chưa được họ đồng ý.

---

## 3. Làm một video

1. Mở Claude Code trong thư mục bạn muốn chứa dự án.
2. Dán kịch bản và nói, ví dụ: **"làm video người que what if từ kịch bản này, dùng ElevenLabs voice id ..."** (hoặc "dùng OmniVoice").
3. Claude sẽ tự làm hết các bước:
   - tách câu;
   - đọc giọng và kiểm tra từng câu;
   - lên shot list và gửi bạn bản tóm tắt;
   - vẽ cảnh;
   - chèn nhạc và hiệu ứng âm thanh;
   - render.

   Một video 6 phút mất khoảng 1–2 giờ, phần lớn thời gian là đọc giọng (nếu dùng OmniVoice) và render.
4. Kết quả nằm ở `out/final.mp4` trong thư mục dự án. Claude bàn giao kèm:
   - các câu giọng còn cần bạn nghe lại (nếu có);
   - danh sách hiệu ứng âm thanh;
   - dòng ghi nguồn nhạc.

**Muốn thêm bản ngôn ngữ khác** (ví dụ video tiếng Việt có thêm bản tiếng Anh): nói "lồng tiếng bản tiếng Anh cho video này". Claude dịch lời, đọc giọng mới rồi thay tiếng vào video có sẵn, không vẽ lại hình. Chữ trên hình vẫn giữ ngôn ngữ gốc.

---

## 4. Ghi nguồn bắt buộc khi đăng video

- **Nhạc nền** (Kevin MacLeod, giấy phép CC BY 4.0): dán dòng credit Claude gửi vào mô tả video, ví dụ:
  `"Heroic Age" Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 4.0`
- **ElevenLabs gói Free:** ghi nguồn ElevenLabs và không dùng thương mại (xem mục 2).

---

## 5. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| `ElevenLabs: no API key` | Chưa lưu key, hoặc chưa mở lại Terminal và Claude Code sau khi chạy `setx` |
| `ElevenLabs HTTP 401` | Key sai hoặc đã bị xoá: tạo key mới |
| `ElevenLabs HTTP 402` / `quota_exceeded` | Hết credit tháng này: chờ sang tháng, đổi sang `eleven_v4_turbo`, hoặc dùng OmniVoice |
| Giọng đọc tiếng Việt lơ lớ | Kiểm tra `"language": "vi"` trong `public/voice/voice.json`. Với ElevenLabs, chọn giọng khác hợp tiếng Việt hơn |
| `Timed out ... connect to the browser` khi render | Máy đang bận: tắt bớt ứng dụng rồi bảo Claude render lại |
| `ffmpeg` không nhận | Cài ffmpeg (mục 1), mở lại Terminal |
