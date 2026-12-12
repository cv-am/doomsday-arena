using UnityEngine;
using Doomsday3D.Core;
using Doomsday3D.Combat;

namespace Doomsday3D.Progression
{
    public class ArmoryManager : MonoBehaviour
    {
        [SerializeField] private DoomController doomPlayer;

        public bool UpgradeAbility(string abilityKey, int baseCost = 110)
        {
            var d = EconomyManager.Instance.Data;
            int level = abilityKey switch
            {
                "bolt" => d.boltLevel,
                "reactor" => d.reactorLevel,
                "armor" => d.armorLevel,
                "shockwave" => d.shockwaveLevel,
                _ => d.arcLightningLevel
            };

            int cost = baseCost * (level + 1);
            if (!EconomyManager.Instance.SpendArcaneShards(cost)) return false;

            switch (abilityKey)
            {
                case "bolt": d.boltLevel++; break;
                case "reactor": d.reactorLevel++; break;
                case "armor": d.armorLevel++; break;
                case "shockwave": d.shockwaveLevel++; break;
                default: d.arcLightningLevel++; break;
            }
            EconomyManager.Instance.Save();
            return true;
        }

        public bool PurchaseAndEquipSkin(string skinId, int crystalCost)
        {
            var d = EconomyManager.Instance.Data;
            if (!d.unlockedSkins.Contains(skinId))
            {
                if (!EconomyManager.Instance.SpendNexusCrystals(crystalCost)) return false;
                d.unlockedSkins.Add(skinId);
            }
            d.equippedSkin = skinId;
            EconomyManager.Instance.Save();
            doomPlayer?.ApplyEquippedSkin();
            return true;
        }
    }
}
