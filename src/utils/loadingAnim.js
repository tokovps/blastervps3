// Loading animation using editMessage (edits caption or text depending on
// whether the anchor message has media). Progress bar frames as spec'd:
//   ▱▱▱▱▱▱▱▱ → ██▱▱▱▱▱▱ → ████▱▱▱▱ → ██████▱▱ → ████████
// Total duration ~1.5s. Runs on the SAME message (no new chat).

const FRAMES = [
  '▱▱▱▱▱▱▱▱',
  '██▱▱▱▱▱▱',
  '████▱▱▱▱',
  '██████▱▱',
  '████████',
];

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function playLoading(ctx, headerLine, { frameDelayMs = 300 } = {}) {
  const msg = ctx.callbackQuery && ctx.callbackQuery.message;
  if (!msg) return;
  const hasMedia = !!(msg.photo || msg.video || msg.document);
  for (const f of FRAMES) {
    const text = `${headerLine}\n\n${f}`;
    try {
      if (hasMedia) {
        await ctx.telegram.editMessageCaption(msg.chat.id, msg.message_id, undefined, text, { parse_mode: 'Markdown' });
      } else {
        await ctx.telegram.editMessageText(msg.chat.id, msg.message_id, undefined, text, { parse_mode: 'Markdown' });
      }
    } catch (_) { /* ignore transient */ }
    await sleep(frameDelayMs);
  }
}

module.exports = { playLoading };
