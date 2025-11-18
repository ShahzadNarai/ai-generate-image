import { useState } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateImage = async (e) => {
    e.preventDefault();

    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setLoading(true);
    setError("");
    setImage("");

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate image");
      }

      setImage(data.image);
      setPrompt("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !loading) {
      generateImage(e);
    }
  };

  const downloadImage = () => {
    if (image) {
      const link = document.createElement("a");
      link.href = image;
      link.download = `ai-generated-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <main className="min-h-screen relative bg-gradient-to-br from-[#0e0e0f] via-[#1a1a1b] to-[#1a1a1b] text-white overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] bg-gradient-to-br from-purple-600/20 to-indigo-500/10 rounded-full blur-3xl"></div>
      <div className="absolute top-[-200px] right-[-200px] w-[600px] h-[600px] bg-gradient-to-br from-pink-600/20 to-purple-500/10 rounded-full blur-3xl"></div>

      {/* Navigation */}
      <nav className="relative z-20 max-w-6xl mx-auto mt-6 flex items-center justify-center px-6 py-3">
        <div className="px-6 py-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-lg">
          <h1 className="flex justify-center text-center items-center text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
            AI Image Generator
          </h1>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12 flex flex-col items-center">
        <div className="text-center mb-10">
          <h2 className="text-4xl md:text-5xl font-semibold mb-3 py-2 bg-gradient-to-r from-purple-400 to-pink-300 text-transparent bg-clip-text">
            Turn your imagination into images
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto">
            Generate stunning images from text prompts using advanced AI
            technology. Create art, designs, and visuals effortlessly.
          </p>
        </div>
      </div>

      {/* Input Section */}
      <div className="max-w-3xl mx-auto mb-8 px-6">
        <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-lg border border-white/10 shadow-xl">
          <form onSubmit={generateImage} className="relative flex items-center">
            <input
              className="flex-1 w-full py-3 px-4 pr-28 md:py-4 md:px-6 md:pr-32 text-base md:text-lg rounded-2xl bg-white/10 backdrop-blur-xl text-white placeholder:text-white/50 border border-white/20 focus:border-white/40 focus:outline-none disabled:opacity-50 transition-all"
              type="text"
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              value={prompt}
              placeholder="Describe your image... (e.g., futuristic city at sunset)"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2 py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-2xl text-white font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Generating..." : "Generate"}
            </button>
          </form>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="max-w-3xl mx-auto mb-8 px-6">
          <div className="p-4 rounded-xl bg-red-500/20 border border-red-400/30 text-red-300 backdrop-blur-lg text-center">
            {error}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="max-w-3xl mx-auto mb-8 px-6">
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-white/10 border-t-purple-500 rounded-full animate-spin"></div>
            <p className="text-white/70 mt-4 animate-pulse">
              Generating your image, please wait...
            </p>
          </div>
        </div>
      )}

      {/* Generated Image */}
      {image && !loading && (
        <div className="max-w-3xl mx-auto px-6 transition-all duration-300">
          <div className="rounded-3xl overflow-hidden bg-white/5 border border-white/10 backdrop-blur-lg shadow-2xl p-4">
            <img
              src={image}
              alt="Generated"
              className="w-full h-auto rounded-2xl shadow-lg"
            />
          </div>
          <div className="my-6 text-center">
            <button
              onClick={downloadImage}
              className="inline-block bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-2xl font-semibold border border-white/20 transition-all"
            >
              Download Image
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
