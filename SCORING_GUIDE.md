# EcoHex: Scoring Guide

## Table of Contents
- [Overview](#overview)
- [Core Properties](#core-properties)
- [Tile Types](#tile-types)
- [Adjacency System](#adjacency-system)
- [Strategic Combinations](#strategic-combinations)
- [Scoring Examples](#scoring-examples)
- [Quick Reference](#quick-reference)

## Overview

EcoHex uses an **adjacency-based scoring system** where placing tiles creates influence effects on neighboring hexes. Your goal is to maximize the total value across three core properties: **Ecology**, **Pollution**, and **Population**.

### How Scoring Works
1. **Place a tile** on the hexagonal grid
2. **Adjacency bonuses activate** - the tile influences all neighboring hexes
3. **Properties accumulate** on each hex based on adjacent tiles
4. **Final score** = Sum of all positive property values across the grid

---

## Core Properties

### 🌿 **Ecology** (Positive)
- Represents environmental health and biodiversity
- **Higher is better** - adds directly to your score
- Most tiles provide ecology bonuses
- Key to achieving high scores

### 🏭 **Pollution** (Negative)
- Represents environmental damage
- **Lower is better** - negative values don't contribute to score
- Can be reduced through strategic placement
- Pollution cannot go below 0

### 👥 **Population** (Strategic)
- Represents inhabitants and settlements
- **Neutral scoring impact** - adds to score but isn't the main focus
- Useful for certain strategic combinations
- Balances ecological and urban development

---

## Tile Types

### 🌱 **Grass Field**
- **Base Effect**: +2 Ecology to ALL adjacent hexes
- **Strategy**: Reliable, low-impact ecology boost
- **Best Used**: As filler or foundation tiles

### 🌲 **Forest**
- **Base Effect**: +5 Ecology, -3 Pollution to ALL adjacent hexes
- **Strategy**: Strong ecology boost with pollution cleanup
- **Best Used**: Near polluted areas or for high ecology gains

### 🚜 **Farm**
- **Base Effect**: +8 Ecology to ALL adjacent hexes
- **Lake Bonus**: +5 additional Ecology when adjacent to Lake
- **Strategy**: Highest base ecology provider
- **Best Used**: Next to Lakes for maximum effect (13 total ecology)

### 🏠 **House**
- **Base Effect**: +2 Population, +1 Pollution to ALL adjacent hexes
- **Farm Bonus**: +3 Population, +2 Ecology when adjacent to Farm
- **Strategy**: Population generator with manageable pollution
- **Best Used**: Next to Farms for enhanced benefits

### ⛰️ **Mountain**
- **Base Effect**: -5 Ecology to ALL adjacent hexes
- **House Bonus**: -2 Pollution reduction for adjacent Houses
- **Strategy**: Tactical placement to reduce House pollution
- **Best Used**: Strategically to offset pollution from Houses

### 🌊 **Lake**
- **Base Effect**: +7 Ecology to ALL adjacent hexes
- **Strategy**: Strong universal ecology boost
- **Best Used**: Central placement to maximize adjacency, especially near Farms

---

## Adjacency System

### Universal Effects (Apply to ALL neighbors)
- **Grass**: +2 Ecology
- **Forest**: +5 Ecology, -3 Pollution  
- **Farm**: +8 Ecology
- **House**: +2 Population, +1 Pollution
- **Mountain**: -5 Ecology
- **Lake**: +7 Ecology

### Specific Bonuses (Apply only to specific tile types)
- **Farm + Lake**: Farm gets +5 additional Ecology (13 total)
- **House + Farm**: House gets +3 Population, +2 Ecology
- **Mountain + House**: House gets -2 Pollution reduction

### Stacking Rules
- Multiple bonuses **stack additively**
- Properties **cannot go below 0**
- Effects apply **immediately** when tiles are placed

---

## Strategic Combinations

### 🌾 **Farm + Lake** (Highest Ecology)
```
    [Lake]
   /      \
[Tile] [Farm] [Tile]
   \      /
    [Tile]
```
- **Farm receives**: 8 (base) + 5 (Lake bonus) = **13 Ecology**
- **Lake receives**: 7 (base) + 8 (from Farm) = **15 Ecology**
- **Total for these 2 tiles**: 28 Ecology

### 🏠 **House + Farm** (Balanced Development)
```
    [Tile]
   /      \
[Farm] [House] [Tile]
   \      /
    [Tile]
```
- **House receives**: 2 Pop + 1 Poll (base) + 8 Eco (Farm) + 3 Pop + 2 Eco (Farm bonus)
- **House totals**: 15 Ecology, 1 Pollution, 5 Population
- **Farm receives**: 8 (base) + 2 Pop + 1 Poll (from House) = 8 Ecology, 1 Pollution, 2 Population

### ⛰️ **Mountain + House** (Pollution Control)
```
    [Mountain]
   /         \
[Tile]    [House]
   \         /
    [Tile]
```
- **House receives**: Normal House effects + Mountain ecology penalty + 2 pollution reduction
- **Net House effect**: 2 Population, -1 Pollution (0 minimum)
- **Mountain effect**: Reduces ecology but cleans up House pollution

### 🌲 **Forest Network** (Pollution Cleanup)
```
    [Forest]
   /       \
[House] [Forest] [House]
   \       /
    [Forest]
```
- **Each Forest**: Provides +5 Ecology, -3 Pollution to all neighbors
- **Houses receive**: Multiple pollution reductions from surrounding Forests
- **Strategy**: Use Forests to offset pollution from multiple Houses

---

## Scoring Examples

### Example 1: Simple Farm + Lake
```
Grid:
[Empty] [Lake]  [Empty]
[Empty] [Farm]  [Empty]
[Empty] [Empty] [Empty]

Lake Properties:
- Base: 7 Ecology
- From Farm: 8 Ecology
- Total: 15 Ecology

Farm Properties:
- Base: 8 Ecology  
- From Lake: 7 Ecology + 5 bonus = 12 Ecology
- Total: 20 Ecology

Grid Total Score: 35
```

### Example 2: House + Farm + Mountain
```
Grid:
[Mountain] [Farm]  [Empty]
[Empty]    [House] [Lake]
[Empty]    [Empty] [Empty]

House Properties:
- Base: 2 Population, 1 Pollution
- From Farm: 8 Ecology + 3 Population + 2 Ecology (bonus)
- From Lake: 7 Ecology  
- From Mountain: -5 Ecology, -2 Pollution (bonus)
- Total: 12 Ecology, 0 Pollution, 5 Population

Farm Properties:
- Base: 8 Ecology
- From Mountain: -5 Ecology  
- From House: 2 Population, 1 Pollution
- Total: 3 Ecology, 1 Pollution, 2 Population

Mountain Properties:
- Base: 0 (Mountain doesn't receive bonuses)
- From Farm: 8 Ecology
- From House: 2 Population, 1 Pollution
- Total: 8 Ecology, 1 Pollution, 2 Population

Lake Properties:
- Base: 7 Ecology
- From House: 2 Population, 1 Pollution
- Total: 7 Ecology, 1 Pollution, 2 Population

Grid Total Score: 30 Ecology + 9 Population = 39
```

---

## Quick Reference

### Tile Effects Summary
| Tile | Universal Effect | Special Bonus |
|------|------------------|---------------|
| Grass | +2 Ecology | None |
| Forest | +5 Ecology, -3 Pollution | None |
| Farm | +8 Ecology | +5 Ecology near Lake |
| House | +2 Population, +1 Pollution | +3 Pop, +2 Eco near Farm |
| Mountain | -5 Ecology | -2 Pollution to House |
| Lake | +7 Ecology | None |

### Strategic Priorities
1. **Farm + Lake** = Highest ecology combination (13 for Farm)
2. **Forest placement** = Pollution cleanup + good ecology
3. **House + Farm** = Balanced population and ecology growth
4. **Mountain placement** = Tactical pollution reduction for Houses
5. **Central Lakes** = Maximize adjacency bonuses to multiple tiles

### Scoring Tips
- **Maximize Farm+Lake combinations** for highest ecology scores
- **Use Forests** to clean up pollution from Houses
- **Strategic Mountain placement** can neutralize House pollution
- **Cluster complementary tiles** to benefit from multiple adjacency bonuses
- **Consider pollution management** - it doesn't add to score and can waste tile potential

---

*Master the adjacency system and watch your ecosystems thrive!* 🌱
