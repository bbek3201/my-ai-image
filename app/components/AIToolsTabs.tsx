"use client";

import { useState, useRef, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Sparkles,
  Trash2,
  RefreshCw,
  Upload,
  Loader2,
  MessageCircle,
  X,
  Send,
} from "lucide-react";
import { ResultSection } from "./ResultSection";

type TabKey = "analysis" | "ingredient" | "creator";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function AIToolsTabs() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [image, setImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [ingredientText, setIngredientText] = useState("");
  const [creatorText, setCreatorText] = useState("");
  const [loading, setLoading] = useState<Record<TabKey, boolean>>({
    analysis: false,
    ingredient: false,
    creator: false,
  });
  const [outputs, setOutputs] = useState<Record<TabKey, string>>({
    analysis: "First, enter your image to recognize an ingredients.",
    ingredient: "First, enter your text to recognize an ingredients.",
    creator: "First, enter your text to generate an image.",
  });
  const [createdImageUrl, setCreatedImageUrl] = useState<string | null>(null);

  // Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "How can I help you today?" },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(URL.createObjectURL(file));
    setImageFile(file);
  }

  const handleRefresh = () => {
    if (image) URL.revokeObjectURL(image);
    setImage(null);
    setImageFile(null);
    setOutputs((prev) => ({
      ...prev,
      analysis: "First, enter your image to recognize an ingredients.",
    }));
  };

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
    };
  }, [image]);

  async function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleAnalysisGenerate() {
    if (!imageFile) return;
    setLoading((prev) => ({ ...prev, analysis: true }));
    try {
      const base64 = await fileToBase64(imageFile);
      const res = await fetch("/api/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, mimeType: imageFile.type }),
      });
      const data = await res.json();
      setOutputs((prev) => ({
        ...prev,
        analysis: data.result ?? data.error ?? "Error occurred.",
      }));
    } catch {
      setOutputs((prev) => ({ ...prev, analysis: "Request failed." }));
    } finally {
      setLoading((prev) => ({ ...prev, analysis: false }));
    }
  }

  async function handleIngredientGenerate() {
    if (!ingredientText.trim()) return;
    setLoading((prev) => ({ ...prev, ingredient: true }));
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: ingredientText }),
      });
      const data = await res.json();
      setOutputs((prev) => ({
        ...prev,
        ingredient: data.result ?? data.error ?? "Error occurred.",
      }));
    } catch {
      setOutputs((prev) => ({ ...prev, ingredient: "Request failed." }));
    } finally {
      setLoading((prev) => ({ ...prev, ingredient: false }));
    }
  }

  async function handleCreatorGenerate() {
    if (!creatorText.trim()) return;
    setLoading((prev) => ({ ...prev, creator: true }));
    setCreatedImageUrl(null);
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: creatorText }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setCreatedImageUrl(data.imageUrl);
        setOutputs((prev) => ({ ...prev, creator: "" }));
      } else {
        setOutputs((prev) => ({
          ...prev,
          creator: data.error ?? "Image generation failed.",
        }));
      }
    } catch {
      setOutputs((prev) => ({ ...prev, creator: "Request failed." }));
    } finally {
      setLoading((prev) => ({ ...prev, creator: false }));
    }
  }

  async function handleChatSend() {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });
      const data = await res.json();
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.result ?? data.error ?? "Error occurred.",
        },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Request failed." },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="w-full min-h-screen bg-white font-sans">
      <header className="w-full border-b border-zinc-200 py-4 mb-12">
        <div className="mx-auto px-10">
          <h1 className="text-2xl font-[inter] text-zinc-900">AI tools</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-10 pb-12">
        <Tabs defaultValue="analysis" className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-12 bg-zinc-100 rounded-lg mb-6 p-1">
            <TabsTrigger
              value="analysis"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm transition-all"
            >
              Image analysis
            </TabsTrigger>
            <TabsTrigger
              value="ingredient"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm transition-all"
            >
              Ingredient recognition
            </TabsTrigger>
            <TabsTrigger
              value="creator"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm transition-all"
            >
              Image creator
            </TabsTrigger>
          </TabsList>

          {/* ANALYSIS */}
          <TabsContent value="analysis">
            <div className="flex justify-between items-center mb-2">
              <h2 className="flex items-center gap-2 text-xl font-semibold text-zinc-900">
                <Sparkles size={20} /> Image analysis
              </h2>
              <button
                onClick={handleRefresh}
                className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors"
              >
                <RefreshCw size={20} />
              </button>
            </div>
            {image ? (
              <div className="mb-6 relative w-fit">
                <img
                  src={image}
                  alt="Preview"
                  className="h-40 w-auto object-cover rounded-lg border border-zinc-200"
                />
                <button
                  onClick={() => {
                    setImage(null);
                    setImageFile(null);
                  }}
                  className="absolute bottom-2 right-2 bg-white p-1.5 rounded-md shadow-sm border border-zinc-200 hover:bg-zinc-50"
                >
                  <Trash2 size={16} className="text-zinc-600" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-between h-12 px-4 mb-6 rounded-md border border-zinc-200 bg-white text-sm text-zinc-500 hover:border-zinc-400 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-zinc-900 font-medium">Choose File</span>
                  <span className="text-zinc-400">JPG, PNG</span>
                </div>
                <Upload size={16} className="text-zinc-400" />
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="flex justify-end mb-6">
              <Button
                disabled={!image || loading.analysis}
                onClick={handleAnalysisGenerate}
                className="bg-zinc-900 text-white hover:bg-zinc-800 px-8"
              >
                {loading.analysis && (
                  <Loader2 size={16} className="animate-spin mr-2" />
                )}
                Generate
              </Button>
            </div>
            <ResultSection
              title="Here is the summary"
              body={outputs.analysis}
            />
          </TabsContent>

          {/* INGREDIENT */}
          <TabsContent value="ingredient">
            <h2 className="flex items-center gap-2 text-xl font-semibold mb-2 text-zinc-900">
              <Sparkles size={20} /> Ingredient recognition
            </h2>
            <Textarea
              value={ingredientText}
              onChange={(e) => setIngredientText(e.target.value)}
              placeholder="Хоолны орц найрлага бичих"
              className="mb-4 min-h-[120px] resize-none border-zinc-200"
            />
            <div className="flex justify-end mb-6">
              <Button
                disabled={!ingredientText.trim() || loading.ingredient}
                onClick={handleIngredientGenerate}
                className="bg-zinc-900 text-white hover:bg-zinc-800 px-8"
              >
                {loading.ingredient && (
                  <Loader2 size={16} className="animate-spin mr-2" />
                )}
                Generate
              </Button>
            </div>
            <ResultSection
              title="Identified Ingredients"
              body={outputs.ingredient}
            />
          </TabsContent>

          {/* CREATOR */}
          <TabsContent value="creator">
            <h2 className="flex items-center gap-2 text-xl font-semibold mb-2 text-zinc-900">
              <Sparkles size={20} /> Food image creator
            </h2>
            <Textarea
              value={creatorText}
              onChange={(e) => setCreatorText(e.target.value)}
              placeholder="Хоолны тайлбар"
              className="mb-4 min-h-[120px] resize-none border-zinc-200"
            />
            <div className="flex justify-end mb-6">
              <Button
                disabled={!creatorText.trim() || loading.creator}
                onClick={handleCreatorGenerate}
                className="bg-zinc-900 text-white hover:bg-zinc-800 px-8"
              >
                {loading.creator && (
                  <Loader2 size={16} className="animate-spin mr-2" />
                )}
                Generate
              </Button>
            </div>
            {createdImageUrl ? (
              <div className="mt-4">
                <p className="text-sm font-medium text-zinc-500 mb-2">Result</p>
                <img
                  src={createdImageUrl}
                  alt="Generated"
                  className="w-full rounded-lg border border-zinc-200"
                />
              </div>
            ) : (
              <ResultSection title="Result" body={outputs.creator} />
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* CHAT BUTTON */}
      <button
        onClick={() => setChatOpen((v) => !v)}
        className="fixed bottom-6 right-6 w-12 h-12 bg-zinc-900 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-zinc-700 transition-colors z-50"
      >
        <MessageCircle size={22} />
      </button>

      {/* CHAT POPUP */}
      {chatOpen && (
        <div className="fixed bottom-20 right-6 w-80 bg-white rounded-2xl shadow-2xl border border-zinc-200 flex flex-col z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
            <span className="font-semibold text-zinc-900 text-sm">
              Chat assistant
            </span>
            <button
              onClick={() => setChatOpen(false)}
              className="text-zinc-400 hover:text-zinc-700"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 max-h-80">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-zinc-900 text-white rounded-br-sm"
                      : "bg-zinc-100 text-zinc-800 rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-zinc-100 px-3 py-2 rounded-2xl rounded-bl-sm">
                  <Loader2 size={14} className="animate-spin text-zinc-400" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="flex items-center gap-2 px-3 py-3 border-t border-zinc-100">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleChatSend()}
              placeholder="Type your message..."
              className="flex-1 text-sm bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:border-zinc-400 transition-colors"
            />
            <button
              onClick={handleChatSend}
              disabled={!chatInput.trim() || chatLoading}
              className="w-8 h-8 bg-zinc-900 text-white rounded-lg flex items-center justify-center hover:bg-zinc-700 disabled:opacity-40 transition-colors"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
