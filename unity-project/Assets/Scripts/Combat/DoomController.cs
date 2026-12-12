using System.Collections.Generic;
using UnityEngine;
using Doomsday3D.Core;
using Doomsday3D.UI;

namespace Doomsday3D.Combat
{
    public class DoomController : MonoBehaviour
    {
        [Header("Input")]
        [SerializeField] private VirtualJoystick virtualJoystick;

        [Header("Combat Stats")]
        [SerializeField] private float baseMoveSpeed = 7.5f;
        [SerializeField] private float arenaLimit = 38f;
        [SerializeField] private GameObject plasmaBoltPrefab;
        [SerializeField] private GameObject shockwaveRingPrefab;

        [Header("Skin Materials")]
        [SerializeField] private Renderer cloakRenderer;
        [SerializeField] private Renderer armorRenderer;

        public float CurrentHp { get; private set; }
        public float MaxHp { get; private set; }
        public float ShockwaveCooldownRemaining { get; private set; }

        private float fireTimer;
        private float shockwaveCooldownDuration = 3f;
        private float invulnTimer;
        private bool reviveUsed;

        public void InitializeRun()
        {
            var data = EconomyManager.Instance.Data;
            MaxHp = 100f + (data.armorLevel - 1) * 20f;
            CurrentHp = MaxHp;
            shockwaveCooldownDuration = Mathf.Max(1.6f, 3f - (data.shockwaveLevel - 1) * 0.22f);
            ShockwaveCooldownRemaining = 0f;
            reviveUsed = false;
            transform.position = Vector3.zero;
            ApplyEquippedSkin();
        }

        private void Update()
        {
            if (GameUIManager.Instance != null && GameUIManager.Instance.IsPaused) return;

            if (ShockwaveCooldownRemaining > 0f)
                ShockwaveCooldownRemaining = Mathf.Max(0f, ShockwaveCooldownRemaining - Time.deltaTime);

            if (invulnTimer > 0f)
                invulnTimer -= Time.deltaTime;

            HandleMovement();
            HandleAutoFire();

            if (Input.GetKeyDown(KeyCode.Space))
                TriggerShockwave();
        }

        private void HandleMovement()
        {
            float h = Input.GetAxisRaw("Horizontal");
            float v = Input.GetAxisRaw("Vertical");
            Vector3 dir = new Vector3(h, 0f, v);

            if (dir.sqrMagnitude < 0.01f && virtualJoystick != null)
                dir = new Vector3(virtualJoystick.Direction.x, 0f, virtualJoystick.Direction.y);

            if (dir.sqrMagnitude > 0.01f)
            {
                dir.Normalize();
                float spd = baseMoveSpeed + (EconomyManager.Instance.Data.armorLevel - 1) * 0.4f;
                Vector3 next = transform.position + dir * (spd * Time.deltaTime);
                next.x = Mathf.Clamp(next.x, -arenaLimit, arenaLimit);
                next.z = Mathf.Clamp(next.z, -arenaLimit, arenaLimit);
                transform.position = next;
                transform.rotation = Quaternion.LookRotation(dir);
            }
        }

        private void HandleAutoFire()
        {
            var data = EconomyManager.Instance.Data;
            float interval = Mathf.Max(0.16f, 0.4f - (data.reactorLevel - 1) * 0.04f);
            fireTimer -= Time.deltaTime;
            if (fireTimer > 0f) return;

            EnemyHeroAI nearest = FindNearestEnemy();
            if (nearest == null) return;

            fireTimer = interval;
            Vector3 toTarget = nearest.transform.position - transform.position;
            toTarget.y = 0f;
            float baseAngle = Mathf.Atan2(toTarget.x, toTarget.z);
            int multiShot = data.boltLevel >= 6 ? 3 : data.boltLevel >= 3 ? 2 : 1;
            float dmg = 35f + (data.boltLevel - 1) * 8f;

            for (int i = 0; i < multiShot; i++)
            {
                float spread = (i - (multiShot - 1) * 0.5f) * 0.18f;
                float a = baseAngle + spread;
                Vector3 vel = new Vector3(Mathf.Sin(a), 0f, Mathf.Cos(a)) * 22f;
                SpawnPlasmaBolt(transform.position + Vector3.up * 1.4f, vel, dmg);
            }
        }

        private void SpawnPlasmaBolt(Vector3 pos, Vector3 velocity, float dmg)
        {
            if (plasmaBoltPrefab == null) return;
            var go = Instantiate(plasmaBoltPrefab, pos, Quaternion.identity);
            var rb = go.GetComponent<Rigidbody>();
            if (rb != null) rb.velocity = velocity;
            Destroy(go, 1.5f);
        }

        public void TriggerShockwave(bool freeCast = false)
        {
            if (!freeCast && ShockwaveCooldownRemaining > 0f) return;
            if (!freeCast) ShockwaveCooldownRemaining = shockwaveCooldownDuration;

            if (shockwaveRingPrefab != null)
                Destroy(Instantiate(shockwaveRingPrefab, transform.position + Vector3.up * 0.4f, Quaternion.identity), 0.6f);

            float radius = 10.5f + (EconomyManager.Instance.Data.shockwaveLevel - 1) * 0.9f;
            float dmg = (35f + (EconomyManager.Instance.Data.boltLevel - 1) * 8f) * 1.5f;

            foreach (var enemy in LevelWaveManager.ActiveEnemies.ToArray())
            {
                if (enemy == null) continue;
                Vector2 a = new Vector2(transform.position.x, transform.position.z);
                Vector2 b = new Vector2(enemy.transform.position.x, enemy.transform.position.z);
                if (Vector2.Distance(a, b) < radius)
                {
                    Vector3 push = (enemy.transform.position - transform.position);
                    push.y = 0f;
                    enemy.transform.position += push.normalized * 4.5f;
                    enemy.TakeDamage(dmg);
                }
            }
        }

        public void TakeDamage(float dmg)
        {
            if (invulnTimer > 0f || CurrentHp <= 0f) return;
            CurrentHp -= dmg;
            if (CurrentHp <= 0f)
            {
                CurrentHp = 0f;
                if (!reviveUsed) GameUIManager.Instance?.ShowReviveModal();
                else GameUIManager.Instance?.EndMission(false);
            }
        }

        public void Revive()
        {
            reviveUsed = true;
            CurrentHp = MaxHp;
            invulnTimer = 1.5f;
            TriggerShockwave(true);
        }

        private EnemyHeroAI FindNearestEnemy()
        {
            EnemyHeroAI best = null;
            float bestDist = float.MaxValue;
            foreach (var e in LevelWaveManager.ActiveEnemies)
            {
                if (e == null) continue;
                float d = Vector2.Distance(
                    new Vector2(transform.position.x, transform.position.z),
                    new Vector2(e.transform.position.x, e.transform.position.z));
                if (d < bestDist) { bestDist = d; best = e; }
            }
            return best;
        }

        public void ApplyEquippedSkin()
        {
            string skin = EconomyManager.Instance.Data.equippedSkin;
            Color cloakColor = new Color(0.08f, 0.5f, 0.24f);
            Color armorColor = new Color(0.8f, 0.84f, 0.88f);

            switch (skin)
            {
                case "sorcerer":
                    cloakColor = new Color(0.72f, 0.11f, 0.11f);
                    armorColor = new Color(0.98f, 0.8f, 0.08f);
                    break;
                case "infamous":
                    cloakColor = new Color(0.01f, 0.41f, 0.63f);
                    armorColor = new Color(0.2f, 0.25f, 0.33f);
                    break;
                case "cyber2099":
                    cloakColor = new Color(0.42f, 0.13f, 0.66f);
                    armorColor = new Color(0.12f, 0.11f, 0.29f);
                    break;
                case "godemperor":
                    cloakColor = Color.white;
                    armorColor = new Color(0.98f, 0.8f, 0.08f);
                    break;
            }

            if (cloakRenderer != null) cloakRenderer.material.color = cloakColor;
            if (armorRenderer != null) armorRenderer.material.color = armorColor;
        }
    }
}
