# AVENGERS: DOOMSDAY 3D — Unity 3D Project (Desktop + Mobile)

This folder contains the modular **Unity 3D C#** architecture matching the playable WebGL game, ready to open in **Unity 2022.3 LTS** or **Unity 6** (Universal Render Pipeline).

## Included Systems
- **Cross-Platform Controls (`DoomController.cs`, `VirtualJoystick.cs`)**: Desktop WASD/Arrows + Spacebar and Mobile Virtual Joystick + Shockwave Button.
- **Squad vs Squad & Level Progression (`LevelWaveManager.cs`, `SquadManager.cs`, `EnemyHeroAI.cs`)**: Escalating campaign stages pitting **Team Doom** (Doctor Doom, Hulk, Scarlet Witch, Loki, Magneto) against announced Marvel factions (Avengers, Thunderbolts/New Avengers, Fantastic Four, X-Men, The Void Boss).
- **Economy & Progression (`SaveData.cs`, `EconomyManager.cs`, `ArmoryManager.cs`, `ElitePassManager.cs`)**:
  - **Arcane Shards** (earned in gameplay & Free Pass)
  - **Nexus Crystals** (real-money IAP premium currency)
  - **10-Tier Season 1 Elite Pass** (Free & Paid tiers with skins, allies & animated FX)
  - **Armory** (Ability upgrades, Squad Hero levels, Skins & Animations)
- **Settings & Pause (`SettingsManager.cs`, `GameUIManager.cs`)**: Display FOV/Nameplates/Damage Numbers/FPS, Master/SFX Audio sliders, Graphics Quality/Shadows/Particles.
- **Monetization Hooks (`AdService.cs`, `IAPService.cs`)**: Clean `IAdProvider` & `IIAPProvider` interfaces with built-in Editor Simulator fallback and plug-and-play slots for **Unity Ads / AdMob** (Revive Button) and **Unity IAP** (Google Play / App Store).

## Quick Unity Editor Setup
1. Open **Unity Hub** -> **Add** -> select `unity-project/`.
2. Create `MainScene.unity` in `Assets/Scenes/`.
3. Create an empty `GameSystems` GameObject and attach:
   - `EconomyManager`, `SettingsManager`, `AdService`, `IAPService`, `ElitePassManager`, `ArmoryManager`, `LevelWaveManager`, `SquadManager`, `GameUIManager`.
4. Create the Player prefab (`DoomController.cs`) and Ally/Enemy hero prefabs (`EnemyHeroAI.cs`).
5. Build for **Windows/macOS** or **Android/iOS** via **File -> Build Settings**.
