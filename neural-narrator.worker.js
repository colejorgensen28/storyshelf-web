let narratorPromise = null;

self.addEventListener("message", async (event) => {
  const message = event.data || {};
  try {
    if (message.action === "prepare") {
      await getNarrator();
      self.postMessage({ id: message.id, type: "ready" });
      return;
    }

    if (message.action === "generate") {
      const narrator = await getNarrator();
      const audio = await narrator.generate(String(message.text || ""), {
        voice: message.voice || "af_heart",
        speed: Number(message.speed) || 1,
      });
      const samples = audio.data || audio.audio;
      if (!(samples instanceof Float32Array)) throw new Error("The neural model returned invalid audio.");
      self.postMessage(
        {
          id: message.id,
          type: "audio",
          samples,
          samplingRate: audio.sampling_rate,
        },
        [samples.buffer],
      );
      return;
    }

    throw new Error("Unknown neural narrator request.");
  } catch (error) {
    self.postMessage({
      id: message.id,
      type: "error",
      message: error instanceof Error ? error.message : String(error),
    });
  }
});

async function getNarrator() {
  if (narratorPromise) return narratorPromise;
  narratorPromise = import("./vendor/kokoro.web.js?v=crashSafe2")
    .then(({ KokoroTTS }) =>
      KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
        dtype: "q8",
        device: "wasm",
        progress_callback: (progress) => {
          self.postMessage({
            type: "progress",
            status: progress?.status,
            file: progress?.file,
            loaded: progress?.loaded,
            total: progress?.total,
          });
        },
      }),
    )
    .catch((error) => {
      narratorPromise = null;
      throw error;
    });
  return narratorPromise;
}
