using System;
using System.IO;
using UnityEngine;

namespace Doomsday3D.Core
{
    public class EconomyManager : MonoBehaviour
    {
        public static EconomyManager Instance { get; private set; }
        public SaveData Data { get; private set; }

        public event Action OnCurrencyChanged;

        private string SavePath => Path.Combine(Application.persistentDataPath, "doomsday_save.json");

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            Load();
        }

        public void Load()
        {
            if (File.Exists(SavePath))
            {
                string json = File.ReadAllText(SavePath);
                Data = JsonUtility.FromJson<SaveData>(json) ?? new SaveData();
            }
            else
            {
                Data = new SaveData();
                Save();
            }
            OnCurrencyChanged?.Invoke();
        }

        public void Save()
        {
            File.WriteAllText(SavePath, JsonUtility.ToJson(Data, true));
        }

        public void AddArcaneShards(int amount)
        {
            Data.arcaneShards = Mathf.Max(0, Data.arcaneShards + amount);
            Save();
            OnCurrencyChanged?.Invoke();
        }

        public bool SpendArcaneShards(int cost)
        {
            if (Data.arcaneShards < cost) return false;
            Data.arcaneShards -= cost;
            Save();
            OnCurrencyChanged?.Invoke();
            return true;
        }

        public void AddNexusCrystals(int amount)
        {
            Data.nexusCrystals = Mathf.Max(0, Data.nexusCrystals + amount);
            Save();
            OnCurrencyChanged?.Invoke();
        }

        public bool SpendNexusCrystals(int cost)
        {
            if (Data.nexusCrystals < cost) return false;
            Data.nexusCrystals -= cost;
            Save();
            OnCurrencyChanged?.Invoke();
            return true;
        }
    }
}
