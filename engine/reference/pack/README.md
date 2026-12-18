# Reference pack: viral vs flop story/explainer reels (Dec 18, 2026)

30 Instagram reels in our genre (3D/2D animated story and explainer Shorts):
- **20 viral**: way above their account's usual views (500K to 17M).
- **10 flops**: from the same kind of accounts, mostly Segment Zero's own low posts (11K to 21K), plus weak posts from accounts that also had hits.

Each section folder has **120 frames (4 per reel)**. Every frame is labelled on the image and in its filename: group, views, account, reel code, timestamp.
- `hook/`: t = 0.5, 3, 6, 10.5 s (the first 12 s).
- `framing/`: 18%, 38%, 60% and 78% of the video.
- `captions/`: 12%, 30%, 50% and 70% (caption states mid-sentence).
- `beats/`: 25% (setup), 55% (mid-video tension), 85% (payoff) and the last frame (to check the loop back to frame 1 in `hook/`).
- `*_contact_sheet.jpg`: all 120 frames of a section on one sheet, viral first (green) and flops after (red).
- `reels.json`: per reel, the cut times (ffmpeg scene detection, threshold 12; treat as approximate), cuts per minute, first cut, longest shot, brightness and motion, and its frame list.

## Median numbers, viral vs flop
| Measure | Viral | Flop |
|---|---|---|
| Length (s) | 69.5 | 59.8 |
| Cuts per minute | 9.8 | 13.2 |
| First cut (s) | 6.8 | 4.3 |
| Longest shot (s) | 13.2 | 17.6 |
| Brightness 0-255 | 106.2 | 128.1 |
| Brightness, first 3 s | 98.2 | 133.9 |
| Motion, first 3 s | 27.6 | 38.8 |

What this shows:
- Viral reels cut about 10 times a minute. That matches the train formula (10.6), and the flops cut faster.
- The flops are brighter on average. That's mostly Segment Zero's sunny look, so brightness alone doesn't make a reel go viral.
- Most viral reels use captions of 1 to 3 words: white with a dark outline, about 60 to 70% down the frame, with a yellow keyword in some.

## Missing: transcripts
There are no voice transcripts yet. The speech model download (huggingface.co) is blocked in this workspace. Once that domain is allowed, add `transcripts/<code>.json` with word timings so hook and beat timing can be checked against the words.

## Reels
| Group | Reel | Account | Views | Length | Cuts/min | First cut (s) | Longest shot (s) | Brightness |
|---|---|---|---|---|---|---|---|---|
| viral | [DecvxHktyGJ](https://www.instagram.com/reel/DecvxHktyGJ/) | @saveo.house | 17,444,163 | 87s | 16.5 | 5.53 | 8.9 | 117.4 |
| viral | [DgLb6WotY0w](https://www.instagram.com/reel/DgLb6WotY0w/) | @goopie.yt | 12,770,382 | 116s | 22.3 | 3.53 | 8.76 | 136.4 |
| viral | [DbQkuPMtWP8](https://www.instagram.com/reel/DbQkuPMtWP8/) | @brainsketch_1 | 11,435,407 | 86s | 9.0 | 8.1 | 10.87 | 114.8 |
| viral | [DfFterBJ3aV](https://www.instagram.com/reel/DfFterBJ3aV/) | @adam_atom | 11,152,746 | 57s | 3.2 | 2.7 | 34.13 | 178.5 |
| viral | [DfdNn1oKFrY](https://www.instagram.com/reel/DfdNn1oKFrY/) | @staticstickmen | 9,763,873 | 86s | 9.1 | 13.77 | 13.77 | 128.3 |
| viral | [DeI0f6JtjW8](https://www.instagram.com/reel/DeI0f6JtjW8/) | @watchthewhyside | 8,148,079 | 72s | 21.7 | 2.2 | 6.0 | 101.5 |
| viral | [DannzSKtdx6](https://www.instagram.com/reel/DannzSKtdx6/) | @spectra_909 | 6,476,591 | 92s | 3.2 | 83.3 | 83.3 | 110.3 |
| viral | [DclYUnjR3iq](https://www.instagram.com/reel/DclYUnjR3iq/) | @2511.studio | 6,450,355 | 76s | 37.3 | 1.83 | 3.53 | 99.5 |
| viral | [Dgc5Bp_I3KB](https://www.instagram.com/reel/Dgc5Bp_I3KB/) | @tingle.ai | 6,288,709 | 80s | 14.3 | 24.23 | 24.23 | 116.0 |
| viral | [Dej1816qpPv](https://www.instagram.com/reel/Dej1816qpPv/) | @ricks_clips01 | 4,806,186 | 45s | 0.0 | None | 45.11 | 87.0 |
| viral | [DfAPzoHMd7z](https://www.instagram.com/reel/DfAPzoHMd7z/) | @heist_logic | 3,884,287 | 124s | 10.6 | 20.83 | 20.83 | 69.6 |
| viral | [DffVqt9olXI](https://www.instagram.com/reel/DffVqt9olXI/) | @dude_fact | 3,820,145 | 80s | 0.0 | None | 80.2 | 102.1 |
| viral | [Dep-rZ7sTsu](https://www.instagram.com/reel/Dep-rZ7sTsu/) | @clayrified_ | 3,641,270 | 64s | 36.4 | 0.21 | 3.8 | 84.0 |
| viral | [Dfc5IWPEyoc](https://www.instagram.com/reel/Dfc5IWPEyoc/) | @animationmenu | 3,294,500 | 59s | 2.0 | 17.43 | 21.0 | 87.8 |
| viral | [Dg1ljT6iW1e](https://www.instagram.com/reel/Dg1ljT6iW1e/) | @yesjcxo | 2,559,949 | 67s | 11.6 | 10.5 | 10.5 | 129.8 |
| viral | [DfMu1ErhBD3](https://www.instagram.com/reel/DfMu1ErhBD3/) | @toon._.0721 | 1,951,680 | 65s | 1.8 | 3.77 | 40.26 | 116.3 |
| viral | [DgkVmguOWkH](https://www.instagram.com/reel/DgkVmguOWkH/) | @segmentzerostories | 1,802,451 | 55s | 8.8 | 12.6 | 12.6 | 92.3 |
| viral | [DgkceCsEUt_](https://www.instagram.com/reel/DgkceCsEUt_/) | @segmentzerostories | 757,786 | 41s | 27.9 | 2.27 | 5.2 | 94.9 |
| viral | [DgZpxDwtDIu](https://www.instagram.com/reel/DgZpxDwtDIu/) | @segmentzerostories | 757,650 | 64s | 0.9 | 48.33 | 48.33 | 118.2 |
| viral | [Dgw4sSbNhOH](https://www.instagram.com/reel/Dgw4sSbNhOH/) | @segmentzerostories | 523,770 | 59s | 16.2 | 3.47 | 11.84 | 94.6 |
| flop | [DewrITXKOo1](https://www.instagram.com/reel/DewrITXKOo1/) | @ricks_clips01 | 356,084 | 45s | 1.3 | 28.0 | 28.0 | 127.7 |
| flop | [DgloCBqMfRi](https://www.instagram.com/reel/DgloCBqMfRi/) | @clayrified_ | 298,356 | 84s | 33.8 | 4.04 | 4.67 | 110.3 |
| flop | [DexqyrMpgkR](https://www.instagram.com/reel/DexqyrMpgkR/) | @youbuilta | 130,494 | 111s | 14.5 | 13.9 | 13.9 | 153.8 |
| flop | [DgikREsDUKg](https://www.instagram.com/reel/DgikREsDUKg/) | @segmentzerostories | 20,858 | 57s | 24.1 | 4.33 | 6.87 | 100.0 |
| flop | [Df-YnTXBFMi](https://www.instagram.com/reel/Df-YnTXBFMi/) | @animationmenu | 20,792 | 69s | 2.6 | 31.77 | 31.77 | 103.6 |
| flop | [DgYRKpYDk0o](https://www.instagram.com/reel/DgYRKpYDk0o/) | @segmentzerostories | 20,120 | 60s | 0.0 | None | 59.65 | 128.5 |
| flop | [DgaJR5LDQzJ](https://www.instagram.com/reel/DgaJR5LDQzJ/) | @segmentzerostories | 16,192 | 51s | 45.9 | 3.7 | 3.79 | 141.6 |
| flop | [DgTM_QjmeyC](https://www.instagram.com/reel/DgTM_QjmeyC/) | @segmentzerostories | 15,068 | 62s | 3.9 | 15.67 | 21.23 | 103.8 |
| flop | [DgVsW_9jHRR](https://www.instagram.com/reel/DgVsW_9jHRR/) | @segmentzerostories | 13,088 | 60s | 12.0 | 0.5 | 26.24 | 144.3 |
| flop | [Df8FmP6zX7R](https://www.instagram.com/reel/Df8FmP6zX7R/) | @pathplotnarratives | 11,294 | 57s | 24.1 | 0.87 | 6.0 | 172.0 |
