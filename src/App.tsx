import { useEffect, useState, useRef, ChangeEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Settings, X, Upload, RotateCcw, Link as LinkIcon, Check, Film, Library, Globe, Play } from "lucide-react";
import { saveVideoBlob, getVideoBlob, deleteVideoBlob } from "./lib/videoStorage";
import pandaGif from "./assets/images/regenerated_image_1780822326351.gif";

interface VideoSource {
  type: "default" | "blob" | "custom_url";
  url: string;
  name?: string;
}

const DEFAULT_VIDEOS = [
  "/videos/video_0.mp4",
  "/videos/video_1.mp4",
  "/videos/video_2.mp4",
  "/videos/video_3.mp4"
];

export default function App() {
  const [yesClicked, setYesClicked] = useState(false);
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 0, y: 0 });
  const [noClicked, setNoClicked] = useState(false);

  // Background Video State Manager
  const [videoSources, setVideoSources] = useState<VideoSource[]>([
    { type: "default", url: DEFAULT_VIDEOS[0] },
    { type: "default", url: DEFAULT_VIDEOS[1] },
    { type: "default", url: DEFAULT_VIDEOS[2] },
    { type: "default", url: DEFAULT_VIDEOS[3] }
  ]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [urlInputs, setUrlInputs] = useState<string[]>(["", "", "", ""]);

  const fileInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  useEffect(() => {
    async function loadSavedVideos() {
      const sources: VideoSource[] = [];
      const updatedUrlInputs = ["", "", "", ""];
      for (let i = 0; i < 4; i++) {
        try {
          const blob = await getVideoBlob(i);
          if (blob) {
            const objectUrl = URL.createObjectURL(blob);
            const name = localStorage.getItem(`video-name-${i}`) || `Uploaded Clip ${i + 1}`;
            sources.push({ type: "blob", url: objectUrl, name });
            continue;
          }
        } catch (e) {
          console.error("Error reading stored videoblob:", i, e);
        }

        const customUrl = localStorage.getItem(`video-url-${i}`);
        if (customUrl) {
          sources.push({ type: "custom_url", url: customUrl });
          updatedUrlInputs[i] = customUrl;
          continue;
        }

        sources.push({ type: "default", url: DEFAULT_VIDEOS[i] });
      }
      setVideoSources(sources);
      setUrlInputs(updatedUrlInputs);
    }

    loadSavedVideos();

    return () => {
      videoSources.forEach(s => {
        if (s.type === "blob" && s.url.startsWith("blob:")) {
          URL.revokeObjectURL(s.url);
        }
      });
    };
  }, []);

  const handleNoHover = () => {
    // Generate random coordinates within a reasonable range (avoiding edges)
    const newX = Math.random() * 200 - 100; // -100 to 100
    const newY = Math.random() * 200 - 100;
    setNoButtonPosition({ x: newX, y: newY });
  };

  const handleNoClick = () => {
    setNoClicked(true);
    handleNoHover();
    setTimeout(() => setNoClicked(false), 2000);
  };

  const handleYesClick = () => {
    setYesClicked(true);
    triggerHeartBurst();
  };

  const handleFileUpload = async (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const updatedSources = [...videoSources];

    const oldSource = updatedSources[index];
    if (oldSource && oldSource.type === "blob" && oldSource.url.startsWith("blob:")) {
      URL.revokeObjectURL(oldSource.url);
    }

    updatedSources[index] = {
      type: "blob",
      url,
      name: file.name
    };
    setVideoSources(updatedSources);

    try {
      await saveVideoBlob(index, file);
      localStorage.setItem(`video-name-${index}`, file.name);
      localStorage.removeItem(`video-url-${index}`);

      const updatedUrlInputs = [...urlInputs];
      updatedUrlInputs[index] = "";
      setUrlInputs(updatedUrlInputs);
    } catch (err) {
      console.error("Failed to persist browser blob:", err);
    }
  };

  const handleUrlSubmit = async (index: number) => {
    const url = urlInputs[index].trim();
    if (!url) return;

    const updatedSources = [...videoSources];
    const oldSource = updatedSources[index];
    if (oldSource && oldSource.type === "blob" && oldSource.url.startsWith("blob:")) {
      URL.revokeObjectURL(oldSource.url);
    }

    updatedSources[index] = {
      type: "custom_url",
      url
    };
    setVideoSources(updatedSources);

    localStorage.setItem(`video-url-${index}`, url);
    localStorage.removeItem(`video-name-${index}`);
    await deleteVideoBlob(index);
  };

  const handleResetSlot = async (index: number) => {
    const updatedSources = [...videoSources];
    const oldSource = updatedSources[index];
    if (oldSource && oldSource.type === "blob" && oldSource.url.startsWith("blob:")) {
      URL.revokeObjectURL(oldSource.url);
    }

    updatedSources[index] = {
      type: "default",
      url: DEFAULT_VIDEOS[index]
    };
    setVideoSources(updatedSources);

    localStorage.removeItem(`video-url-${index}`);
    localStorage.removeItem(`video-name-${index}`);
    await deleteVideoBlob(index);

    const updatedUrlInputs = [...urlInputs];
    updatedUrlInputs[index] = "";
    setUrlInputs(updatedUrlInputs);
  };

  const triggerHeartBurst = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: any = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#ffb6c1', '#ffc0cb', '#ffe4e1', '#ffffff'],
        shapes: ['circle'],
        scalar: 1.2
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#ffb6c1', '#ffc0cb', '#ffe4e1', '#ffffff'],
        shapes: ['circle'],
        scalar: 1.2
      });
    }, 250);
  };

  return (
    <div id="app-root" className="relative min-h-screen w-full overflow-hidden bg-[#2d0b0e] font-serif text-white flex items-center justify-center">
      {/* Background Videos (2 left, 2 right) */}
      <div id="bg-videos-overlay" className="absolute inset-0 z-0 bg-black flex justify-between overflow-hidden">
        {/* Left Side (expanded for high visibility) */}
        <div id="video-container-left" className="w-[49%] md:w-[48%] h-full flex flex-col opacity-95 transition-opacity duration-500">
          <video key={videoSources[0]?.url} id="bg-video-left-1" src={videoSources[0]?.url} autoPlay loop muted playsInline className="w-full h-1/2 object-cover contrast-[1.1] brightness-[1.25] saturate-[1.15] transition-all" />
          <video key={videoSources[1]?.url} id="bg-video-left-2" src={videoSources[1]?.url} autoPlay loop muted playsInline className="w-full h-1/2 object-cover contrast-[1.1] brightness-[1.25] saturate-[1.15] transition-all" />
        </div>
        
        {/* Right Side (expanded for high visibility) */}
        <div id="video-container-right" className="w-[49%] md:w-[48%] h-full flex flex-col opacity-95 transition-opacity duration-500">
          <video key={videoSources[2]?.url} id="bg-video-right-1" src={videoSources[2]?.url} autoPlay loop muted playsInline className="w-full h-1/2 object-cover contrast-[1.1] brightness-[1.25] saturate-[1.15] transition-all" />
          <video key={videoSources[3]?.url} id="bg-video-right-2" src={videoSources[3]?.url} autoPlay loop muted playsInline className="w-full h-1/2 object-cover contrast-[1.1] brightness-[1.25] saturate-[1.15] transition-all" />
        </div>
        
        {/* Soft Dark Overlay with greatly reduced opacity so videos shine through vividly */}
        <div id="bg-gradient-overlay" className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,182,193,0.5)_0%,transparent_60%),radial-gradient(circle_at_80%_70%,rgba(183,110,121,0.5)_0%,transparent_60%),linear-gradient(to_bottom,rgba(45,11,14,0.4),rgba(45,11,14,0.6))]"></div>
      </div>

      {/* Floating Particles (Sparkles/Hearts effect) */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white shadow-[0_0_10px_2px_white] opacity-60"
            initial={{
              x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1000),
              y: typeof window !== "undefined" ? window.innerHeight + 100 : 1000,
              opacity: randomInRange(0.2, 0.6),
            }}
            animate={{
              y: -100,
              x: "+=" + (Math.random() * 100 - 50),
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: randomInRange(10, 20),
              repeat: Infinity,
              ease: "linear",
              delay: randomInRange(0, 5),
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <main id="main-content" className="relative z-10 w-full max-w-2xl px-4 py-12 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!yesClicked ? (
            <motion.div
              id="question-container"
              key="question"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="w-full relative"
            >
              <div className="absolute inset-0 hidden" />
              <div id="question-card" className="relative bg-[rgba(255,255,255,0.08)] backdrop-blur-[25px] border border-[rgba(255,255,255,0.15)] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] p-8 md:p-[60px] rounded-[40px] text-center text-white w-full max-w-[700px] z-10 mx-auto">
                
                {/* Cute Panda GIF (Placeholder) */}
                <motion.img 
                  id="panda-gif"
                  src={pandaGif} 
                  alt="Cute Panda" 
                  className="w-32 h-32 mx-auto rounded-full object-cover shadow-lg border-2 border-white/50 mb-6 bg-white"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                />

                <h2 id="main-subtitle" className="text-3xl font-light text-white italic mb-2">
                  Zoobie's Mamma ❤️
                </h2>

                <h1 id="main-title" className="text-white text-3xl md:text-4xl leading-relaxed mb-12 font-serif">
                  Do you love your husband (Kaif) everyday? ❤️
                </h1>

                <div id="action-buttons-group" className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-8 relative">
                  <motion.button
                    id="btn-yes"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleYesClick}
                    className="w-auto bg-[linear-gradient(135deg,#b76e79,#e5c1cd)] shadow-[0_0_20px_rgba(183,110,121,0.4)] text-white font-bold py-4 px-12 rounded-full transition-transform uppercase tracking-widest text-lg md:text-xl cursor-pointer"
                  >
                    YES ❤️
                  </motion.button>

                  <motion.button
                    id="btn-no"
                    animate={{ 
                      x: noButtonPosition.x, 
                      y: noButtonPosition.y 
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    onMouseEnter={handleNoHover}
                    onClick={handleNoClick}
                    className="w-auto bg-transparent border border-[rgba(255,255,255,0.3)] text-white/80 font-medium py-4 px-12 rounded-full tracking-widest uppercase text-lg md:text-xl cursor-pointer"
                  >
                    {noClicked ? "Try again 😝" : "NO 🙈"}
                  </motion.button>
                </div>


              </div>
            </motion.div>
          ) : (
            <motion.div
              id="letter-container"
              key="letter"
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full relative"
            >
              <div className="absolute inset-0 hidden" />
              <div id="letter-card" className="relative bg-[rgba(255,255,255,0.08)] backdrop-blur-[25px] border border-[rgba(255,255,255,0.15)] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] p-8 md:p-16 rounded-[40px] text-left text-white overflow-hidden max-w-[700px] z-10 mx-auto">
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none" />
                
                <motion.h2 
                  id="letter-header"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="text-2xl md:text-3xl font-serif text-white italic font-light mb-8 tracking-wide drop-shadow-sm"
                >
                  Zoobie's Mamma, ❤️
                </motion.h2>

                <div className="space-y-6 text-lg md:text-xl font-light text-white/90 leading-relaxed drop-shadow-sm">
                  <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}>
                    Jibone onek kichu change hote pare—time, situation, manus. Kintu ekta jinis ami kokhono change korte chai na, seta holo tomar proti amar love.
                  </motion.p>
                  
                  <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8 }}>
                    Tumi amar life-er emon ekta part hoye gecho jake chara amar din gulo imagine korao kothin. Tomar hashi amar happiness, tomar kosto amar chinta, ar tomar happiness amar shobcheye boro chawa.
                  </motion.p>

                  <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8 }}>
                    Hoyto ami perfect na. Vul kori, rag kori, tomake mon kharap-o kori. Kintu ekta jinis shobshomoy shotto thakbe—ami tomake kokhono iccha kore hurt korte chai na.
                  </motion.p>

                  <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 0.8 }}>
                    Tomar sathe katano protita moment amar kache special. Ar ami chai, joto jhogra, obhiman ba vul bojhabujhi ashuk na keno, amra jeno shobshomoy ekjon arekjoner hat dhore rakhi.
                  </motion.p>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: 2.0, duration: 0.8 }}
                    className="pt-4 font-normal text-rose-200"
                  >
                    <p>Thank you amar life-e ashar jonno.</p>
                    <p>Thank you amake bhalobashar jonno.</p>
                    <p>Thank you "ami" ke "amra" baniye dewar jonno.</p>
                  </motion.div>

                  <motion.p 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: 2.5, duration: 0.8 }}
                    className="pt-6 font-medium text-xl md:text-2xl text-white drop-shadow-md"
                  >
                    I love you today, tomorrow, and every day after that. ❤️
                  </motion.p>
                </div>

                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  transition={{ delay: 3.2, duration: 1 }}
                  className="mt-12 pt-6 border-t border-white/20 text-center"
                >
                  <p className="text-xl text-rose-100 font-serif italic">Forever Yours,</p>
                  <p className="text-4xl mt-3 font-serif font-medium bg-[linear-gradient(135deg,#f3e5f5,#b76e79)] text-transparent bg-clip-text tracking-widest">Kaif ❤️</p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating hearts generator for letter phase */}
      <AnimatePresence>
        {yesClicked && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 pointer-events-none z-20">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={`heart-${i}`}
                className="absolute text-pink-300/40 text-2xl"
                initial={{
                  x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1000),
                  y: typeof window !== "undefined" ? window.innerHeight + 100 : 1000,
                  scale: randomInRange(0.5, 1.5),
                  opacity: 0
                }}
                animate={{
                  y: -100,
                  x: "+=" + (Math.random() * 200 - 100),
                  opacity: [0, 0.8, 0],
                  rotate: [0, 45, -45, 0]
                }}
                transition={{
                  duration: randomInRange(15, 25),
                  repeat: Infinity,
                  ease: "linear",
                  delay: randomInRange(0, 10),
                }}
              >
                ❤️
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>



      {/* Video Management Drawer Overlay */}
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              id="settings-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm z-50 pointer-events-auto cursor-pointer"
            />

            {/* Sidebar Panel */}
            <motion.div
              id="settings-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="absolute top-0 right-0 h-full w-full max-w-md sm:max-w-lg bg-[#200407]/95 backdrop-blur-[30px] border-l border-white/10 shadow-[25px_0_50px_rgba(0,0,0,0.9)] z-50 p-6 md:p-8 flex flex-col pointer-events-auto select-none overflow-y-auto font-sans text-white text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <div>
                  <h2 className="text-xl font-semibold font-serif tracking-wide text-rose-100 flex items-center gap-2">
                    <Film className="w-5 h-5 text-pink-400" />
                    Configure Backdrops
                  </h2>
                  <p className="text-xs text-white/60 font-sans mt-0.5">
                    Customize the 4 background video slots on the sides
                  </p>
                </div>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-full border border-white/10 hover:border-white/25 transition-all text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Slot Cards List */}
              <div className="flex-1 space-y-6 overflow-y-auto pr-1">
                {[
                  { title: "Video 1: Left Background (Top Half)", index: 0 },
                  { title: "Video 2: Left Background (Bottom Half)", index: 1 },
                  { title: "Video 3: Right Background (Top Half)", index: 2 },
                  { title: "Video 4: Right Background (Bottom Half)", index: 3 },
                ].map((slot) => {
                  const current = videoSources[slot.index];
                  const hasCustom = current.type !== "default";

                  return (
                    <div
                      key={slot.index}
                      className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4 hover:border-white/15 transition-all"
                    >
                      {/* Slot Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-rose-100/90 font-serif">
                            {slot.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            {current.type === "blob" && (
                              <span className="text-[10px] bg-rose-500/20 text-rose-200 border border-rose-500/30 px-2 py-0.5 rounded-full font-sans flex items-center gap-1">
                                <Library className="w-3.5 h-3.5 text-rose-300" />
                                Local Upload
                              </span>
                            )}
                            {current.type === "custom_url" && (
                              <span className="text-[10px] bg-sky-500/20 text-sky-200 border border-sky-500/30 px-2 py-0.5 rounded-full font-sans flex items-center gap-1">
                                <Globe className="w-3.5 h-3.5 text-sky-300" />
                                Stream URL
                              </span>
                            )}
                            {current.type === "default" && (
                              <span className="text-[10px] bg-white/10 text-white/50 border border-white/5 px-2 py-0.5 rounded-full font-sans">
                                Factory Default
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Reset / Clear Button */}
                        {hasCustom && (
                          <button
                            onClick={() => handleResetSlot(slot.index)}
                            className="p-1 px-2.5 rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 text-xs flex items-center gap-1 transition-all cursor-pointer"
                            title="Reset to default clip"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reset
                          </button>
                        )}
                      </div>

                      {/* Small Live Loop Preview inside management slot */}
                      <div className="relative w-full h-16 rounded-lg bg-black/40 border border-white/5 overflow-hidden flex items-center justify-center">
                        <video
                          key={current.url}
                          src={current.url}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="absolute inset-0 w-full h-full object-cover opacity-60"
                        />
                        <div className="relative z-10 pointer-events-none flex items-center gap-2 px-3 py-1 bg-black/60 rounded-full text-[11px] border border-white/10 max-w-[85%] text-ellipsis overflow-hidden whitespace-nowrap">
                          {current.type === "blob" ? (
                            <>
                              <Library className="w-3 h-3 text-pink-400 shrink-0" />
                              <span className="truncate">{current.name}</span>
                            </>
                          ) : current.type === "custom_url" ? (
                            <>
                              <Globe className="w-3 h-3 text-sky-400 shrink-0" />
                              <span className="truncate uppercase">Custom Remote Stream</span>
                            </>
                          ) : (
                            <>
                              <Film className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">Default Aesthetic Loop</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Action Inputs */}
                      <div className="space-y-3 pt-1">
                        {/* 1. Micro local upload */}
                        <div>
                          <input
                            ref={fileInputRefs[slot.index]}
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleFileUpload(slot.index, e)}
                            className="hidden"
                          />
                          <button
                            onClick={() => fileInputRefs[slot.index].current?.click()}
                            className="w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 text-xs font-medium text-rose-100 flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5 text-pink-300" />
                            Upload MP4 / WebM File
                          </button>
                        </div>

                        {/* 2. Micro online URL link with apply option */}
                        <div className="flex gap-2">
                          <input
                            type="url"
                            placeholder="Or paste video link (https://...)"
                            value={urlInputs[slot.index]}
                            onChange={(e) => {
                              const updated = [...urlInputs];
                              updated[slot.index] = e.target.value;
                              setUrlInputs(updated);
                            }}
                            className="flex-1 bg-black/20 border border-white/10 hover:border-white/15 focus:border-pink-500/50 rounded-xl px-3 py-1.5 text-xs text-white/90 placeholder-white/40 focus:outline-none transition-all"
                          />
                          <button
                            onClick={() => handleUrlSubmit(slot.index)}
                            disabled={!urlInputs[slot.index].trim()}
                            className="p-2 aspect-square rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-rose-300 border border-pink-500/30 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer flex items-center justify-center"
                            title="Apply custom URL"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Help & Instruction footer info */}
              <div className="mt-6 pt-4 border-t border-white/10 text-xs text-rose-200/60 font-sans leading-relaxed space-y-1">
                <p>💡 <b>Pro-Tip:</b> Storing high-res offline videos is handled securely inside your local browser database.</p>
                <p>💫 Fallbacks play standard romantic loops if nothing is configured.</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper
function randomInRange(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
