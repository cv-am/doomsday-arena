using System;
using System.Collections.Generic;

namespace Doomsday3D.Core
{
    [Serializable]
    public class SaveData
    {
        public int arcaneShards = 250;
        public int nexusCrystals = 60;
        public int unlockedStage = 1;
        public Dictionary<int, int> stageStars = new Dictionary<int, int>();

        // Ability upgrade levels
        public int boltLevel = 1;
        public int reactorLevel = 1;
        public int armorLevel = 1;
        public int shockwaveLevel = 1;
        public int arcLightningLevel = 0;

        // Squad & Cosmetics
        public List<string> unlockedAllies = new List<string> { "hulk", "wanda" };
        public List<string> activeSquad = new List<string> { "hulk", "wanda" };
        public Dictionary<string, int> allyLevels = new Dictionary<string, int>
        {
            { "hulk", 1 }, { "wanda", 1 }, { "loki", 1 }, { "magneto", 1 }
        };

        public List<string> unlockedSkins = new List<string> { "classic" };
        public string equippedSkin = "classic";
        public List<string> unlockedAnimEffects = new List<string>();
        public List<string> equippedAnimEffects = new List<string>();

        // Elite Pass
        public int passXP = 0;
        public bool elitePassOwned = false;
        public List<int> claimedFreeTiers = new List<int>();
        public List<int> claimedPaidTiers = new List<int>();

        // Settings
        public bool wideCamera = false;
        public bool showDamageNumbers = true;
        public bool showNameplates = true;
        public bool showFps = false;
        public float masterVolume = 0.8f;
        public float sfxVolume = 0.85f;
        public bool muted = false;
        public int graphicsQuality = 2; // 0=Low, 1=Medium, 2=High
        public bool dynamicShadows = true;
        public bool volumetricEmbers = true;
    }
}
