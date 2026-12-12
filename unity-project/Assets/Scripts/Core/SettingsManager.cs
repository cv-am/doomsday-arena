using UnityEngine;

namespace Doomsday3D.Core
{
    public class SettingsManager : MonoBehaviour
    {
        public static SettingsManager Instance { get; private set; }

        [SerializeField] private Camera mainCamera;
        [SerializeField] private Light mainDirectionalLight;
        [SerializeField] private ParticleSystem arenaEmbers;

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
        }

        private void Start()
        {
            ApplyAll();
        }

        public void ApplyAll()
        {
            var s = EconomyManager.Instance?.Data;
            if (s == null) return;

            // Display
            if (mainCamera != null)
                mainCamera.fieldOfView = s.wideCamera ? 60f : 50f;

            // Audio
            AudioListener.volume = s.muted ? 0f : s.masterVolume;

            // Graphics
            QualitySettings.SetQualityLevel(Mathf.Clamp(s.graphicsQuality, 0, QualitySettings.names.Length - 1), true);
            Application.targetFrameRate = s.graphicsQuality == 0 ? 30 : 60;

            if (mainDirectionalLight != null)
                mainDirectionalLight.shadows = (s.dynamicShadows && s.graphicsQuality > 0)
                    ? LightShadows.Soft
                    : LightShadows.None;

            if (arenaEmbers != null)
            {
                if (s.volumetricEmbers && s.graphicsQuality > 0) arenaEmbers.Play();
                else arenaEmbers.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            }
        }
    }
}
