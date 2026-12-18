/* SmileTalk native helper. Loaded only in the App Store / Google Play builds,
   before the app's own script. It fills the few gaps between a phone's
   built-in web view and a full browser. It does nothing on the website. */
(function () {
  'use strict';
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  var P = Cap.Plugins || {};
  document.documentElement.classList.add('native', 'native-' + Cap.getPlatform());

  /* ---- 1. Speech on Android ----
     Android's web view has no speechSynthesis, so we provide the same
     small API the app uses, backed by the device's own text-to-speech. */
  if (!window.speechSynthesis && P.TextToSpeech) {
    var TTS = P.TextToSpeech, list = [], q = [], cur = null, gen = 0;
    var synth = {
      speaking: false, pending: false, paused: false, onvoiceschanged: null,
      getVoices: function () { return list.slice(); },
      speak: function (u) { q.push(u); synth.pending = true; if (!cur) next(); },
      cancel: function () {
        gen++; var was = cur; q = []; cur = null;
        synth.speaking = synth.pending = false;
        TTS.stop().catch(function () {});
        if (was) fire(was, 'onerror', { error: 'canceled' });
      },
      pause: function () {}, resume: function () { synth.paused = false; }
    };
    function fire(u, name, ev) { try { if (u[name]) u[name](Object.assign({ utterance: u }, ev || {})); } catch (e) {} }
    function next() {
      cur = q.shift() || null; synth.pending = q.length > 0; synth.speaking = !!cur;
      if (!cur) return;
      var u = cur, my = gen, idx = u.voice ? list.indexOf(u.voice) : -1;
      var opt = { text: String(u.text || ''), lang: u.lang || (u.voice && u.voice.lang) || 'en-US',
        rate: u.rate || 1, pitch: u.pitch || 1, volume: u.volume == null ? 1 : u.volume, queueStrategy: 0 };
      if (idx >= 0) opt.voice = idx;
      fire(u, 'onstart');
      TTS.speak(opt).then(function () {
        if (my !== gen) return; fire(u, 'onend'); next();
      }).catch(function (e) {
        if (my !== gen) return; fire(u, 'onerror', { error: 'synthesis-failed' }); next();
      });
    }
    function Utter(text) { this.text = text || ''; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; }
    function loadVoices(tries) {
      TTS.getSupportedVoices().then(function (r) {
        list = ((r && r.voices) || []).map(function (v, i) {
          return { voiceURI: v.voiceURI || ('android-' + i), name: v.name || v.voiceURI || ('Voice ' + (i + 1)),
            lang: (v.lang || '').replace('_', '-'), localService: v.localService !== false, default: !!v.default };
        });
        if (!list.length && tries < 5) return setTimeout(function () { loadVoices(tries + 1); }, 800);
        if (synth.onvoiceschanged) try { synth.onvoiceschanged(); } catch (e) {}
      }).catch(function () { if (tries < 5) setTimeout(function () { loadVoices(tries + 1); }, 800); });
    }
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = Utter;
    loadVoices(0);
  }

  /* ---- 2. Saving a board file ----
     Web views cannot download files, so open the share sheet instead
     (Save to Files, Google Drive, AirDrop, email...). */
  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var a = this;
    if (a.download && /^blob:/.test(a.href) && P.Filesystem && P.Share) {
      var name = String(a.download).replace(/[^\w .-]/g, '') || 'SmileTalk board.json';
      fetch(a.href).then(function (r) { return r.text(); }).then(function (text) {
        return P.Filesystem.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
      }).then(function (w) {
        return P.Share.share({ title: name, files: [w.uri], dialogTitle: 'Save board file' });
      }).catch(function () {});
      return;
    }
    return click.call(a);
  };

  /* ---- 3. Links to the policy pages open inside the app ---- */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[target="_blank"]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^[\w-]+\.html(#.*)?$/.test(h)) { e.preventDefault(); location.href = h; }
  }, true);

  /* ---- 4. Hide paper printing (web views cannot print) ---- */
  var st = document.createElement('style');
  st.textContent = '#pPrint{display:none!important}';
  (document.head || document.documentElement).appendChild(st);
})();
