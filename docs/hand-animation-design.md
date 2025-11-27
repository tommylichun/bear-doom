# Hand Animation Design Document

## Overview

This document outlines the PNG sprite-based hand animation system for the first-person view in Bear Doom.

---

## Image Specifications

| Property | Value |
|----------|-------|
| Size | 512x512 pixels (recommended) |
| Format | PNG with transparent background |
| Position | Hand positioned in bottom-right of image |
| Style | Realistic or Stylized (your choice) |

---

## Folder Structure

```
public/
  textures/
    hand/
      idle/
        hand_idle_01.png
        hand_idle_02.png
        hand_idle_03.png
        hand_idle_04.png
        hand_idle_05.png
      throw/
        hand_throw_01.png
        hand_throw_02.png
        hand_throw_03.png
        hand_throw_04.png
        hand_throw_05.png
        hand_throw_06.png
        hand_throw_07.png
      punch/
        hand_punch_01.png
        hand_punch_02.png
        hand_punch_03.png
        hand_punch_04.png
        hand_punch_05.png
        hand_punch_06.png
```

---

## Animation 1: Idle (Breathing)

**Purpose:** Default animation when standing still, shows subtle hand movement

**Loop:** Yes (continuous)

**Frame Rate:** 8 FPS (0.125s per frame)

**Total Duration:** ~0.625s per cycle

| Frame | Filename | Description |
|-------|----------|-------------|
| 1 | `hand_idle_01.png` | Normal position |
| 2 | `hand_idle_02.png` | Slightly raised |
| 3 | `hand_idle_03.png` | Highest point |
| 4 | `hand_idle_04.png` | Slightly lowered |
| 5 | `hand_idle_05.png` | Back to normal |

### Visual Reference

```
Frame 1 (Normal)      Frame 3 (Raised)
    ┌─────┐              ┌─────┐
    │     │              │     │  ↑
    │ ✊  │              │ ✊  │  │ +10px
    └─────┘              └─────┘
```

---

## Animation 2: Throw (Rock Throwing)

**Purpose:** Played when player throws a rock

**Loop:** No (play once, return to idle)

**Frame Rate:** 15 FPS (0.067s per frame)

**Total Duration:** ~0.47s

| Frame | Filename | Description |
|-------|----------|-------------|
| 1 | `hand_throw_01.png` | Ready position (hand holding rock) |
| 2 | `hand_throw_02.png` | Wind up (hand pulls back) |
| 3 | `hand_throw_03.png` | Starting throw motion |
| 4 | `hand_throw_04.png` | Arm extended forward |
| 5 | `hand_throw_05.png` | Release point (fingers open) |
| 6 | `hand_throw_06.png` | Follow through |
| 7 | `hand_throw_07.png` | Return to idle position |

### Visual Reference

```
Frame 1        Frame 2        Frame 4        Frame 5
(Ready)       (Wind up)      (Extend)       (Release)

   🪨             🪨            🪨              
  ✋──→         ←──✋          ✋──→           🖐️──→
 (back)        (pull)        (forward)      (open)
```

---

## Animation 3: Punch (Melee Attack)

**Purpose:** Played when player punches (left click with no throwable item)

**Loop:** No (play once, return to idle)

**Frame Rate:** 20 FPS (0.05s per frame)

**Total Duration:** ~0.3s

| Frame | Filename | Description |
|-------|----------|-------------|
| 1 | `hand_punch_01.png` | Fist formed, ready position |
| 2 | `hand_punch_02.png` | Pull back (wind up) |
| 3 | `hand_punch_03.png` | Fast forward motion (blur effect optional) |
| 4 | `hand_punch_04.png` | Maximum extension (impact) |
| 5 | `hand_punch_05.png` | Recoil/pull back |
| 6 | `hand_punch_06.png` | Return to idle |

### Visual Reference

```
Frame 1        Frame 2        Frame 4        Frame 5
(Ready)       (Wind up)      (Impact)       (Recoil)

   ✊             ✊              ✊              ✊
   │            ←│              │→→→           │←
(normal)      (back)         (extend)       (return)
```

---

## Hand Poses Summary

### With Items

When holding different items, the hand pose changes:

| Item | Hand Pose |
|------|-----------|
| Empty | Open hand or fist |
| Rock 🪨 | Gripping rock |
| Steak 🥩 | Holding steak |
| Fish 🐟 | Holding fish |
| Honey 🍯 | Holding jar |

### Suggested Approach

**Option A:** Create separate sprite sheets for each item
- `hand_rock_idle_01.png`, `hand_rock_throw_01.png`, etc.
- Most realistic but requires many images

**Option B:** Layer system
- Base hand sprites (no item)
- Overlay item sprites on top
- More flexible, fewer images needed

---

## Implementation Notes

### Frame Animation System

```typescript
interface HandAnimation {
    name: string;
    frames: THREE.Texture[];
    frameRate: number;
    loop: boolean;
}

// Animation states
type HandAnimState = 'idle' | 'throw' | 'punch';

// Current animation tracking
let currentHandAnim: HandAnimState = 'idle';
let currentFrame: number = 0;
let frameTimer: number = 0;
```

### Trigger Points

| Action | Animation | Trigger |
|--------|-----------|---------|
| Standing still | Idle | Default |
| Left click (has rock) | Throw | `throwRock()` |
| Left click (no rock) | Punch | `executePunch()` |
| Switch weapon | Quick down/up | `selectWeapon()` |

---

## Resources for PNG Assets

### Free Asset Sites
- [itch.io](https://itch.io/game-assets/free/tag-fps) - FPS assets
- [OpenGameArt](https://opengameart.org/) - Free game art
- [Kenney](https://kenney.nl/) - Free game assets

### AI Generation
- DALL-E / ChatGPT
- Midjourney
- Stable Diffusion

### Prompt Example for AI

```
First person view hand holding a rock, 
game asset, transparent background, 
512x512 pixels, realistic style,
hand positioned in bottom right corner
```

---

## Checklist

### Idle Animation
- [ ] `hand_idle_01.png`
- [ ] `hand_idle_02.png`
- [ ] `hand_idle_03.png`
- [ ] `hand_idle_04.png`
- [ ] `hand_idle_05.png`

### Throw Animation
- [ ] `hand_throw_01.png`
- [ ] `hand_throw_02.png`
- [ ] `hand_throw_03.png`
- [ ] `hand_throw_04.png`
- [ ] `hand_throw_05.png`
- [ ] `hand_throw_06.png`
- [ ] `hand_throw_07.png`

### Punch Animation
- [ ] `hand_punch_01.png`
- [ ] `hand_punch_02.png`
- [ ] `hand_punch_03.png`
- [ ] `hand_punch_04.png`
- [ ] `hand_punch_05.png`
- [ ] `hand_punch_06.png`

---

## Next Steps

1. Create or obtain PNG assets
2. Place in `public/textures/hand/` folder
3. Switch to Agent mode and implement frame animation system
4. Test and adjust frame rates as needed


