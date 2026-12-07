import { useRef, useState, useCallback, useEffect } from "react";
import { API } from "@/lib/api";
import { getCurrentLanguage } from "@/i18n/I18nContext";

let currentAudio = null;
let currentReader = null;
let currentMediaSource = null;

export function stopAllAudio() {
  if (currentReader) {
    try { currentReader.cancel(); } catch {}
    currentReader = null;
  }
  if (currentMediaSource) {
    try { if (currentMediaSource.readyState === "open") currentMediaSource.endOfStream(); } catch {}
    currentMediaSource = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

function revokeAll(urls) {
  for (const url of urls) {
    try { URL.revokeObjectURL(url); } catch {}
  }
}

function canPlayMp3Stream() {
  return (
    typeof window !== "undefined" &&
    typeof window.MediaSource !== "undefined" &&
    typeof window.MediaSource.isTypeSupported === "function" &&
    window.MediaSource.isTypeSupported('audio/mpeg; codecs="mp3"')
  );
}

// Toca um áudio/mpeg que chega em partes (frase a frase do backend), começando
// assim que os primeiros bytes chegam — sem esperar a resposta inteira.
function playStream(url, headers, { onStart, onEnd } = {}) {
  return new Promise((resolve, reject) => {
    fetch(url, { headers })
      .then((res) => {
        if (!res.ok || typeof res.body?.getReader !== "function") throw new Error("stream indisponível");
        const reader = res.body.getReader();
        const mediaSource = new MediaSource();
        const audio = new Audio();
        const objectUrl = URL.createObjectURL(mediaSource);
        audio.src = objectUrl;
        currentAudio = audio;
        currentReader = reader;
        currentMediaSource = mediaSource;

        let sourceBuffer = null;
        const queue = [];
        let updating = false;
        let ended = false;
        let settled = false;

        const cleanup = () => {
          try { reader.cancel(); } catch {}
          try { URL.revokeObjectURL(objectUrl); } catch {}
          if (currentReader === reader) currentReader = null;
          if (currentMediaSource === mediaSource) currentMediaSource = null;
        };
        const finish = (err) => {
          if (settled) return;
          settled = true;
          cleanup();
          if (onEnd) onEnd();
          if (err) reject(err);
          else resolve();
        };
        const tryAppend = () => {
          if (!sourceBuffer || updating || queue.length === 0) return;
          updating = true;
          const chunk = queue.shift();
          try {
            sourceBuffer.appendBuffer(chunk);
          } catch {
            updating = false;
            setTimeout(tryAppend, 20);
          }
        };

        mediaSource.addEventListener("sourceopen", () => {
          try {
            sourceBuffer = mediaSource.addSourceBuffer('audio/mpeg; codecs="mp3"');
          } catch (e) {
            finish(e);
            return;
          }
          sourceBuffer.addEventListener("updateend", () => {
            updating = false;
            if (queue.length > 0) tryAppend();
            else if (ended && mediaSource.readyState === "open") {
              try { mediaSource.endOfStream(); } catch {}
            }
          });
          sourceBuffer.addEventListener("error", () => finish(new Error("buffer error")));
          audio.onended = () => finish();
          audio.onerror = () => finish(new Error("audio error"));
          if (onStart) onStart();
          audio.play().catch(() => {});
          (async () => {
            try {
              for (;;) {
                const { value, done } = await reader.read();
                if (done) break;
                if (value && value.length) {
                  queue.push(value);
                  tryAppend();
                }
              }
              ended = true;
              if (sourceBuffer && !updating && queue.length === 0 && mediaSource.readyState === "open") {
                try { mediaSource.endOfStream(); } catch {}
              } else {
                tryAppend();
              }
            } catch (e) {
              finish(e);
            }
          })();
        });
      })
      .catch(reject);
  });
}

// Pré-aquece a conexão/voz do backend ao abrir o chat, eliminando o atraso da
// primeira fala. Seguro chamar sem usuário logado (apenas ignora).
export async function prewarmVoice() {
  try {
    const token = localStorage.getItem("aurelio_token");
    if (!token) return;
    const lang = getCurrentLanguage();
    await fetch(`${API}/tts/prewarm?lang=${encodeURIComponent(lang)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {}
}

export function useTTS() {
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const cache = useRef({});

  const stop = useCallback(() => {
    stopAllAudio();
    setPlayingId(null);
  }, []);

  const clearCache = useCallback(() => {
    revokeAll(Object.values(cache.current));
    cache.current = {};
  }, []);

  useEffect(() => {
    const onLangChange = () => {
      try { stopAllAudio(); } catch {}
      clearCache();
    };
    window.addEventListener("aurelio:lang-changed", onLangChange);
    return () => {
      window.removeEventListener("aurelio:lang-changed", onLangChange);
      try { stopAllAudio(); } catch {}
      revokeAll(Object.values(cache.current));
      cache.current = {};
    };
  }, [clearCache]);

  // Baixa o áudio inteiro (blob) e o mantém em cache por id, para tocar na hora
  // em aberturas repetidas ou no preload da landing.
  const loadBlobUrl = useCallback(async (id, text, opts = {}) => {
    if (cache.current[id]) return cache.current[id];
    const token = localStorage.getItem("aurelio_token");
    const lang = getCurrentLanguage();
    let res;
    if (opts.demo) {
      const qsParts = [];
      if (opts.voice_id) qsParts.push(`voice_id=${encodeURIComponent(opts.voice_id)}`);
      if (lang) qsParts.push(`lang=${encodeURIComponent(lang)}`);
      if (text) qsParts.push(`text=${encodeURIComponent(text)}`);
      const qs = qsParts.length ? `?${qsParts.join("&")}` : "";
      res = await fetch(`${API}/tts/demo${qs}`);
    } else if (opts.url) {
      const sep = opts.url.includes("?") ? "&" : "?";
      res = await fetch(
        `${API}${opts.url}${lang ? `${sep}lang=${encodeURIComponent(lang)}` : ""}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } else {
      const body = { text, lang };
      if (opts.voice_id) body.voice_id = opts.voice_id;
      res = await fetch(`${API}/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
    }
    if (!res.ok) throw new Error("tts failed");
    const url = URL.createObjectURL(await res.blob());
    cache.current[id] = url;
    return url;
  }, []);

  const prefetchDemo = useCallback(
    async (text) => {
      try {
        await loadBlobUrl("demo", text, { demo: true });
      } catch {}
    },
    [loadBlobUrl]
  );

  const speak = useCallback(
    async (id, text, opts = {}) => {
      if (playingId === id) {
        stop();
        return;
      }
      stop();
      setLoadingId(id);
      try {
        const token = localStorage.getItem("aurelio_token");
        const lang = getCurrentLanguage();

        // Caminho de streaming (ex.: áudio de mensagem): começa a falar na
        // primeira frase, sem esperar a síntese completa.
        if (opts.stream && opts.url && canPlayMp3Stream()) {
          const sep = opts.url.includes("?") ? "&" : "?";
          const streamUrl = `${API}${opts.url}${lang ? `${sep}lang=${encodeURIComponent(lang)}` : ""}`;
          try {
            await playStream(
              streamUrl,
              { Authorization: `Bearer ${token}` },
              {
                onStart: () => {
                  setLoadingId(null);
                  setPlayingId(id);
                },
                onEnd: () => setPlayingId((p) => (p === id ? null : p)),
              }
            );
            return;
          } catch {
            // cai para o modo bufferizado abaixo
          }
        }

        const url = await loadBlobUrl(id, text, opts);
        const audio = new Audio(url);
        currentAudio = audio;
        audio.onended = () => setPlayingId((p) => (p === id ? null : p));
        audio.onpause = () => setPlayingId((p) => (p === id ? null : p));
        await audio.play();
        setPlayingId(id);
      } catch (e) {
        setPlayingId(null);
      } finally {
        setLoadingId(null);
      }
    },
    [playingId, stop, loadBlobUrl]
  );

  return { speak, stop, playingId, loadingId, clearCache, prefetchDemo };
}
