const fileInput = document.querySelector('#file');
const preview = document.querySelector('#preview');
const exportButton = document.querySelector('#export');
const statusBox = document.querySelector('#status');
const downloadLink = document.querySelector('#download');
let selectedFile = null;
let sourceUrl = null;
let resultUrl = null;

fileInput.addEventListener('change', () => {
  selectedFile = fileInput.files?.[0] || null;
  downloadLink.hidden = true;
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  resultUrl = null;
  if (!selectedFile) {
    exportButton.disabled = true;
    statusBox.textContent = 'Pilih video untuk memulai.';
    return;
  }
  sourceUrl = URL.createObjectURL(selectedFile);
  preview.src = sourceUrl;
  exportButton.disabled = false;
  statusBox.textContent = `Video dipilih: ${selectedFile.name}`;
});

function waitForEvent(target, eventName) {
  return new Promise((resolve, reject) => {
    target.addEventListener(eventName, resolve, { once: true });
    target.addEventListener('error', () => reject(new Error('Gagal membaca video sumber.')), { once: true });
  });
}

exportButton.addEventListener('click', async () => {
  if (!selectedFile) return;
  if (!('MediaRecorder' in window)) {
    statusBox.textContent = 'Browser ini belum mendukung MediaRecorder.';
    return;
  }
  exportButton.disabled = true;
  downloadLink.hidden = true;
  statusBox.textContent = 'Menyiapkan video...';
  let captureStream;
  try {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.src = URL.createObjectURL(selectedFile);
    await waitForEvent(video, 'loadedmetadata');
    const resolution = document.querySelector('#resolution').value;
    const fpsChoice = document.querySelector('#fps').value;
    const quality = document.querySelector('#quality').value;
    const sourceWidth = video.videoWidth;
    const sourceHeight = video.videoHeight;
    let width = sourceWidth, height = sourceHeight;
    if (resolution !== 'source') {
      const targetHeight = Number(resolution);
      const scale = Math.min(1, targetHeight / sourceHeight);
      width = Math.round(sourceWidth * scale / 2) * 2;
      height = Math.round(sourceHeight * scale / 2) * 2;
    }
    const fps = fpsChoice === 'source' ? 60 : Number(fpsChoice);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas tidak tersedia di browser ini.');
    const stream = canvas.captureStream(fps);
    const audioStream = video.captureStream ? video.captureStream() : null;
    if (audioStream) {
      for (const track of audioStream.getAudioTracks()) stream.addTrack(track);
    }
    const mimeCandidates = ['video/mp4;codecs="avc1.42E01E"', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    const mimeType = mimeCandidates.find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType) throw new Error('Browser tidak menemukan format ekspor yang didukung.');
    const bitrates = { high: 24000000, balanced: 16000000, small: 10000000 };
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: bitrates[quality] });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const stopped = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = () => reject(new Error('Proses perekaman gagal.'));
    });
    video.currentTime = 0;
    await video.play();
    recorder.start(1000);
    statusBox.textContent = 'Mengekspor... jangan tutup halaman.';
    const draw = () => {
      if (video.ended || video.paused) return;
      ctx.drawImage(video, 0, 0, width, height);
      requestAnimationFrame(draw);
    };
    draw();
    await new Promise(resolve => video.addEventListener('ended', resolve, { once: true }));
    recorder.stop();
    await stopped;
    stream.getTracks().forEach(track => track.stop());
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    const blob = new Blob(chunks, { type: mimeType });
    resultUrl = URL.createObjectURL(blob);
    downloadLink.href = resultUrl;
    const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
    downloadLink.download = `WANXZYY-Smart-VBR.${extension}`;
    downloadLink.textContent = `Download hasil (${(blob.size / 1048576).toFixed(1)} MB)`;
    downloadLink.hidden = false;
    statusBox.textContent = 'Ekspor selesai.';
    URL.revokeObjectURL(video.src);
  } catch (error) {
    statusBox.textContent = `Gagal: ${error.message || 'Terjadi kesalahan saat ekspor.'}`;
  } finally {
    exportButton.disabled = false;
  }
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
