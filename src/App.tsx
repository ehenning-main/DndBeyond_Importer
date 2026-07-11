import React, { useState, useEffect } from "react";
import { 
  Import, 
  Link2, 
  FileText, 
  Sparkles, 
  Shield, 
  Heart, 
  Swords, 
  Backpack, 
  Flame, 
  Search, 
  User, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  ExternalLink, 
  Clock, 
  Compass, 
  BookOpen, 
  Info,
  ChevronDown,
  ChevronUp,
  Download,
  Copy
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CharacterData, StatDetail, CharacterClasses } from "./types";

// Standard demo characters so users can experience the app immediately
const DEMO_CHARACTERS: Record<string, CharacterData> = {
  vax: {
    name: "Vax'ildan",
    avatarUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    race: "Half-Elf",
    classes: [
      { className: "Rogue", level: 5, subclass: "Assassin" },
      { className: "Paladin", level: 2 }
    ],
    level: 7,
    hp: { max: 59, current: 59, temp: 0 },
    stats: {
      strength: { base: 10, bonus: 0, override: 0, total: 10 },
      dexterity: { base: 18, bonus: 2, override: 0, total: 20 },
      constitution: { base: 14, bonus: 0, override: 0, total: 14 },
      intelligence: { base: 12, bonus: 0, override: 0, total: 12 },
      wisdom: { base: 14, bonus: 0, override: 0, total: 14 },
      charisma: { base: 14, bonus: 1, override: 0, total: 15 }
    },
    inventory: [
      { name: "Dagger of Venom", description: "You gain a +1 bonus to attack and damage rolls made with this magic weapon. You can use an action to cause thick, black poison to coat the blade.", quantity: 1, equipped: true, type: "Weapon", rarity: "Rare" },
      { name: "Studded Leather Armor", description: "Standard leather armor reinforced with metal studs.", quantity: 1, equipped: true, type: "Armor", rarity: "Common" },
      { name: "Boots of Haste", description: "While wearing these boots, you can click your heels together as a bonus action to gain the benefits of the Haste spell for 1 minute.", quantity: 1, equipped: true, type: "Wondrous Item", rarity: "Very Rare" },
      { name: "Potion of Healing", description: "A character who drinks the magical red fluid in this vial regains 2d4 + 2 hit points.", quantity: 3, equipped: false, type: "Potion", rarity: "Common" },
      { name: "Thieves' Tools", description: "Proficiency with these tools lets you add your proficiency bonus to any ability checks you make to disarm traps or open locks.", quantity: 1, equipped: false, type: "Tool", rarity: "Common" }
    ],
    spells: [
      { name: "Searing Smite", level: 1, school: "Evocation", description: "The next time you hit a creature with a melee weapon attack, your weapon flares with white-hot intensity, dealing an extra 1d6 fire damage.", range: "Self", castingTime: "1 Bonus Action", components: ["V"] },
      { name: "Detect Evil and Good", level: 1, school: "Divination", description: "For the duration, you know if there is an aberration, celestial, elemental, fey, fiend, or undead within 30 feet of you.", range: "Self", castingTime: "1 Action", components: ["V", "S"] }
    ],
    sourceType: "auto",
    importedAt: new Date().toISOString()
  },
  gandalf: {
    name: "Gandalf the Grey",
    avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    race: "Maiar (Aasimar)",
    classes: [
      { className: "Wizard", level: 9, subclass: "School of Evocation" }
    ],
    level: 9,
    hp: { max: 62, current: 48, temp: 5 },
    stats: {
      strength: { base: 12, bonus: 0, override: 0, total: 12 },
      dexterity: { base: 14, bonus: 0, override: 0, total: 14 },
      constitution: { base: 14, bonus: 1, override: 0, total: 15 },
      intelligence: { base: 18, bonus: 2, override: 0, total: 20 },
      wisdom: { base: 16, bonus: 0, override: 0, total: 16 },
      charisma: { base: 15, bonus: 1, override: 0, total: 16 }
    },
    inventory: [
      { name: "Glamdring (Longsword)", description: "This magical longsword glows with a pale light when orcs are near. It grants a +2 bonus to attack and damage rolls.", quantity: 1, equipped: true, type: "Weapon", rarity: "Legendary" },
      { name: "Wizard Staff", description: "An ornate wooden staff used to focus spellcasting power. Can be used as a quarterstaff.", quantity: 1, equipped: true, type: "Staff", rarity: "Common" },
      { name: "Ring of Fire (Narya)", description: "One of the Three Rings of the Elves. Gives the wearer resistance to fire damage and inspires courage in allies.", quantity: 1, equipped: true, type: "Ring", rarity: "Artifact" },
      { name: "Grey Cloak & Hat", description: "Traveler's clothing, dusty grey, offering a modest buffer against rough weather.", quantity: 1, equipped: true, type: "Gear", rarity: "Common" },
      { name: "Pipe & Weed", description: "A wooden pipe and pouch of Old Toby. Smoking helps clear the mind during short rests.", quantity: 1, equipped: false, type: "Item", rarity: "Common" }
    ],
    spells: [
      { name: "Light", level: 0, school: "Evocation", description: "Touch an object. It sheds bright light in a 20-foot radius and dim light for an additional 20 feet.", range: "Touch", castingTime: "1 Action", components: ["V", "M"] },
      { name: "Fire Bolt", level: 0, school: "Evocation", description: "You hurl a mote of fire at a creature or object within range. On a hit, the target takes 2d10 fire damage.", range: "120 ft", castingTime: "1 Action", components: ["V", "S"] },
      { name: "Shield", level: 1, school: "Abjuration", description: "An invisible barrier of magical force appears. Until the start of your next turn, you have a +5 bonus to AC.", range: "Self", castingTime: "1 Reaction", components: ["V", "S"] },
      { name: "Misty Step", level: 2, school: "Conjuration", description: "Briefly surrounded by silvery mist, you teleport up to 30 feet to an unoccupied space you can see.", range: "Self", castingTime: "1 Bonus Action", components: ["V"] },
      { name: "Fireball", level: 3, school: "Evocation", description: "A bright streak flashes from your pointing finger to a point you choose. It explodes in a 20ft sphere dealing 8d6 fire damage.", range: "150 ft", castingTime: "1 Action", components: ["V", "S", "M"] },
      { name: "Cone of Cold", level: 5, school: "Evocation", description: "A blast of cold air erupts from your hands. Each creature in a 60-foot cone must make a Constitution saving throw, taking 8d8 cold damage on a failed save.", range: "Self (60-foot cone)", castingTime: "1 Action", components: ["V", "S", "M"] }
    ],
    sourceType: "auto",
    importedAt: new Date().toISOString()
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"auto" | "ai" | "json">("auto");
  const [autoInput, setAutoInput] = useState("");
  const [pasteJsonInput, setPasteJsonInput] = useState("");
  const [pasteTextInput, setPasteTextInput] = useState("");
  
  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  
  // UI filter states for character stats display
  const [inventoryFilter, setInventoryFilter] = useState("all");
  const [inventorySearch, setInventorySearch] = useState("");
  const [spellSearch, setSpellSearch] = useState("");
  const [activeSpellLevel, setActiveSpellLevel] = useState<string>("all");
  const [expandedSpell, setExpandedSpell] = useState<string | null>(null);

  // Load Gandalf demo on startup to keep interface warm
  useEffect(() => {
    setCharacter(DEMO_CHARACTERS.gandalf);
  }, []);

  const handleDemoLoad = (demoKey: "vax" | "gandalf") => {
    setError(null);
    setCharacter(DEMO_CHARACTERS[demoKey]);
    setImportSuccess(true);
    setTimeout(() => setImportSuccess(false), 3000);
  };

  const handleAutoImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!autoInput.trim()) return;

    setIsLoading(true);
    setError(null);
    setCharacter(null);

    try {
      const response = await fetch(`/api/import/auto?query=${encodeURIComponent(autoInput.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Server responded with status ${response.status}`);
      }

      setCharacter(data);
      setImportSuccess(true);
      setAutoInput("");
      setTimeout(() => setImportSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to import character. Make sure the character ID is correct and set to Public on D&D Beyond.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasteJsonImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteJsonInput.trim()) return;

    setIsLoading(true);
    setError(null);
    setCharacter(null);

    try {
      const response = await fetch("/api/import/paste-json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ json: pasteJsonInput.trim() })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Server responded with status ${response.status}`);
      }

      setCharacter(data);
      setImportSuccess(true);
      setPasteJsonInput("");
      setTimeout(() => setImportSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to parse and import JSON.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAiTextImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteTextInput.trim() || pasteTextInput.trim().length < 20) {
      setError("Please paste a larger snippet of text to allow the AI parser to analyze it.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCharacter(null);

    try {
      const response = await fetch("/api/import/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pasteTextInput.trim() })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Server responded with status ${response.status}`);
      }

      setCharacter(data);
      setImportSuccess(true);
      setPasteTextInput("");
      setTimeout(() => setImportSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to analyze and parse character text with Gemini AI.");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to calculate score modifier
  const getMod = (score: number) => {
    const val = Math.floor((score - 10) / 2);
    return val >= 0 ? `+${val}` : `${val}`;
  };

  // Filter Inventory
  const filteredInventory = character?.inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(inventorySearch.toLowerCase()) || 
                          item.description.toLowerCase().includes(inventorySearch.toLowerCase());
    if (!matchesSearch) return false;

    if (inventoryFilter === "all") return true;
    if (inventoryFilter === "equipped") return item.equipped;
    if (inventoryFilter === "weapons") return item.type?.toLowerCase().includes("weapon");
    if (inventoryFilter === "armor") return item.type?.toLowerCase().includes("armor");
    if (inventoryFilter === "magic") return ["rare", "very rare", "legendary", "artifact"].includes(item.rarity?.toLowerCase() || "");
    return true;
  }) || [];

  // Group Spells by Level
  const spellsByLevel: Record<number, typeof character.spells> = {};
  if (character?.spells) {
    character.spells.forEach(spell => {
      const lvl = spell.level;
      if (!spellsByLevel[lvl]) {
        spellsByLevel[lvl] = [];
      }
      spellsByLevel[lvl].push(spell);
    });
  }

  const spellLevels = Object.keys(spellsByLevel).map(Number).sort((a, b) => a - b);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans antialiased selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* Golden/Amber Glow Accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-red-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="border-b border-neutral-800/60 bg-neutral-900/40 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center shadow-lg shadow-amber-500/10 border border-amber-400/20">
              <Flame className="w-6 h-6 text-neutral-950 fill-amber-300" />
            </div>
            <div>
              <h1 className="font-display text-xl tracking-wider text-amber-100 font-bold">D&D Beyond Importer</h1>
              <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">Digital Sheet Sync & Parser</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400 font-medium">Quick Load Demos:</span>
            <button 
              onClick={() => handleDemoLoad("vax")}
              className="text-xs px-2.5 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 hover:text-amber-200 border border-neutral-700 transition"
              id="btn-demo-vax"
            >
              Vax'ildan (Rogue)
            </button>
            <button 
              onClick={() => handleDemoLoad("gandalf")}
              className="text-xs px-2.5 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 hover:text-amber-200 border border-neutral-700 transition"
              id="btn-demo-gandalf"
            >
              Gandalf (Wizard)
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        
        {/* LEFT COLUMN: Import Panels */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-xl p-5 backdrop-blur-sm shadow-xl">
            <div className="mb-4">
              <h2 className="font-display text-lg tracking-wide text-amber-200 flex items-center gap-2 font-bold">
                <Import className="w-5 h-5 text-amber-500" /> Import Character Sheet
              </h2>
              <p className="text-xs text-neutral-400 mt-1">Select your preferred import option below.</p>
            </div>

            {/* Tab Selectors */}
            <div className="grid grid-cols-3 bg-neutral-950 p-1 rounded-lg border border-neutral-800/50 mb-5">
              <button 
                onClick={() => { setActiveTab("auto"); setError(null); }}
                className={`py-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition ${activeTab === "auto" ? "bg-amber-500 text-neutral-950 font-bold" : "text-neutral-400 hover:text-neutral-100"}`}
                id="tab-auto"
              >
                <Link2 className="w-3.5 h-3.5" /> Auto URL
              </button>
              <button 
                onClick={() => { setActiveTab("ai"); setError(null); }}
                className={`py-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition ${activeTab === "ai" ? "bg-amber-500 text-neutral-950 font-bold" : "text-neutral-400 hover:text-neutral-100"}`}
                id="tab-ai"
              >
                <Sparkles className="w-3.5 h-3.5" /> AI Parser
              </button>
              <button 
                onClick={() => { setActiveTab("json"); setError(null); }}
                className={`py-2 text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition ${activeTab === "json" ? "bg-amber-500 text-neutral-950 font-bold" : "text-neutral-400 hover:text-neutral-100"}`}
                id="tab-json"
              >
                <FileText className="w-3.5 h-3.5" /> Paste JSON
              </button>
            </div>

            {/* TAB 1: Auto Link / ID */}
            {activeTab === "auto" && (
              <form onSubmit={handleAutoImport} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1.5">D&D Beyond Character URL or ID</label>
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="e.g., https://www.dndbeyond.com/characters/98765432"
                      value={autoInput}
                      onChange={(e) => setAutoInput(e.target.value)}
                      className="w-full bg-neutral-950 text-xs text-neutral-200 border border-neutral-800 rounded-lg py-2.5 pl-3 pr-10 focus:outline-none focus:border-amber-500 transition placeholder:text-neutral-600 font-mono"
                      id="input-auto-query"
                    />
                    <Link2 className="absolute right-3 top-3 w-4 h-4 text-neutral-600" />
                  </div>
                  <div className="mt-3 p-3 bg-neutral-950/40 rounded-lg border border-neutral-800/40 text-[11px] text-neutral-400 space-y-1">
                    <p className="font-semibold text-amber-300 flex items-center gap-1">
                      <Info className="w-3 h-3" /> Requirements:
                    </p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      <li>Character's privacy setting must be <strong className="text-neutral-200">Public</strong>.</li>
                      <li>To toggle: click Character Name on DDB → <em className="not-italic text-amber-200 font-medium">Preferences</em> → <em className="not-italic text-amber-200 font-medium">Character Privacy</em> → <em className="not-italic text-amber-200 font-medium">Public</em>.</li>
                    </ul>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isLoading || !autoInput.trim()}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 text-xs font-bold py-2.5 rounded-lg hover:from-amber-400 hover:to-amber-500 transition shadow-lg shadow-amber-500/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  id="btn-auto-import"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                      Contacting D&D Beyond...
                    </>
                  ) : (
                    <>
                      <Import className="w-4 h-4" /> Import Character
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 2: AI Parser */}
            {activeTab === "ai" && (
              <form onSubmit={handleAiTextImport} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1.5">Copy/Paste Sheet Text (Unstructured)</label>
                  <textarea 
                    placeholder="Paste anything here! Examples:
- Copy-pasted text from your active D&D Beyond page (Ctrl+A / Ctrl+C)
- PDF exported text snippet
- Stat breakdown block"
                    rows={8}
                    value={pasteTextInput}
                    onChange={(e) => setPasteTextInput(e.target.value)}
                    className="w-full bg-neutral-950 text-xs text-neutral-200 border border-neutral-800 rounded-lg p-3 focus:outline-none focus:border-amber-500 transition placeholder:text-neutral-600 font-sans"
                    id="textarea-ai-text"
                  />
                  <p className="text-[10px] text-neutral-400 mt-1.5">Gemini 3.5 Flash will automatically parse details, spells, and items from the text block.</p>
                </div>

                <button 
                  type="submit"
                  disabled={isLoading || !pasteTextInput.trim()}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 text-xs font-bold py-2.5 rounded-lg hover:from-amber-400 hover:to-amber-500 transition shadow-lg shadow-amber-500/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  id="btn-ai-import"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                      Gemini is studying the parchment...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 fill-neutral-950" /> Let Gemini AI Parse Text
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 3: Paste JSON */}
            {activeTab === "json" && (
              <form onSubmit={handlePasteJsonImport} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1.5">Raw D&D Beyond Character JSON</label>
                  <textarea 
                    placeholder="Paste the raw JSON object from character-service..."
                    rows={8}
                    value={pasteJsonInput}
                    onChange={(e) => setPasteJsonInput(e.target.value)}
                    className="w-full bg-neutral-950 text-[11px] text-neutral-300 border border-neutral-800 rounded-lg p-3 focus:outline-none focus:border-amber-500 transition placeholder:text-neutral-600 font-mono"
                    id="textarea-raw-json"
                  />
                  <div className="mt-3 p-3 bg-neutral-950/40 rounded-lg border border-neutral-800/40 text-[11px] text-neutral-400 space-y-1.5">
                    <p className="font-semibold text-amber-300 flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5" /> Bypass Cloudflare / Direct Paste Method:
                    </p>
                    <ol className="list-decimal pl-4 space-y-1">
                      <li>Extract your character ID from your sheet URL (e.g., 12345678).</li>
                      <li>Visit <a href="https://character-service.dndbeyond.com/character/v5/character/98765432" target="_blank" rel="noreferrer" className="text-amber-400 underline hover:text-amber-300">character-service.dndbeyond.com/character/v5/character/YOUR_ID</a> (replace with your ID).</li>
                      <li>Select all (Ctrl+A), copy (Ctrl+C), and paste the JSON block above. This method bypasses Cloudflare browser blocks!</li>
                    </ol>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isLoading || !pasteJsonInput.trim()}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 text-xs font-bold py-2.5 rounded-lg hover:from-amber-400 hover:to-amber-500 transition shadow-lg shadow-amber-500/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  id="btn-json-import"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                      Parsing JSON...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" /> Load Raw JSON
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Loading / Success / Error Messages */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-4 p-3 bg-red-950/30 border border-red-900/50 rounded-lg flex gap-3 text-xs text-red-200"
                  id="div-error-msg"
                >
                  <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                  <div>
                    <span className="font-bold">Import Error:</span>
                    <p className="mt-1 leading-relaxed text-neutral-300">{error}</p>
                    {activeTab === "auto" && (
                      <button 
                        onClick={() => setActiveTab("json")}
                        className="mt-2 text-[11px] font-bold text-amber-400 hover:underline flex items-center gap-1"
                      >
                        Try the fail-safe Copy/Paste JSON method instead &rarr;
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {importSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-4 p-3 bg-emerald-950/30 border border-emerald-900/50 rounded-lg flex gap-2.5 text-xs text-emerald-200"
                  id="div-success-msg"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  <div>
                    <span className="font-bold">Sync successful!</span>
                    <p className="text-neutral-300 mt-0.5">Character loaded successfully. Verify stats in the adjacent panel.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* D&D Beyond Tips Card */}
          <div className="bg-neutral-900/30 border border-neutral-800/40 rounded-xl p-5 text-xs text-neutral-400 space-y-3">
            <h3 className="font-display text-xs uppercase tracking-wider text-neutral-300 font-bold flex items-center gap-2">
              <Compass className="w-4 h-4 text-neutral-500" /> Adventurer Tips
            </h3>
            <p>D&D Beyond holds deep data variables. When sync is successful, our system compiles racial bonuses, ASI, class attributes, active inventory equipment, and multi-sourced spells in seconds.</p>
            <p className="text-[11px] border-t border-neutral-800/50 pt-2.5">
              💡 <span className="text-neutral-300">Stuck?</span> Just hit either <strong className="text-amber-400/80 font-semibold cursor-pointer" onClick={() => handleDemoLoad("vax")}>Vax'ildan</strong> or <strong className="text-amber-400/80 font-semibold cursor-pointer" onClick={() => handleDemoLoad("gandalf")}>Gandalf</strong> demo buttons at the top to explore a pre-populated character sheet instantly!
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Character Sheet View */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            {character ? (
              <motion.div 
                key={character.name}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
                id="panel-character-display"
              >
                {/* Character Header Block */}
                <div className="bg-gradient-to-r from-neutral-900 to-neutral-900/60 border border-neutral-800 rounded-xl p-5 flex flex-col md:flex-row items-center gap-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3">
                    <span className="text-[10px] font-mono uppercase bg-neutral-800 px-2 py-1 rounded text-neutral-400 tracking-wider">
                      Source: {character.sourceType === "auto" ? "API Sync" : character.sourceType === "pasted_json" ? "JSON Paste" : "AI Parsed"}
                    </span>
                  </div>

                  {/* Avatar */}
                  <div className="relative">
                    {character.avatarUrl ? (
                      <img 
                        src={character.avatarUrl} 
                        alt={character.name} 
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-full border-2 border-amber-500/50 object-cover shadow-xl bg-neutral-800"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full border-2 border-neutral-700 bg-neutral-800 flex items-center justify-center shadow-xl">
                        <User className="w-8 h-8 text-neutral-500" />
                      </div>
                    )}
                    <div className="absolute -bottom-1 -right-1 bg-amber-500 text-neutral-950 w-7 h-7 rounded-full flex items-center justify-center border-2 border-neutral-950 font-bold text-xs shadow">
                      {character.level}
                    </div>
                  </div>

                  {/* Name and Meta */}
                  <div className="text-center md:text-left">
                    <h2 className="font-display text-2xl tracking-wide text-neutral-100 font-bold">{character.name}</h2>
                    <p className="text-sm text-neutral-400 mt-0.5">{character.race} &bull; {character.classes.map(c => `${c.className} ${c.level}`).join(" / ")}</p>
                    
                    {/* HP Bar */}
                    <div className="mt-4 flex items-center gap-3 w-64 md:w-80">
                      <Heart className="w-4 h-4 text-red-500 fill-red-500/20 shrink-0 animate-pulse" />
                      <div className="w-full bg-neutral-950 rounded-full h-3 border border-neutral-800 relative overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-red-600 to-rose-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${Math.min(100, (character.hp.current / character.hp.max) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono font-semibold text-neutral-200 shrink-0">
                        {character.hp.current}/{character.hp.max}
                        {character.hp.temp > 0 && <span className="text-amber-400 text-[10px] ml-1">+{character.hp.temp} THP</span>}
                      </span>
                    </div>
                  </div>
                </div>

                {/* STATS SECTION */}
                <div>
                  <h3 className="font-display text-xs uppercase tracking-widest text-neutral-400 mb-3 font-semibold">Ability Scores</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {/* STR */}
                    <StatCard label="Strength" detail={character.stats.strength} short="STR" id="stat-str" />
                    {/* DEX */}
                    <StatCard label="Dexterity" detail={character.stats.dexterity} short="DEX" id="stat-dex" />
                    {/* CON */}
                    <StatCard label="Constitution" detail={character.stats.constitution} short="CON" id="stat-con" />
                    {/* INT */}
                    <StatCard label="Intelligence" detail={character.stats.intelligence} short="INT" id="stat-int" />
                    {/* WIS */}
                    <StatCard label="Wisdom" detail={character.stats.wisdom} short="WIS" id="stat-wis" />
                    {/* CHA */}
                    <StatCard label="Charisma" detail={character.stats.charisma} short="CHA" id="stat-cha" />
                  </div>
                </div>

                {/* DOUBLE COLUMN: Inventory & Spells */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* INVENTORY CARD */}
                  <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-xl p-5 flex flex-col min-h-[400px]">
                    <div className="flex items-center justify-between border-b border-neutral-800/60 pb-3 mb-4">
                      <h3 className="font-display text-sm text-amber-200 tracking-wider flex items-center gap-2 font-bold">
                        <Backpack className="w-4 h-4 text-amber-500" /> Inventory Items
                      </h3>
                      <span className="text-[10px] font-mono text-neutral-500">{character.inventory.length} Items</span>
                    </div>

                    {/* Inventory Filter Bar */}
                    <div className="flex flex-col gap-2 mb-3">
                      <div className="relative">
                        <input 
                          type="text"
                          placeholder="Search items..."
                          value={inventorySearch}
                          onChange={(e) => setInventorySearch(e.target.value)}
                          className="w-full bg-neutral-950 text-[11px] text-neutral-200 border border-neutral-800 rounded py-1.5 pl-7 pr-3 focus:outline-none focus:border-amber-500/50 transition font-sans"
                        />
                        <Search className="absolute left-2 top-2 w-3.5 h-3.5 text-neutral-600" />
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {["all", "equipped", "weapons", "armor", "magic"].map(btn => (
                          <button
                            key={btn}
                            onClick={() => setInventoryFilter(btn)}
                            className={`text-[10px] px-2 py-0.5 rounded capitalize font-medium transition ${inventoryFilter === btn ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-neutral-850 text-neutral-400 hover:text-neutral-200 border border-transparent"}`}
                          >
                            {btn}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Inventory Items List */}
                    <div className="flex-1 overflow-y-auto max-h-[260px] space-y-2 pr-1 custom-scrollbar">
                      {filteredInventory.length > 0 ? (
                        filteredInventory.map((item, idx) => (
                          <div 
                            key={idx} 
                            className={`p-2.5 rounded-lg bg-neutral-950/50 border transition ${item.equipped ? "border-amber-500/20 bg-amber-500/[0.01]" : "border-neutral-900"}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="text-xs font-semibold text-neutral-200 flex items-center gap-1.5">
                                  {item.name}
                                  {item.quantity > 1 && <span className="text-[10px] text-amber-400 font-mono font-medium">x{item.quantity}</span>}
                                </span>
                                <p className="text-[10px] text-neutral-500 mt-0.5 line-clamp-2 leading-relaxed">{item.description}</p>
                              </div>

                              <div className="text-right shrink-0">
                                {item.equipped && (
                                  <span className="inline-block text-[9px] uppercase font-mono px-1 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-medium mb-1">
                                    Equipped
                                  </span>
                                )}
                                <p className="text-[9px] text-neutral-400 font-medium font-mono">{item.rarity} &bull; {item.type}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-6 text-neutral-600">
                          <Backpack className="w-8 h-8 text-neutral-700 stroke-[1.5] mb-2" />
                          <p className="text-xs">No items match filters</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SPELLS CARD */}
                  <div className="bg-neutral-900/40 border border-neutral-800/80 rounded-xl p-5 flex flex-col min-h-[400px]">
                    <div className="flex items-center justify-between border-b border-neutral-800/60 pb-3 mb-4">
                      <h3 className="font-display text-sm text-amber-200 tracking-wider flex items-center gap-2 font-bold">
                        <Flame className="w-4 h-4 text-amber-500" /> Spellbook & Spells
                      </h3>
                      <span className="text-[10px] font-mono text-neutral-500">{character.spells.length} Spells</span>
                    </div>

                    {/* Spell Search and filters */}
                    <div className="flex flex-col gap-2 mb-3">
                      <div className="relative">
                        <input 
                          type="text"
                          placeholder="Search spells..."
                          value={spellSearch}
                          onChange={(e) => setSpellSearch(e.target.value)}
                          className="w-full bg-neutral-950 text-[11px] text-neutral-200 border border-neutral-800 rounded py-1.5 pl-7 pr-3 focus:outline-none focus:border-amber-500/50 transition font-sans"
                        />
                        <Search className="absolute left-2 top-2 w-3.5 h-3.5 text-neutral-600" />
                      </div>

                      <div className="flex flex-wrap gap-1 max-h-[64px] overflow-y-auto">
                        <button
                          onClick={() => setActiveSpellLevel("all")}
                          className={`text-[10px] px-2 py-0.5 rounded transition ${activeSpellLevel === "all" ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-neutral-850 text-neutral-400 border border-transparent hover:text-neutral-200"}`}
                        >
                          All
                        </button>
                        {spellLevels.map(lvl => (
                          <button
                            key={lvl}
                            onClick={() => setActiveSpellLevel(lvl.toString())}
                            className={`text-[10px] px-2 py-0.5 rounded transition ${activeSpellLevel === lvl.toString() ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-neutral-850 text-neutral-400 border border-transparent hover:text-neutral-200"}`}
                          >
                            {lvl === 0 ? "Cantrips" : `Lvl ${lvl}`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Spells List */}
                    <div className="flex-1 overflow-y-auto max-h-[260px] space-y-2 pr-1 custom-scrollbar">
                      {character.spells.length > 0 ? (
                        spellLevels
                          .filter(lvl => activeSpellLevel === "all" || activeSpellLevel === lvl.toString())
                          .map(lvl => {
                            const spellsAtLevel = spellsByLevel[lvl].filter(s => 
                              s.name.toLowerCase().includes(spellSearch.toLowerCase()) || 
                              s.description.toLowerCase().includes(spellSearch.toLowerCase())
                            );

                            if (spellsAtLevel.length === 0) return null;

                            return (
                              <div key={lvl} className="space-y-1.5">
                                <h4 className="text-[10px] uppercase font-mono font-bold tracking-wider text-neutral-500 border-b border-neutral-800/40 pb-1 mt-2">
                                  {lvl === 0 ? "Cantrips" : `Level ${lvl} Spells`}
                                </h4>
                                {spellsAtLevel.map((spell, sIdx) => {
                                  const isExpanded = expandedSpell === spell.name;
                                  return (
                                    <div 
                                      key={sIdx}
                                      className="p-2 rounded bg-neutral-950/40 border border-neutral-900 hover:border-neutral-800 transition cursor-pointer"
                                      onClick={() => setExpandedSpell(isExpanded ? null : spell.name)}
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-neutral-200">{spell.name}</span>
                                        <div className="flex items-center gap-1 text-[9px] text-neutral-500">
                                          <span>{spell.school}</span>
                                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                        </div>
                                      </div>

                                      {isExpanded && (
                                        <motion.div 
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{ height: "auto", opacity: 1 }}
                                          className="mt-2 text-[10px] text-neutral-400 border-t border-neutral-900 pt-2 space-y-1.5 leading-relaxed"
                                        >
                                          <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9px] text-neutral-500 font-mono">
                                            <div>Casting: <span className="text-neutral-300">{spell.castingTime}</span></div>
                                            <div>Range: <span className="text-neutral-300">{spell.range}</span></div>
                                            <div className="col-span-2">Components: <span className="text-neutral-300">{spell.components?.join(", ") || "V, S"}</span></div>
                                          </div>
                                          <p className="text-neutral-300 italic">{spell.description}</p>
                                        </motion.div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-6 text-neutral-600">
                          <Flame className="w-8 h-8 text-neutral-700 stroke-[1.5] mb-2" />
                          <p className="text-xs">No spells matching search found</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Info and Time footer */}
                <div className="text-[10px] font-mono text-neutral-500 flex flex-col sm:flex-row justify-between items-center gap-2 border-t border-neutral-900 pt-4">
                  <span>Imported At: {new Date(character.importedAt).toLocaleString()}</span>
                  <span>Sync Key: DDB-CHAR-{character.name.toUpperCase().slice(0, 4)}-v5</span>
                </div>
              </motion.div>
            ) : (
              <div className="h-[550px] bg-neutral-900/10 border border-dashed border-neutral-800 rounded-2xl flex flex-col items-center justify-center text-center p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-neutral-950/20 backdrop-blur-[1px] pointer-events-none" />
                
                <div className="w-16 h-16 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mb-4 z-10">
                  <User className="w-8 h-8 text-neutral-600 stroke-[1.5]" />
                </div>
                
                <h3 className="font-display text-xl tracking-wider text-neutral-400 font-bold z-10">No Character Sheet Imported</h3>
                <p className="text-xs text-neutral-500 max-w-sm mt-2 leading-relaxed z-10">
                  Use the import controls on the left to sync a character sheet directly from D&D Beyond, copy and paste unstructured text, or load a demo sheet.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-2 z-10">
                  <button 
                    onClick={() => handleDemoLoad("vax")}
                    className="text-xs px-4 py-2 rounded-lg bg-amber-500 text-neutral-950 font-bold hover:bg-amber-400 transition"
                  >
                    Load Demo Rogue
                  </button>
                  <button 
                    onClick={() => handleDemoLoad("gandalf")}
                    className="text-xs px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 transition"
                  >
                    Load Demo Wizard
                  </button>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}

// Stats Card sub-component for desktop/mobile grid alignment
function StatCard({ label, detail, short, id }: { label: string; detail: StatDetail; short: string; id: string }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div 
      className="bg-neutral-900/60 border border-neutral-800/80 rounded-xl p-3 text-center flex flex-col justify-between items-center relative hover:border-amber-500/30 transition shadow-md"
      id={id}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={() => setShowTooltip(!showTooltip)}
    >
      <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-neutral-400">{short}</span>
      
      {/* Huge Modifier Score */}
      <div className="my-2.5">
        <h4 className="font-display text-2xl font-black text-amber-100">{Math.floor((detail.total - 10) / 2) >= 0 ? `+` : ""}{Math.floor((detail.total - 10) / 2)}</h4>
      </div>

      {/* Small Circle with Total Score */}
      <div className="w-6 h-6 rounded-full bg-neutral-950 flex items-center justify-center border border-neutral-800 text-[10px] font-bold font-mono text-neutral-300 shadow">
        {detail.total}
      </div>

      {/* Breakdown Hover Tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div 
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute z-20 bottom-full mb-2 bg-neutral-950 border border-neutral-800 text-left p-2.5 rounded-lg shadow-xl w-36 text-[10px] space-y-1.5 pointer-events-none font-mono"
          >
            <p className="font-display uppercase tracking-widest text-amber-400 border-b border-neutral-800/80 pb-1 font-bold text-[9px]">{label}</p>
            <div className="flex justify-between">
              <span className="text-neutral-500">Base Value:</span>
              <span className="text-neutral-300">{detail.base}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Bonuses:</span>
              <span className="text-neutral-300">+{detail.bonus}</span>
            </div>
            {detail.override > 0 && (
              <div className="flex justify-between text-amber-300">
                <span>Override:</span>
                <span>{detail.override}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-neutral-900 pt-1 font-bold">
              <span className="text-neutral-400">Total:</span>
              <span className="text-amber-200">{detail.total}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
