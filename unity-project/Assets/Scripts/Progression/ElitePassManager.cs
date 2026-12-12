using UnityEngine;
using Doomsday3D.Core;

namespace Doomsday3D.Progression
{
    public class ElitePassManager : MonoBehaviour
    {
        public int CurrentTier => Mathf.Min(10, (EconomyManager.Instance.Data.passXP / 100) + 1);

        public bool UnlockPaidPassWithCrystals(int cost = 350)
        {
            var data = EconomyManager.Instance.Data;
            if (data.elitePassOwned) return true;
            if (!EconomyManager.Instance.SpendNexusCrystals(cost)) return false;

            data.elitePassOwned = true;
            EconomyManager.Instance.Save();
            return true;
        }

        public bool ClaimTierReward(int tier, bool paidTrack)
        {
            var data = EconomyManager.Instance.Data;
            if (tier > CurrentTier) return false;
            if (paidTrack && !data.elitePassOwned) return false;

            var list = paidTrack ? data.claimedPaidTiers : data.claimedFreeTiers;
            if (list.Contains(tier)) return false;
            list.Add(tier);

            if (!paidTrack)
            {
                if (tier == 3 || tier == 7 || tier == 9) EconomyManager.Instance.AddNexusCrystals(20);
                else if (tier == 5 && !data.unlockedAllies.Contains("loki")) data.unlockedAllies.Add("loki");
                else if (tier == 10 && !data.unlockedSkins.Contains("sorcerer")) data.unlockedSkins.Add("sorcerer");
                else EconomyManager.Instance.AddArcaneShards(150 + tier * 50);
            }
            else
            {
                if (tier == 1 && !data.unlockedAnimEffects.Contains("emerald_vortex")) data.unlockedAnimEffects.Add("emerald_vortex");
                else if (tier == 3 && !data.unlockedSkins.Contains("infamous")) data.unlockedSkins.Add("infamous");
                else if (tier == 4 && !data.unlockedAnimEffects.Contains("rift_steps")) data.unlockedAnimEffects.Add("rift_steps");
                else if (tier == 5 && !data.unlockedAllies.Contains("magneto")) data.unlockedAllies.Add("magneto");
                else if (tier == 7 && !data.unlockedAnimEffects.Contains("crimson_shock")) data.unlockedAnimEffects.Add("crimson_shock");
                else if (tier == 8 && !data.unlockedSkins.Contains("cyber2099")) data.unlockedSkins.Add("cyber2099");
                else if (tier == 10 && !data.unlockedSkins.Contains("godemperor")) data.unlockedSkins.Add("godemperor");
                else EconomyManager.Instance.AddNexusCrystals(125);
            }

            EconomyManager.Instance.Save();
            return true;
        }
    }
}
