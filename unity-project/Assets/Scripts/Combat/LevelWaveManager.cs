using System.Collections.Generic;
using UnityEngine;
using Doomsday3D.Core;
using Doomsday3D.UI;

namespace Doomsday3D.Combat
{
    public class LevelWaveManager : MonoBehaviour
    {
        public static LevelWaveManager Instance { get; private set; }
        public static readonly List<EnemyHeroAI> ActiveEnemies = new List<EnemyHeroAI>();

        [SerializeField] private DoomController player;
        [SerializeField] private SquadManager squadManager;
        [SerializeField] private EnemyHeroAI enemyPrefab;

        public int CurrentStage { get; private set; } = 1;
        public int Kills { get; private set; }
        public float TimeRemaining { get; private set; }

        private float spawnTimer;
        private bool bossSpawned;
        private bool missionActive;

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
        }

        public void StartStage(int stageNumber)
        {
            ClearStage();
            CurrentStage = stageNumber;
            Kills = 0;
            TimeRemaining = 55f + (stageNumber - 1) * 15f;
            bossSpawned = false;
            missionActive = true;

            player.InitializeRun();
            squadManager.SpawnActiveSquad();
        }

        private void Update()
        {
            if (!missionActive) return;
            if (GameUIManager.Instance != null && GameUIManager.Instance.IsPaused) return;

            if (TimeRemaining > 0f)
            {
                TimeRemaining -= Time.deltaTime;
                if (TimeRemaining <= 0f && !bossSpawned)
                {
                    TimeRemaining = 0f;
                    bossSpawned = true;
                    SpawnHero(true);
                }
            }

            spawnTimer -= Time.deltaTime;
            if (spawnTimer <= 0f)
            {
                float diff = 1f + (CurrentStage - 1) * 0.35f;
                spawnTimer = Mathf.Max(0.45f, 1.3f / diff);
                SpawnHero(false);
            }
        }

        private void SpawnHero(bool isBoss)
        {
            if (enemyPrefab == null || player == null) return;
            float angle = Random.Range(0f, Mathf.PI * 2f);
            Vector3 spawnPos = player.transform.position + new Vector3(Mathf.Cos(angle) * 24f, 0f, Mathf.Sin(angle) * 24f);
            var enemy = Instantiate(enemyPrefab, spawnPos, Quaternion.identity);
            float diff = 1f + (CurrentStage - 1) * 0.35f;
            HeroArchetype arch = isBoss
                ? HeroArchetype.TheVoidBoss
                : (HeroArchetype)Random.Range(0, (int)HeroArchetype.TheVoidBoss);
            enemy.Configure(arch, diff, isBoss, player.transform);
        }

        public void NotifyEnemyKilled(bool wasBoss)
        {
            Kills++;
            if (wasBoss)
            {
                missionActive = false;
                int shards = 140 + CurrentStage * 80 + Kills * 4;
                EconomyManager.Instance.AddArcaneShards(shards);
                EconomyManager.Instance.Data.passXP += 60 + CurrentStage * 20;
                if (CurrentStage >= EconomyManager.Instance.Data.unlockedStage)
                    EconomyManager.Instance.Data.unlockedStage = CurrentStage + 1;
                EconomyManager.Instance.Save();
                GameUIManager.Instance?.EndMission(true);
            }
        }

        public void ClearStage()
        {
            missionActive = false;
            foreach (var e in ActiveEnemies.ToArray())
                if (e != null) Destroy(e.gameObject);
            ActiveEnemies.Clear();
            squadManager.ClearSquad();
        }
    }
}
