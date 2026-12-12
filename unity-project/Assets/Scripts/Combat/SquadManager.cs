using System.Collections.Generic;
using UnityEngine;
using Doomsday3D.Core;

namespace Doomsday3D.Combat
{
    public class SquadManager : MonoBehaviour
    {
        [SerializeField] private DoomController doomPlayer;
        [SerializeField] private GameObject allyPrefab;

        private readonly List<GameObject> spawnedAllies = new List<GameObject>();

        public void SpawnActiveSquad()
        {
            ClearSquad();
            var squad = EconomyManager.Instance.Data.activeSquad;
            for (int i = 0; i < squad.Count; i++)
            {
                if (allyPrefab == null) break;
                float angle = (i / (float)Mathf.Max(1, squad.Count)) * Mathf.PI * 2f;
                Vector3 pos = doomPlayer.transform.position + new Vector3(Mathf.Cos(angle) * 3.5f, 0f, Mathf.Sin(angle) * 3.5f);
                var go = Instantiate(allyPrefab, pos, Quaternion.identity);
                go.name = $"TeamDoom_{squad[i]}";
                spawnedAllies.Add(go);
            }
        }

        public void ClearSquad()
        {
            foreach (var a in spawnedAllies)
                if (a != null) Destroy(a);
            spawnedAllies.Clear();
        }
    }
}
