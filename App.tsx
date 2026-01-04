
import React, { useState, useRef } from 'react';
import { generateStoryboard, generateImageForScene } from './services/geminiService';
import { Storyboard, UserPreferences, Scene } from './types';

interface VoiceOption {
  id: string;
  name: string;
  gender: string;
  description: string;
}

const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'Zephyr', name: 'Sunny (Zephyr)', gender: 'Nữ', description: 'Trẻ trung, năng động, thân thiện' },
  { id: 'Puck', name: 'Bestie (Puck)', gender: 'Nam', description: 'Trầm ấm, gần gũi như bạn thân' },
  { id: 'Kore', name: 'Professional (Kore)', gender: 'Nữ', description: 'Điềm tĩnh, chuyên nghiệp, uy tín' },
  { id: 'Charon', name: 'Mentor (Charon)', gender: 'Nam', description: 'Sâu sắc, quyền lực, truyền cảm hứng' },
  { id: 'Fenrir', name: 'Storyteller (Fenrir)', gender: 'Nam', description: 'Kể chuyện, mộc mạc, lôi cuốn' },
];

interface InputFieldProps {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  placeholder?: string;
  textarea?: boolean;
}

const InputField = ({ label, value, onChange, placeholder, textarea = false }: InputFieldProps) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
    {textarea ? (
      <textarea
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 outline-none transition"
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    ) : (
      <input
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 outline-none transition"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    )}
  </div>
);

interface SceneCardProps {
  scene: Scene;
  image?: string;
  onGenerateImage: (sceneNumber: number, prompt: string) => Promise<void>;
  isGeneratingImage: boolean;
}

// Fixed: Explicitly typed SceneCard as React.FC to handle the 'key' prop correctly in JSX
const SceneCard: React.FC<SceneCardProps> = ({ scene, image, onGenerateImage, isGeneratingImage }) => {
  const [localPrompt, setLocalPrompt] = useState(scene.technicalPrompt);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden backdrop-blur-sm hover:border-purple-500/50 transition-colors group">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
        <div className="md:col-span-1">
          <div className="aspect-[9/16] bg-slate-900 rounded-xl overflow-hidden relative border border-slate-700">
            {image ? (
              <img src={image} alt={`Scene ${scene.sceneNumber}`} className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                {isGeneratingImage ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mb-2"></div>
                ) : (
                  <svg className="w-12 h-12 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
                <p className="text-xs uppercase tracking-widest font-semibold">{isGeneratingImage ? 'Directing...' : 'No Preview'}</p>
                {!isGeneratingImage && (
                  <button 
                    onClick={() => onGenerateImage(scene.sceneNumber, localPrompt)}
                    className="mt-4 px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded text-xs transition"
                  >
                    Generate AI Image
                  </button>
                )}
              </div>
            )}
            {image && !isGeneratingImage && (
              <button 
                onClick={() => onGenerateImage(scene.sceneNumber, localPrompt)}
                className="absolute bottom-2 right-2 p-2 bg-black/50 hover:bg-black/80 text-white rounded-lg transition backdrop-blur-md opacity-0 group-hover:opacity-100"
                title="Regenerate Image"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </button>
            )}
          </div>
        </div>
        <div className="md:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="inline-block px-2 py-1 bg-purple-500/20 text-purple-400 text-[10px] font-bold rounded uppercase tracking-wider mb-1">
                  {scene.phase}
                </span>
                <h3 className="text-xl font-bold text-white">Scene {scene.sceneNumber.toString().padStart(2, '0')} <span className="text-slate-500 text-sm ml-2">({scene.duration})</span></h3>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Visual Idea</p>
                <p className="text-slate-300 italic text-sm leading-relaxed">{scene.visualIdea}</p>
              </div>
              
              <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-2 flex items-center">
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 005.93 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" /></svg>
                  Voiceover (Script)
                </p>
                <p className="text-purple-100 font-medium text-lg leading-snug">"{scene.script}"</p>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-slate-700/50">
            <div className="flex justify-between items-center mb-1">
              <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">Director Notes (Visual Prompt)</p>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="text-[10px] text-purple-400 font-bold hover:underline"
              >
                {isEditing ? 'Save' : 'Edit Prompt'}
              </button>
            </div>
            {isEditing ? (
              <textarea 
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-slate-400 font-mono focus:ring-1 focus:ring-purple-500 outline-none"
                value={localPrompt}
                onChange={(e) => setLocalPrompt(e.target.value)}
                rows={3}
              />
            ) : (
              <p className="text-slate-500 text-xs font-mono line-clamp-2 group-hover:line-clamp-none transition-all">{localPrompt}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [prefs, setPrefs] = useState<UserPreferences>({
    product: 'Kem dưỡng ẩm Vichy Aqualia Thermal',
    modelDesc: 'Nữ, 20-25 tuổi, phong cách dễ thương, gần gũi.',
    context: 'Phòng ngủ (Bedroom Vlog), ánh sáng ấm.',
    problem: 'Da khô, xỉn màu do lười skincare.',
    goal: 'Khoe da căng mướt sau khi dùng, rủ bạn thân mua cùng.',
    numScenes: 4,
    voiceName: 'Zephyr'
  });

  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [sceneImages, setSceneImages] = useState<Record<number, string>>({});
  const [generatingImages, setGeneratingImages] = useState<Record<number, boolean>>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPrefs(prev => ({ ...prev, referenceImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateStoryboard(prefs);
      setStoryboard(result);
      setSceneImages({});
    } catch (error) {
      console.error(error);
      alert("Failed to generate storyboard. Check API key or connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImage = async (sceneNumber: number, prompt: string) => {
    setGeneratingImages(prev => ({ ...prev, [sceneNumber]: true }));
    try {
      const img = await generateImageForScene(prompt, prefs.referenceImage);
      if (img) {
        setSceneImages(prev => ({ ...prev, [sceneNumber]: img }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingImages(prev => ({ ...prev, [sceneNumber]: false }));
    }
  };

  const handleGenerateAllImages = async () => {
    if (!storyboard) return;
    for (const scene of storyboard.scenes) {
      await handleGenerateImage(scene.sceneNumber, scene.technicalPrompt);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/30">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
                AI Video Director
              </h1>
              <p className="text-slate-400 text-sm">Pro Scripting & Visual Storyboarding</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={handleGenerate}
             disabled={loading}
             className="px-6 py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-lg shadow-purple-500/20 flex items-center"
           >
             {loading ? 'Thinking...' : 'Generate Project'}
             <svg className="ml-2 w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 sticky top-8">
            <h2 className="text-lg font-bold mb-6 flex items-center">
              <svg className="w-5 h-5 mr-2 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
              Configuration
            </h2>
            
            <InputField label="Sản phẩm" value={prefs.product} onChange={(v) => setPrefs({...prefs, product: v})} placeholder="Tên sản phẩm" />
            
            {/* Reference Image Upload */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-400 mb-2">Ảnh mẫu (Reference Image)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative w-full aspect-video rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/50 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500/50 transition overflow-hidden`}
              >
                {prefs.referenceImage ? (
                  <>
                    <img src={prefs.referenceImage} className="w-full h-full object-cover" alt="Reference" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                      <p className="text-white text-xs font-bold uppercase tracking-widest">Change Image</p>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <svg className="w-8 h-8 text-slate-600 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <p className="text-xs text-slate-500 uppercase font-bold">Upload Character/Style Ref</p>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
              </div>
            </div>

            <InputField label="Người mẫu & Phong cách" value={prefs.modelDesc} onChange={(v) => setPrefs({...prefs, modelDesc: v})} placeholder="e.g. Nữ trẻ, Gen Z, phong cách năng động" />
            <InputField label="Bối cảnh" value={prefs.context} onChange={(v) => setPrefs({...prefs, context: v})} placeholder="e.g. Studio tối giản" />
            
            {/* Voice Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-400 mb-2">Giọng đọc (AI Voice)</label>
              <div className="grid grid-cols-1 gap-2">
                {VOICE_OPTIONS.map(voice => (
                  <button
                    key={voice.id}
                    onClick={() => setPrefs({...prefs, voiceName: voice.id})}
                    className={`text-left p-3 rounded-xl border transition flex items-center gap-3 ${prefs.voiceName === voice.id ? 'bg-purple-600/20 border-purple-500' : 'bg-slate-900/50 border-slate-700 hover:border-slate-600'}`}
                  >
                    <div className={`w-2 h-2 rounded-full ${prefs.voiceName === voice.id ? 'bg-purple-500 animate-pulse' : 'bg-slate-600'}`}></div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{voice.name}</span>
                        <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 rounded uppercase font-bold">{voice.gender}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">{voice.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <InputField label="Vấn đề / Pain Point" value={prefs.problem} onChange={(v) => setPrefs({...prefs, problem: v})} textarea />
            <InputField label="Mục tiêu / Goal" value={prefs.goal} onChange={(v) => setPrefs({...prefs, goal: v})} />
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-400 mb-1">Số lượng cảnh ({prefs.numScenes})</label>
              <input 
                type="range" min="3" max="6" step="1" 
                value={prefs.numScenes} 
                onChange={(e) => setPrefs({...prefs, numScenes: parseInt(e.target.value)})}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          </div>
        </aside>

        {/* Storyboard View */}
        <main className="lg:col-span-8">
          {storyboard ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-3xl border border-slate-700 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-8 flex gap-2">
                  <span className="px-3 py-1 bg-purple-500/20 text-purple-400 text-xs font-bold rounded-full border border-purple-500/30 backdrop-blur-md">
                    Short-form Draft
                  </span>
                </div>
                
                <div className="flex flex-col gap-2 mb-8 pr-32">
                   <h2 className="text-4xl font-black text-white leading-tight">{storyboard.title}</h2>
                   <div className="flex flex-wrap gap-2 mt-4">
                     <div className="bg-slate-700/50 backdrop-blur-md text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-600 flex items-center">
                       <span className="w-2 h-2 rounded-full bg-blue-400 mr-2"></span>
                       {storyboard.style}
                     </div>
                     <div className="bg-slate-700/50 backdrop-blur-md text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-600 flex items-center">
                       <span className="w-2 h-2 rounded-full bg-pink-400 mr-2"></span>
                       {VOICE_OPTIONS.find(v => v.id === prefs.voiceName)?.name || prefs.voiceName}
                     </div>
                     <div className="bg-slate-700/50 backdrop-blur-md text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-600 flex items-center">
                       <span className="w-2 h-2 rounded-full bg-green-400 mr-2"></span>
                       Vertical {storyboard.aspectRatio}
                     </div>
                   </div>
                </div>

                <div className="flex justify-between items-center mb-6 pt-4 border-t border-slate-700/50">
                   <h3 className="text-slate-500 uppercase tracking-widest text-xs font-bold">Storyboard Scenes</h3>
                   <button 
                    onClick={handleGenerateAllImages}
                    className="text-xs font-bold text-purple-400 hover:text-purple-300 transition flex items-center"
                   >
                     <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     Generate Previews
                   </button>
                </div>

                <div className="space-y-6">
                  {storyboard.scenes.map((scene) => (
                    <SceneCard 
                      key={scene.sceneNumber} 
                      scene={scene} 
                      image={sceneImages[scene.sceneNumber]} 
                      isGeneratingImage={generatingImages[scene.sceneNumber] || false}
                      onGenerateImage={handleGenerateImage}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[600px] flex flex-col items-center justify-center bg-slate-800/20 border-2 border-dashed border-slate-700 rounded-3xl text-slate-500 p-12 text-center">
              {loading ? (
                <div className="flex flex-col items-center">
                  <div className="relative w-32 h-32 mb-10">
                    <div className="absolute inset-0 border-8 border-purple-500/10 rounded-full"></div>
                    <div className="absolute inset-0 border-8 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-4 border-4 border-pink-500/20 border-b-transparent rounded-full animate-spin [animation-duration:1s]"></div>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Director is writing...</h3>
                  <p className="text-slate-400 max-w-sm">Crafting scripts, storyboard pacing, and high-fidelity visual prompts for your video.</p>
                </div>
              ) : (
                <div className="max-w-md">
                  <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
                    <svg className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-300 mb-4">Start a New Project</h3>
                  <p className="text-slate-500 mb-8 leading-relaxed">Fill in the product details and voice preference to generate a professional short-form content plan in seconds.</p>
                  <div className="flex flex-wrap justify-center gap-4 opacity-40">
                    <div className="flex items-center gap-1 text-xs uppercase tracking-widest font-bold"><span className="w-2 h-2 bg-purple-500 rounded-full"></span> Scripting</div>
                    <div className="flex items-center gap-1 text-xs uppercase tracking-widest font-bold"><span className="w-2 h-2 bg-pink-500 rounded-full"></span> Storyboard</div>
                    <div className="flex items-center gap-1 text-xs uppercase tracking-widest font-bold"><span className="w-2 h-2 bg-blue-500 rounded-full"></span> AI Images</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
      
      <footer className="mt-20 py-12 border-t border-slate-800 text-center text-slate-500 text-sm">
        <p className="font-medium">AI Video Director & Content Engine</p>
        <p className="mt-1 opacity-50">Empowering creators with generative intelligence.</p>
      </footer>
    </div>
  );
}
