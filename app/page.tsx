"use client";
import { useState, useRef, ChangeEvent } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [mode, setMode] = useState<"roast" | "recipe">("roast");
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [voiceMode, setVoiceMode] = useState<string>("gremlin");
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    stopSpeaking();
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult("");
  }

  async function analyzePhoto() {
    if (!file) return;
    stopSpeaking();
    setLoading(true);
    setResult("");

    const formData = new FormData();
    formData.append("image", file);
    formData.append("mode", mode);

    const res = await fetch("/api/analyze", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    setResult(data.result || data.error);
    setLoading(false);
  }

  async function speakResult() {
    if (!result) return;
    stopSpeaking();
    setIsSpeaking(true);

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: result, mode: voiceMode }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsSpeaking(false);
      audio.play();
    } catch {
      setIsSpeaking(false);
    }
  }

  function stopSpeaking() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
  }

  function downloadRoastCard() {
    if (!preview || !result) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 1080;
    canvas.height = 1350;

    // Background
    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(mode === "roast" ? "🔥 RATE MY PLATE" : "🍳 5-MIN RECIPE", 60, 95);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      // Draw uploaded image (centered crop inside 960x560 box)
      const boxX = 60, boxY = 130, boxW = 960, boxH = 540;
      const scale = Math.max(boxW / img.width, boxH / img.height);
      const w = img.width * scale;
      const h = img.height * scale;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 24);
      ctx.clip();
      ctx.drawImage(img, boxX + (boxW - w) / 2, boxY + (boxH - h) / 2, w, h);
      ctx.restore();

      // Wrap and draw AI text
      ctx.fillStyle = "#e4e4e7";
      ctx.font = "32px sans-serif";
      const maxWidth = 960;
      const lineHeight = 46;
      let y = 735;

      const paragraphs = result.replace(/\*\*/g, "").split("\n");
      for (const para of paragraphs) {
        const words = para.split(" ");
        let line = "";
        for (const word of words) {
          const testLine = line + word + " ";
          if (ctx.measureText(testLine).width > maxWidth && line !== "") {
            ctx.fillText(line, 60, y);
            line = word + " ";
            y += lineHeight;
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line, 60, y);
        y += lineHeight + 10;
        if (y > 1250) break;
      }

      // Footer
      ctx.fillStyle = "#71717a";
      ctx.font = "24px sans-serif";
      ctx.fillText("Built with Next.js + Gemini Vision", 60, 1300);

      // Trigger download
      const link = document.createElement("a");
      link.download = `rate-my-plate-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = preview;
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex justify-center p-6">
      <div className="w-full max-w-md space-y-5">
        <h1 className="text-2xl font-bold">Rate My Plate 📸</h1>

        {/* Mode Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setMode("roast")}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
              mode === "roast" ? "bg-rose-600" : "bg-zinc-900 border border-zinc-800"
            }`}
          >
            🔥 Roast My Meal
          </button>
          <button
            onClick={() => setMode("recipe")}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
              mode === "recipe" ? "bg-emerald-600" : "bg-zinc-900 border border-zinc-800"
            }`}
          >
            🍳 5-Min Recipe
          </button>
        </div>

        {/* Preview Box */}
        {preview && (
          <img
            src={preview}
            alt="Preview"
            className="w-full max-h-64 object-cover rounded-xl border border-zinc-800"
          />
        )}

        {/* Camera + Upload Buttons */}
        <div className="flex gap-2">
          <label className="flex-1 py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-center text-sm font-semibold cursor-pointer">
            📷 Snap Photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          <label className="flex-1 py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-center text-sm font-semibold cursor-pointer">
            🖼️ Upload Image
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Analyze Button */}
        <button
          onClick={analyzePhoto}
          disabled={!file || loading}
          className="w-full p-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold cursor-pointer disabled:opacity-50"
        >
          {loading ? "Inspecting photo..." : "Analyze Photo"}
        </button>

        {/* AI Result + Voice + Download Card */}
        {result && (
          <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 space-y-3">
            <p className="text-sm text-zinc-200 whitespace-pre-line">{result}</p>

            <div className="flex items-center gap-2 pt-3 border-t border-zinc-800">
              <select
                value={voiceMode}
                onChange={(e) => setVoiceMode(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-zinc-200 outline-none"
              >
                <option value="gremlin">👹 Unhinged Gremlin</option>
                <option value="villain">😈 British Villain</option>
                <option value="tiktok">📱 TikTok Narrator</option>
                <option value="aussie">🦘 Chaotic Aussie</option>
              </select>

              <button
                onClick={isSpeaking ? stopSpeaking : speakResult}
                className="flex-1 py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold cursor-pointer"
              >
                {isSpeaking ? "⏹️ Stop" : "🔊 Read Aloud"}
              </button>
            </div>

            <button
              onClick={downloadRoastCard}
              className="w-full py-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-xs font-semibold cursor-pointer"
            >
              ⬇️ Download Shareable Roast Card
            </button>
          </div>
        )}
      </div>
    </main>
  );
}