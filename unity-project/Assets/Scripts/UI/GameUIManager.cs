using UnityEngine;
using Doomsday3D.Combat;
using Doomsday3D.Core;
using Doomsday3D.Monetization;

namespace Doomsday3D.UI
{
    public class GameUIManager : MonoBehaviour
    {
        public static GameUIManager Instance { get; private set; }

        [Header("Panels")]
        [SerializeField] private GameObject hubPanel;
        [SerializeField] private GameObject hudPanel;
        [SerializeField] private GameObject pausePanel;
        [SerializeField] private GameObject settingsPanel;
        [SerializeField] private GameObject revivePanel;
        [SerializeField] private GameObject battleReportPanel;

        [Header("References")]
        [SerializeField] private DoomController doomPlayer;
        [SerializeField] private LevelWaveManager waveManager;

        public bool IsPaused { get; private set; }

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
        }

        public void DeployStage(int stageNumber)
        {
            IsPaused = false;
            Time.timeScale = 1f;
            SetPanels(hud: true);
            waveManager.StartStage(stageNumber);
        }

        public void PauseGame()
        {
            IsPaused = true;
            Time.timeScale = 0f;
            pausePanel?.SetActive(true);
        }

        public void ResumeGame()
        {
            IsPaused = false;
            Time.timeScale = 1f;
            pausePanel?.SetActive(false);
            settingsPanel?.SetActive(false);
        }

        public void ShowReviveModal()
        {
            IsPaused = true;
            Time.timeScale = 0f;
            revivePanel?.SetActive(true);
        }

        public void OnWatchAdReviveClicked()
        {
            AdService.Instance.ShowRewardedRevive(() =>
            {
                revivePanel?.SetActive(false);
                IsPaused = false;
                Time.timeScale = 1f;
                doomPlayer.Revive();
            });
        }

        public void OnCrystalReviveClicked()
        {
            if (!EconomyManager.Instance.SpendNexusCrystals(25)) return;
            revivePanel?.SetActive(false);
            IsPaused = false;
            Time.timeScale = 1f;
            doomPlayer.Revive();
        }

        public void EndMission(bool victory)
        {
            IsPaused = true;
            Time.timeScale = 0f;
            SetPanels(report: true);
        }

        public void ReturnToHub()
        {
            IsPaused = false;
            Time.timeScale = 1f;
            waveManager.ClearStage();
            SetPanels(hub: true);
        }

        private void SetPanels(bool hub = false, bool hud = false, bool report = false)
        {
            if (hubPanel != null) hubPanel.SetActive(hub);
            if (hudPanel != null) hudPanel.SetActive(hud);
            if (battleReportPanel != null) battleReportPanel.SetActive(report);
            if (pausePanel != null) pausePanel.SetActive(false);
            if (revivePanel != null) revivePanel.SetActive(false);
        }
    }
}
