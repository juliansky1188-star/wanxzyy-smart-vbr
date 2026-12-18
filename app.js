import { Input, BlobSource, Output, Mp4OutputFormat, BufferTarget, Conversion, Quality, ALL_FORMATS } from 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/+esm';

const $ = id => document.getElementById(id);
const fileInput = $('videoFile');
const startBtn = $('startBtn');
let selectedFile = null;
let outputUrl = null;

fileInput.addEventListener('change', () => {
  selectedFile = fileInput.files?.[0] || null;
  $('fileInfo').textContent = selectedFile
    ? `${selectedFile.name} · ${(selectedFile.size / 1048576).toFixed(2)} MB`
    : 'Belum ada video dipilih.';
  startBtn.disabled = !selectedFile;
  $('status').textContent = selectedFile ? 'Video siap diproses.' : 'Pilih video untuk memulai.';
  $('downloadLink').classList.add('hidden');
  if (outputUrl) URL.revokeObjectURL(outputUrl);
});

startBtn.addEventListener('click', async () => {
  if (!selectedFile) return;
  startBtn.disabled = true;
  $('status').textContent = 'Membaca video dan menyiapkan encoder…';
  $('progressBar').style.width = '0%';
  try {
    const input = new Input({ source: new BlobSource(selectedFile), formats: ALL_FORMATS });
    const target = new BufferTarget();
    const output = new Output({ format: new Mp4OutputFormat(), target });
    const conversion = await Conversion.init({
      input,
      output,
      video: {
        codec: 'avc',
        width: 1080,
        height: 1920,
        fit: 'contain',
        frameRate: 60,
        bitrate: 42000000,
        quality: new Quality({ quantizer: 20 })
      }
    });
    conversion.onProgress = progress => {
      $('progressBar').style.width = `${Math.max(0, Math.min(100, progress * 100))}%`;
      $('status').textContent = `Memproses video… ${Math.round(progress * 100)}%`;
    };
    await conversion.execute();
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    outputUrl = URL.createObjectURL(blob);
    const link = $('downloadLink');
    link.href = outputUrl;
    link.download = `${selectedFile.name.replace(/\.[^.]+$/, '')}-wanxzyy-vbr.mp4`;
    link.classList.remove('hidden');
    $('progressBar').style.width = '100%';
    $('status').textContent = `Selesai · ${(blob.size / 1048576).toFixed(2)} MB`;
  } catch (error) {
    console.error(error);
    $('status').textContent = `Gagal: ${error?.message || 'Encoder tidak tersedia di browser ini.'}`;
  } finally {
    startBtn.disabled = !selectedFile;
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
