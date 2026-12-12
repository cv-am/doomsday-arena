using UnityEngine;

namespace Doomsday3D.Combat
{
    public enum HeroArchetype
    {
        CaptainAmerica,
        IronMan,
        Thor,
        Sentry,
        HumanTorch,
        Cyclops,
        Nightcrawler,
        TheVoidBoss
    }

    public class EnemyHeroAI : MonoBehaviour
    {
        public HeroArchetype Archetype { get; private set; }
        public float MaxHp { get; private set; }
        public float CurrentHp { get; private set; }

        [SerializeField] private Renderer bodyRenderer;
        private Transform playerTransform;
        private float moveSpeed;
        private float flashTimer;
        private Color baseEmissive = Color.black;

        public void Configure(HeroArchetype archetype, float difficultyMultiplier, bool isBoss, Transform target)
        {
            Archetype = archetype;
            playerTransform = target;
            MaxHp = (isBoss ? 950f : 45f) * difficultyMultiplier;
            CurrentHp = MaxHp;
            moveSpeed = (isBoss ? 2.6f : 3.8f) * Mathf.Min(1.45f, 0.9f + difficultyMultiplier * 0.1f);
            LevelWaveManager.ActiveEnemies.Add(this);
        }

        private void Update()
        {
            if (flashTimer > 0f)
            {
                flashTimer -= Time.deltaTime;
                if (flashTimer <= 0f && bodyRenderer != null)
                    bodyRenderer.material.SetColor("_EmissionColor", baseEmissive);
            }

            if (playerTransform == null) return;
            Vector3 toPlayer = playerTransform.position - transform.position;
            toPlayer.y = 0f;
            float dist2D = new Vector2(toPlayer.x, toPlayer.z).magnitude;

            if (dist2D > 0.1f)
                transform.position += toPlayer.normalized * (moveSpeed * Time.deltaTime);

            transform.Rotate(Vector3.up, 90f * Time.deltaTime);

            if (dist2D < 1.4f)
                playerTransform.GetComponent<DoomController>()?.TakeDamage(15f * Time.deltaTime);
        }

        public void TakeDamage(float dmg)
        {
            CurrentHp -= dmg;
            if (bodyRenderer != null)
            {
                bodyRenderer.material.SetColor("_EmissionColor", Color.white);
                flashTimer = 0.1f;
            }

            if (CurrentHp <= 0f)
            {
                LevelWaveManager.ActiveEnemies.Remove(this);
                LevelWaveManager.Instance?.NotifyEnemyKilled(Archetype == HeroArchetype.TheVoidBoss);
                Destroy(gameObject);
            }
        }

        private void OnDestroy()
        {
            LevelWaveManager.ActiveEnemies.Remove(this);
        }
    }
}
