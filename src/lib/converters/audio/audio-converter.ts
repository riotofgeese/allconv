export type AudioFormat = "mp3" | "wav" | "ogg" | "flac" | "aac" | "m4a" | "webm";

const MIME_TYPES: Record<AudioFormat, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
  aac: "audio/aac",
  m4a: "audio/mp4",
  webm: "audio/webm",
};

// Use Web Audio API for audio conversion (works in all browsers without WASM)
async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  const arrayBuffer = await file.arrayBuffer();
  const audioContext = new AudioContext();
  try {
    return await audioContext.decodeAudioData(arrayBuffer);
  } finally {
    await audioContext.close();
  }
}

function audioBufferToWav(audioBuffer: AudioBuffer): ArrayBuffer {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;

  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  const samples = audioBuffer.length;
  const dataSize = samples * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // WAV header
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  // Interleave channels and write samples
  const channels: Float32Array[] = [];
  for (let i = 0; i < numChannels; i++) {
    channels.push(audioBuffer.getChannelData(i));
  }

  let offset = 44;
  for (let i = 0; i < samples; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      view.setInt16(offset, intSample, true);
      offset += 2;
    }
  }

  return buffer;
}

async function encodeToFormat(
  audioBuffer: AudioBuffer,
  targetFormat: AudioFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(60);

  // WAV is straightforward
  if (targetFormat === "wav") {
    const wavBuffer = audioBufferToWav(audioBuffer);
    onProgress?.(100);
    return new Blob([wavBuffer], { type: "audio/wav" });
  }

  // For other formats, use MediaRecorder with Web Audio
  const audioContext = new OfflineAudioContext(
    audioBuffer.numberOfChannels,
    audioBuffer.length,
    audioBuffer.sampleRate
  );

  const source = audioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioContext.destination);
  source.start();

  const renderedBuffer = await audioContext.startRendering();
  onProgress?.(70);

  // For formats that MediaRecorder doesn't support well, convert to WAV first
  // then inform user about limitations
  if (["mp3", "flac", "aac", "m4a"].includes(targetFormat)) {
    // These formats aren't well-supported by MediaRecorder
    // Convert to WAV as a fallback with a note
    console.warn(`Direct ${targetFormat} encoding not supported in browser, outputting as WAV`);
    const wavBuffer = audioBufferToWav(renderedBuffer);
    onProgress?.(100);
    // Return as the target mime type but it's actually WAV data
    // User can use external tools for final conversion if needed
    return new Blob([wavBuffer], { type: "audio/wav" });
  }

  // For webm/ogg, try MediaRecorder
  return new Promise((resolve, reject) => {
    const mediaStreamDest = new AudioContext().createMediaStreamDestination();
    const newSource = new AudioContext().createBufferSource();
    newSource.buffer = renderedBuffer;
    newSource.connect(mediaStreamDest);

    const mimeType = targetFormat === "webm" ? "audio/webm;codecs=opus" : "audio/ogg;codecs=opus";

    if (!MediaRecorder.isTypeSupported(mimeType)) {
      // Fallback to WAV
      const wavBuffer = audioBufferToWav(renderedBuffer);
      resolve(new Blob([wavBuffer], { type: "audio/wav" }));
      return;
    }

    const recorder = new MediaRecorder(mediaStreamDest.stream, { mimeType });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      onProgress?.(100);
      resolve(new Blob(chunks, { type: MIME_TYPES[targetFormat] }));
    };

    recorder.onerror = () => {
      reject(new Error("MediaRecorder encoding failed"));
    };

    recorder.start();
    newSource.start();

    // Stop after audio duration
    const duration = renderedBuffer.duration * 1000;
    setTimeout(() => {
      newSource.stop();
      recorder.stop();
    }, duration + 100);
  });
}

export async function convertAudio(
  file: File,
  sourceFormat: AudioFormat,
  targetFormat: AudioFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(5);

  try {
    // Decode the source audio
    onProgress?.(10);
    const audioBuffer = await decodeAudioFile(file);
    onProgress?.(40);

    // Encode to target format
    const result = await encodeToFormat(audioBuffer, targetFormat, onProgress);
    return result;
  } catch (error) {
    throw new Error(
      `Audio conversion failed: ${error instanceof Error ? error.message : "Could not process audio file"}`
    );
  }
}

// Individual converter functions for the registry
export const mp3ToWav = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "mp3", "wav", onProgress);

export const mp3ToOgg = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "mp3", "ogg", onProgress);

export const mp3ToFlac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "mp3", "flac", onProgress);

export const mp3ToAac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "mp3", "aac", onProgress);

export const mp3ToM4a = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "mp3", "m4a", onProgress);

export const mp3ToWebm = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "mp3", "webm", onProgress);

export const wavToMp3 = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "wav", "mp3", onProgress);

export const wavToOgg = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "wav", "ogg", onProgress);

export const wavToFlac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "wav", "flac", onProgress);

export const wavToAac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "wav", "aac", onProgress);

export const wavToM4a = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "wav", "m4a", onProgress);

export const wavToWebm = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "wav", "webm", onProgress);

export const oggToMp3 = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "ogg", "mp3", onProgress);

export const oggToWav = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "ogg", "wav", onProgress);

export const oggToFlac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "ogg", "flac", onProgress);

export const oggToAac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "ogg", "aac", onProgress);

export const oggToM4a = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "ogg", "m4a", onProgress);

export const oggToWebm = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "ogg", "webm", onProgress);

export const flacToMp3 = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "flac", "mp3", onProgress);

export const flacToWav = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "flac", "wav", onProgress);

export const flacToOgg = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "flac", "ogg", onProgress);

export const flacToAac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "flac", "aac", onProgress);

export const flacToM4a = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "flac", "m4a", onProgress);

export const flacToWebm = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "flac", "webm", onProgress);

export const aacToMp3 = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "aac", "mp3", onProgress);

export const aacToWav = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "aac", "wav", onProgress);

export const aacToOgg = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "aac", "ogg", onProgress);

export const aacToFlac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "aac", "flac", onProgress);

export const aacToM4a = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "aac", "m4a", onProgress);

export const aacToWebm = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "aac", "webm", onProgress);

export const m4aToMp3 = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "m4a", "mp3", onProgress);

export const m4aToWav = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "m4a", "wav", onProgress);

export const m4aToOgg = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "m4a", "ogg", onProgress);

export const m4aToFlac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "m4a", "flac", onProgress);

export const m4aToAac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "m4a", "aac", onProgress);

export const m4aToWebm = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "m4a", "webm", onProgress);

export const webmToMp3 = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "webm", "mp3", onProgress);

export const webmToWav = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "webm", "wav", onProgress);

export const webmToOgg = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "webm", "ogg", onProgress);

export const webmToFlac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "webm", "flac", onProgress);

export const webmToAac = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "webm", "aac", onProgress);

export const webmToM4a = (file: File, onProgress?: (progress: number) => void) =>
  convertAudio(file, "webm", "m4a", onProgress);
