using System;
using System.Collections;
using UnityEngine;

namespace Doomsday3D.Monetization
{
    public interface IAdProvider
    {
        void ShowRewardedAd(string placementId, Action onRewardGranted, Action onAdFailedOrSkipped);
    }

    public class AdService : MonoBehaviour
    {
        public static AdService Instance { get; private set; }
        private IAdProvider customProvider;

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        public void RegisterProvider(IAdProvider provider) => customProvider = provider;

        public void ShowRewardedRevive(Action onRewardGranted, Action onSkipped = null)
        {
            if (customProvider != null)
            {
                customProvider.ShowRewardedAd("revive_doctor_doom", onRewardGranted, onSkipped);
                return;
            }
            StartCoroutine(SimulateRewardedAdRoutine(onRewardGranted));
        }

        private IEnumerator SimulateRewardedAdRoutine(Action onRewardGranted)
        {
            Debug.Log("[AdService] Showing simulated Rewarded Ad for Revive...");
            yield return new WaitForSecondsRealtime(2.5f);
            onRewardGranted?.Invoke();
        }
    }
}
