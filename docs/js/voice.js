// Names read aloud by the voices of the device.
import { ui } from './data.js';

const synth = globalThis.speechSynthesis, BEST = { en: 'en-GB', de: 'de-DE' };
const tag = (v) => v.lang.replace('_', '-');
synth?.getVoices(); // the list arrives a moment after it was asked for
/** Voices on the device come before those that need the internet, then the exact country counts. */
const voice = () => synth.getVoices().filter((v) => tag(v).startsWith(ui.lang)).sort((a, b) => b.localService - a.localService || (tag(b) === BEST[ui.lang]) - (tag(a) === BEST[ui.lang]))[0];

/** False if there are voices, but none for the chosen language. */
export const canSpeak = () => !!synth && (!synth.getVoices().length || !!voice());
export const hush = () => synth?.cancel();

/** Done when the text has been read, or after five seconds: not every browser says when it has finished. */
export function speak(text) {
  if (!canSpeak()) return Promise.resolve();
  synth.cancel();
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text), v = voice(), limit = setTimeout(done, 5000);
    u.lang = v ? tag(v) : BEST[ui.lang]; if (v) u.voice = v;
    u.rate = 0.95;
    u.onend = u.onerror = () => { clearTimeout(limit); done(); };
    synth.speak(u);
  });
}
