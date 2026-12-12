using System;
using UnityEngine;
using Doomsday3D.Core;

namespace Doomsday3D.Monetization
{
    public interface IIAPProvider
    {
        void PurchaseProduct(string sku, Action onSuccess, Action<string> onError);
    }

    public class IAPService : MonoBehaviour
    {
        public static IAPService Instance { get; private set; }
        private IIAPProvider customProvider;

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        public void RegisterProvider(IIAPProvider provider) => customProvider = provider;

        public void BuyCrystalPack(string sku, int crystalAmount, Action onComplete = null)
        {
            ExecutePurchase(sku, () =>
            {
                EconomyManager.Instance.AddNexusCrystals(crystalAmount);
                onComplete?.Invoke();
            });
        }

        public void BuyElitePass(Action onComplete = null)
        {
            ExecutePurchase("elite_pass_s1", () =>
            {
                EconomyManager.Instance.Data.elitePassOwned = true;
                EconomyManager.Instance.Save();
                onComplete?.Invoke();
            });
        }

        private void ExecutePurchase(string sku, Action onSuccess)
        {
            if (customProvider != null)
            {
                customProvider.PurchaseProduct(sku, onSuccess, err => Debug.LogWarning($"[IAP] Failed: {err}"));
                return;
            }

            // Editor / Demo fallback
            Debug.Log($"[IAPService] Simulated real-money purchase completed for SKU: {sku}");
            onSuccess?.Invoke();
        }
    }
}
