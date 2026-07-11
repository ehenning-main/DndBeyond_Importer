import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const app = express();
const PORT = 3000;

// Enable larger body parsing limits for full D&D Beyond character JSON sheets
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Parse D&D Beyond API JSON response to our client-safe CharacterData
function parseDndBeyondJson(json: any, sourceType: "auto" | "pasted_json"): any {
  const data = json.data || json; // Handle wrapping or direct payload
  if (!data || (!data.name && !data.stats)) {
    throw new Error("Invalid D&D Beyond character data structure. Make sure you copy/pasted the entire JSON response.");
  }

  // 1. Name & Avatar
  const name = data.name || "Unnamed Character";
  const avatarUrl = data.avatarUrl || "";

  // 2. Race
  const race = data.race?.fullName || data.race?.baseRaceName || "Unknown Race";

  // 3. Classes & Level
  const classes = (data.classes || []).map((cls: any) => ({
    className: cls.definition?.name || "Unknown Class",
    level: cls.level || 0,
    subclass: cls.subclassDefinition?.name || undefined,
  }));
  const level = classes.reduce((sum: number, cls: any) => sum + cls.level, 0) || 1;

  // 4. Stats
  const getStatDetail = (statId: number, statName: string) => {
    const baseObj = (data.stats || []).find((s: any) => s.id === statId);
    const bonusObj = (data.bonusStats || []).find((s: any) => s.id === statId);
    const overrideObj = (data.overrideStats || []).find((s: any) => s.id === statId);

    const base = baseObj?.value || 10;
    const bonusFromStats = bonusObj?.value || 0;
    const override = overrideObj?.value || 0;

    // Scan modifiers for additional bonuses (e.g. race, feats, items)
    let modifierBonus = 0;
    if (data.modifiers) {
      const subTypeKey = `${statName}-score`;
      for (const group in data.modifiers) {
        if (Array.isArray(data.modifiers[group])) {
          data.modifiers[group].forEach((mod: any) => {
            if (mod.type === "bonus" && mod.subType === subTypeKey) {
              modifierBonus += mod.value || 0;
            }
          });
        }
      }
    }

    const bonus = bonusFromStats + modifierBonus;
    // DND Beyond Rule: If override is set, that replaces base before adding bonuses/modifiers
    const total = override > 0 ? (override + modifierBonus) : (base + bonus);

    return { base, bonus, override, total };
  };

  const stats = {
    strength: getStatDetail(1, "strength"),
    dexterity: getStatDetail(2, "dexterity"),
    constitution: getStatDetail(3, "constitution"),
    intelligence: getStatDetail(4, "intelligence"),
    wisdom: getStatDetail(5, "wisdom"),
    charisma: getStatDetail(6, "charisma"),
  };

  // Con modifier calculation
  const conScore = stats.constitution.total;
  const conMod = Math.floor((conScore - 10) / 2);

  // 5. HP
  const baseHp = data.baseHitPoints || 0;
  const bonusHp = data.bonusHitPoints || 0;
  const overrideHp = data.overrideHitPoints || 0;
  const removedHp = data.removedHitPoints || 0;
  const tempHp = data.temporaryHitPoints || 0;

  let maxHp = overrideHp;
  if (!maxHp) {
    maxHp = baseHp + bonusHp + (conMod * level);
  }
  const currentHp = Math.max(0, maxHp + tempHp - removedHp);

  // 6. Inventory
  const inventory = (data.inventory || []).map((item: any) => {
    const def = item.definition || {};
    return {
      name: def.name || "Unknown Item",
      description: def.description || "",
      quantity: item.quantity || 1,
      equipped: !!item.equipped,
      type: def.filterType || def.type || "Item",
      rarity: def.rarity || "Common",
    };
  });

  // 7. Spells
  const rawSpellsList: any[] = [];

  // Class spells
  if (Array.isArray(data.classSpells)) {
    data.classSpells.forEach((cs: any) => {
      if (Array.isArray(cs.spells)) {
        cs.spells.forEach((s: any) => rawSpellsList.push(s));
      }
    });
  }

  // Race/Class/Feat/Item/etc spells inside data.spells
  if (data.spells) {
    for (const source in data.spells) {
      if (Array.isArray(data.spells[source])) {
        data.spells[source].forEach((s: any) => rawSpellsList.push(s));
      }
    }
  }

  const spellsMap = new Map<string, any>();
  rawSpellsList.forEach((s: any) => {
    const def = s.definition || {};
    if (!def.name) return;

    let castingTime = "Action";
    if (def.activation) {
      const typeNum = def.activation.activationType;
      const timeVal = def.activation.activationTime;
      const typeMap: Record<number, string> = {
        1: "Action",
        2: "Bonus Action",
        3: "Reaction",
        4: "Minute",
        5: "Hour",
        6: "Special",
        7: "No Action",
        8: "Minute"
      };
      castingTime = `${timeVal || 1} ${typeMap[typeNum] || "Action"}`;
    }

    const components: string[] = [];
    if (Array.isArray(def.components)) {
      if (def.components.includes(1)) components.push("V");
      if (def.components.includes(2)) components.push("S");
      if (def.components.includes(3)) components.push("M");
    }

    let range = "Self";
    if (def.range) {
      range = def.range.rangeValue ? `${def.range.rangeValue} ft` : (def.range.origin || "Self");
    }

    spellsMap.set(def.name, {
      name: def.name,
      level: def.level || 0,
      school: def.school || "Evocation",
      description: def.description || "",
      range,
      castingTime,
      components,
    });
  });

  const spells = Array.from(spellsMap.values());

  return {
    name,
    avatarUrl,
    race,
    classes,
    level,
    hp: {
      max: maxHp,
      current: currentHp,
      temp: tempHp,
    },
    stats,
    inventory,
    spells,
    sourceType,
    importedAt: new Date().toISOString(),
  };
}

// 1. Auto API Import Route (Proxy to dndbeyond character-service)
app.get("/api/import/auto", async (req, res) => {
  try {
    const query = req.query.query as string;
    if (!query) {
      return res.status(400).json({ error: "Missing character ID or URL" });
    }

    // Extract character ID (7 to 10 consecutive digits)
    const idMatch = query.match(/\b\d{7,10}\b/);
    if (!idMatch) {
      return res.status(400).json({ error: "Could not extract a valid 7-10 digit D&D Beyond Character ID from input" });
    }

    const characterId = idMatch[0];
    const url = `https://character-service.dndbeyond.com/character/v5/character/${characterId}`;

    console.log(`Attempting to fetch character ${characterId} from ${url}`);

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`D&D Beyond returned status ${response.status}`);
    }

    const json = await response.json();
    if (json.success === false) {
      return res.status(400).json({
        error: json.message || "Failed to fetch character sheet",
        isPrivate: json.message?.toLowerCase().includes("private") || false
      });
    }

    const parsedData = parseDndBeyondJson(json, "auto");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Auto import error:", error);
    return res.status(500).json({
      error: error.message || "An error occurred while connecting to D&D Beyond. The character sheet might be private or D&D Beyond might be blocking the server."
    });
  }
});

// 2. Paste JSON Import Route
app.post("/api/import/paste-json", (req, res) => {
  try {
    const { json } = req.body;
    if (!json) {
      return res.status(400).json({ error: "Empty JSON content" });
    }

    let parsedJson;
    if (typeof json === "string") {
      parsedJson = JSON.parse(json);
    } else {
      parsedJson = json;
    }

    const parsedData = parseDndBeyondJson(parsedJson, "pasted_json");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Paste JSON parse error:", error);
    return res.status(400).json({ error: `Invalid JSON structure: ${error.message}` });
  }
});

// Schema for Gemini JSON output matching our CharacterData interface
const geminiResponseSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the character" },
    race: { type: Type.STRING, description: "Race of the character (e.g., Human, Elf, Dwarf, Tiefling)" },
    classes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          className: { type: Type.STRING, description: "The class name, e.g., Fighter, Rogue, Wizard, Cleric" },
          level: { type: Type.INTEGER, description: "Level of this class" },
          subclass: { type: Type.STRING, description: "Subclass if mentioned, e.g., Assassin, School of Evocation" },
        },
        required: ["className", "level"],
      }
    },
    level: { type: Type.INTEGER, description: "Total character level (sum of all class levels)" },
    hp: {
      type: Type.OBJECT,
      properties: {
        max: { type: Type.INTEGER, description: "Maximum Hit Points" },
        current: { type: Type.INTEGER, description: "Current Hit Points (defaults to max)" },
        temp: { type: Type.INTEGER, description: "Temporary Hit Points (defaults to 0)" },
      },
      required: ["max", "current", "temp"]
    },
    stats: {
      type: Type.OBJECT,
      properties: {
        strength: {
          type: Type.OBJECT,
          properties: {
            base: { type: Type.INTEGER, description: "Base score (usually 3-20)" },
            bonus: { type: Type.INTEGER, description: "Racial or ASI bonuses" },
            override: { type: Type.INTEGER, description: "Override score, defaults to 0" },
            total: { type: Type.INTEGER, description: "Final combined score" }
          },
          required: ["base", "bonus", "override", "total"]
        },
        dexterity: {
          type: Type.OBJECT,
          properties: {
            base: { type: Type.INTEGER },
            bonus: { type: Type.INTEGER },
            override: { type: Type.INTEGER },
            total: { type: Type.INTEGER }
          },
          required: ["base", "bonus", "override", "total"]
        },
        constitution: {
          type: Type.OBJECT,
          properties: {
            base: { type: Type.INTEGER },
            bonus: { type: Type.INTEGER },
            override: { type: Type.INTEGER },
            total: { type: Type.INTEGER }
          },
          required: ["base", "bonus", "override", "total"]
        },
        intelligence: {
          type: Type.OBJECT,
          properties: {
            base: { type: Type.INTEGER },
            bonus: { type: Type.INTEGER },
            override: { type: Type.INTEGER },
            total: { type: Type.INTEGER }
          },
          required: ["base", "bonus", "override", "total"]
        },
        wisdom: {
          type: Type.OBJECT,
          properties: {
            base: { type: Type.INTEGER },
            bonus: { type: Type.INTEGER },
            override: { type: Type.INTEGER },
            total: { type: Type.INTEGER }
          },
          required: ["base", "bonus", "override", "total"]
        },
        charisma: {
          type: Type.OBJECT,
          properties: {
            base: { type: Type.INTEGER },
            bonus: { type: Type.INTEGER },
            override: { type: Type.INTEGER },
            total: { type: Type.INTEGER }
          },
          required: ["base", "bonus", "override", "total"]
        },
      },
      required: ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"]
    },
    inventory: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the item" },
          description: { type: Type.STRING, description: "Brief description of the item" },
          quantity: { type: Type.INTEGER, description: "Quantity in inventory" },
          equipped: { type: Type.BOOLEAN, description: "Whether the item is currently equipped" },
          type: { type: Type.STRING, description: "e.g., Weapon, Armor, Ring, Potion, Gear, Tool" },
          rarity: { type: Type.STRING, description: "Common, Uncommon, Rare, Very Rare, Legendary, Artifact" }
        },
        required: ["name", "description", "quantity", "equipped"]
      }
    },
    spells: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the spell" },
          level: { type: Type.INTEGER, description: "Level of the spell (0 for Cantrip, 1-9 for spell level)" },
          school: { type: Type.STRING, description: "e.g., Evocation, Abjuration, Necromancy" },
          description: { type: Type.STRING, description: "Description or effect of the spell" },
          range: { type: Type.STRING, description: "Range, e.g., 60 ft, Self, Touch, 120 ft" },
          castingTime: { type: Type.STRING, description: "Casting time, e.g., 1 Action, 1 Bonus Action, 1 Reaction" },
          components: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Spell components, e.g., V, S, M"
          }
        },
        required: ["name", "level", "description"]
      }
    }
  },
  required: ["name", "race", "classes", "level", "hp", "stats", "inventory", "spells"]
};

// 3. AI Parsing Route
app.post("/api/import/ai", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim().length < 20) {
      return res.status(400).json({ error: "The provided character text is too short or empty." });
    }

    console.log("Sending pasted character sheet text to Gemini for structured extraction");

    const prompt = `Analyze the following copy-pasted text from a D&D character sheet or PDF.
Extract all relevant character information including:
1. Basic Details (Name, Race, Classes and levels)
2. Ability Scores (Strength, Dexterity, Constitution, Intelligence, Wisdom, Charisma). Calculate or guess the split of base, bonus, override, and total if not explicitly stated (total is mandatory).
3. Hit Points (Max, Current, Temp)
4. Inventory items (Name, quantity, description/effects, equipped state, item type, rarity)
5. Spells (Name, level, school, description/effects, range, casting time, V/S/M components)

Input Text:
${text}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional D&D 5e mechanics parser. Extract data accurately from messy copy-pasted character sheets into the requested structured JSON. Ensure no lists are truncated. Keep item/spell descriptions concise but informative.",
        responseMimeType: "application/json",
        responseSchema: geminiResponseSchema,
      }
    });

    const parsedJson = JSON.parse(response.text.trim());
    
    // Enrich with metadata
    parsedJson.sourceType = "ai_parsed";
    parsedJson.importedAt = new Date().toISOString();

    return res.json(parsedJson);
  } catch (error: any) {
    console.error("Gemini AI parser error:", error);
    return res.status(500).json({
      error: `AI parsing failed: ${error.message || "The AI could not convert your input to standard D&D stats."}`
    });
  }
});

// Start Vite dev server or static file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
