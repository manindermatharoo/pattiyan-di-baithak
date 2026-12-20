# ਪੱਤਿਆਂ ਦੀ ਬੈਠਕ (Pattiyan di Baithak)

Punjabi-first card games for the owner's grandfather's Android tablet. He speaks and reads mostly Punjabi (Gurmukhi), some English. He is at home a lot in winter and bored. Goal: something he actually enjoys and opens on his own, not a "program" for him. Keep it simple, calm, no ads, no logins, big touch targets.

His interests: Punjabi news (Jagbani app, YouTube news), cricket, farming, playing cards. Card games against the computer was the chosen direction.

## Current state
- Single file: `index.html` (HTML + CSS + JS, no build step, no dependencies except Google Fonts: Baloo Paaji 2, Noto Sans Gurmukhi).
- Two games, all opponents are computer players: 
  - **Bhabhi** (Bhabhi Thulla): 4 players, you + 3 computer (ਬੰਤਾ, ਜੀਤੋ, ਸੰਤੋਖ). Ace of spades starts. Follow suit; if you can't, throw any card ("thulla") and the highest card of the led suit picks up the pile. If everyone follows, the pile is discarded and the highest player leads. First to empty hand is safe; last holder is the Bhabhi.
  - **Rang** (Court Piece): you + ਜੀਤੋ (computer partner) vs ਬੰਤਾ + ਸੰਤੋਖ. Trump chosen after first 5 cards by a rotating chooser, then 8 more dealt. 13 tricks, ≥7 wins, 13-0 is "ਕੋਟ".
- Rules are implemented from general knowledge. **They have NOT been checked against how grandpa actually plays.** Rules vary by family/region (who starts, pile handling, trump choice). Verify with him.
- Both games were run to completion by a headless-Chrome bot with no JS errors. Not tested by hand or on a real tablet.

## Added since first version
- Pause button + slow/fast toggle (`paused`, `slow`, `wait()` gate); voice "ਰੁਕੋ"/"ਜਾਰੀ".
- Sound effects (WebAudio `sfx`) and an on-screen move log (`logMove`) so opponents' plays are visible/audible even with no Punjabi voice.
- Pre-generated Punjabi clips in `clips/` (gTTS, Google Translate voice, played at `CLIP_RATE` 1.2). `clips/manifest.js` maps exact spoken text -> mp3; `V.say` uses a clip if the text matches, else native TTS. Clips were made by a throwaway script from the game's sentence templates: if you change spoken text, regenerate or the game falls back (console warns `noclip:`). Voice is a bit robotic; ElevenLabs/family recording considered as upgrade. `voice-samples/` is a comparison page, deletable.
- PWA files: `manifest.webmanifest`, icons, `sw.js` (precaches app + clips). Needs https to install; service worker NOT verified yet (preview pane refused to register it).
- `fit()` scales the whole app (CSS `zoom` on `#app`) when the screen is smaller than the ~1100x700 landscape / 760x1100 portrait design size, so small tablets don't look zoomed in. Test small sizes (e.g. 960x540) after layout changes.
- Mic restarts: recogniser is never stopped while the tablet speaks (results are ignored via `V.deaf`), restarts back off exponentially, and it only auto-restarts when useful (`needListen`: home, your turn, trump choice, game over). Android chimes on every start, so fewer restarts = fewer chimes. After 6 quick failures it gives up with a message. Real-tablet behaviour still unverified.
- Portrait layout (`@media (orientation:portrait)`): opponents in a top row, big table, large hand. Landscape unchanged.

## Voice (core requirement: touch and voice interchangeable)
- Commands: card name by rank + suit, e.g. "ਸੱਤਾ ਹੁਕਮ", "ਬਾਦਸ਼ਾਹ ਪਾਨ"; "ਵੱਡਾ"/"ਛੋਟਾ" for highest/lowest legal card; suit-only for trump choice; "ਘਰ" home; "ਇੱਕ ਹੋਰ" new game; "ਭਾਬੀ"/"ਰੰਗ" on home screen. If rank matches several legal cards it highlights them and asks which.
- Parser normalises Gurmukhi (NFD, strips bindi/tippi/addak/nukta) and matches longest keyword; also accepts English/transliterated words. Dictionaries: `RANKW`, `SUITW` etc. in the voice section.
- Two engines, chosen in `initVoice()`:
  1. `native`: Web Speech API (`webkitSpeechRecognition`, `pa-IN`), continuous, hands-free. Needs a normal https origin. Intended production path on the tablet.
  2. `dict`: Claude-artifact `dictation` capability, push-to-talk. Only used inside the claude.ai artifact preview.
- TTS: native `speechSynthesis` if a `pa` voice exists on the device, else artifact `tts` capability. Mic pauses while speaking to avoid hearing itself.
- Unknowns to test on the real tablet: is a Punjabi (pa-IN) TTS voice installed, recognition accuracy with his accent, whether continuous mode restarts reliably.

## Suit and rank names used
Suits: ਹੁਕਮ ♠, ਪਾਨ ♥, ਇੱਟ ♦, ਚਿੜੀ ♣. Ranks: ਇੱਕਾ A, ਬਾਦਸ਼ਾਹ K, ਬੇਗਮ Q, ਗੁਲਾਮ J, ਦਹਲਾ 10, ਨਹਲਾ 9, ਅੱਠਾ 8, ਸੱਤਾ 7, ਛੱਕਾ 6, ਪੰਜਾ 5, ਚੌਕਾ 4, ਤਿੱਕਾ 3, ਦੁੱਕੀ 2.

## Design decisions (don't undo without asking)
- Phulkari-inspired look: maroon cloth, marigold/pink/green accents, cream cards. Single dark theme by choice.
- No religious imagery on cards or table.
- Big cards, high contrast, large corner indices (readable when overlapped). Legal cards lift, illegal ones dim. One tap plays.
- Punjabi is the main UI language, English never shown. All Punjabi wording was written by Claude and needs review by a fluent family member.
- No AI at runtime. Computer players are simple rule-based (`aiBhabhi`, `aiRang`). Keep them friendly rather than perfect.

## Likely next steps
1. Host on https (GitHub Pages / Netlify) so continuous voice works on his tablet; add a web app manifest + icon so it installs to the home screen, offline-capable (service worker) once hosted.
2. Test on the actual tablet in Chrome; fix voice issues.
3. Check rules with grandpa; adjust Punjabi text.
4. Add Seep, rummy (and maybe Satte Pe Satta) on the same table/hand/voice infrastructure. Split `index.html` into modules and add unit tests for rules/AI when it grows.
5. Possible later extras, only if he asks: a home tile for Jagbani/YouTube news, cricket, family photo/voice message.

## Dev notes
- Open `index.html` directly to play; for voice use `npx serve` (localhost counts as a secure context).
- Game flow is async: `wait()` rejects with `ABORT` when `token` changes (leaving a game); human input is promises (`askCard`, `askSuit`). Keep that pattern.
