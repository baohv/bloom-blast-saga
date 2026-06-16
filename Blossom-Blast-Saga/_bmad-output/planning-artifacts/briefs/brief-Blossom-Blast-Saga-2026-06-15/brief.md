---
title: 'Game Brief: Blossom Blast Saga Clone'
status: final
created: 2026-06-15
updated: 2026-06-15
version: 0.2
---

# Game Brief: Blossom Blast Saga Clone

## Executive Summary

A web-based casual puzzle game that recreates the core experience of King's **Blossom Blast Saga** — a path-based flower-matching puzzle with seasonal worlds, power-ups, and progression. Players drag to connect adjacent flowers of the same color, clear boards, and advance through four seasons of escalating difficulty. Built by a solo developer for browser play — no install needed.

## Vision

**Core concept:** A casual flower-connecting puzzle game in the browser where players match blossoms to clear boards and progress through seasonal worlds.

**Elevator pitch:** "Blossom Blast Saga in your browser — matching flowers never felt this satisfying."

**Core fantasy:** The satisfying feeling of clearing a crowded board through skillful chain-matching, with the cozy aesthetic of a living garden as the setting.

## Target Players & Market

- **Primary audience:** Casual web gamers aged 25–50, especially fans of King's saga games who want to play without installing an app.
- **Play sessions:** 5–15 minutes per session, 3–5 sessions per day.
- **Market context:** Web-based casual puzzles eliminate install friction and reach a broad audience. The match-3 / connect-puzzle genre dominates casual mobile and translates directly to browser play.
- **Why they will care:** Familiar, satisfying core loop — no install, just open a link and play.

## Project Purpose

This is a learning and portfolio project, not a commercial release. Its differentiator is the development story: a solo-built game demonstrating proficiency in HTML5 Canvas / JavaScript game development.

## References

- **Blossom Blast Saga** (King, 2023) — primary source. Borrowing: connect-flower mechanic, seasonal world structure, bloom meter, power-up system. Omitting: native-mobile-specific features, monetization layers.
- **Candy Crush Saga** (King) — Borrowing: level-progression map, star-based rewards. Omitting: swap-based matching (we use connect-path instead).

## Core Fundamentals

**Genre:** Casual Connect-Puzzle (match-3 variant with path-connection, not swap).

**Core Gameplay Loop:**
1. Drag to connect 2+ adjacent flowers of the same color
2. Release to clear matched flowers and earn points
3. Clear target flowers or reach the score goal to complete a level
4. Earn stars, unlock the next level, and progress through seasonal worlds

**Gameplay Pillars:**
1. **Connect Matching** — Satisfying drag-to-connect path matching. Longer chains yield bigger rewards.
2. **Seasonal Variety** — 4 themed worlds (Spring, Summer, Autumn, Winter) with visual and rule variations.
3. **Bloom Meter** — Fill by matching, then trigger a board-wide bloom event with special effects.
4. **Power-ups & Boosters** — Power-ups earned through play (MVP: Watering Can).

**Player Experience Goals:**
- Satisfying visual and audio juice on every match
- Easy to learn, hard to master — flow state through progressive difficulty

## Content & Direction

**World / Setting:** An enchanted garden across 4 seasons. Whimsical, cozy, and relaxing.

**Art Direction:** 2D flat vector style — warm pastels for Spring, bright greens for Summer, oranges and browns for Autumn, icy blues for Winter. Achievable by a solo developer using Canvas drawing primitives and simple geometric shapes.

**Audio:** Royalty-free or simple synthesized sound effects for match, chain, bloom, and level-complete. Relaxing ambient background music.

## Scope & MVP

**Target Platforms:**
- Primary: **Web (Desktop + Mobile browsers)**
- Secondary: PWA (Progressive Web App) for install-on-device feel

**Tech Stack:**
- HTML5 Canvas (with optional WebGL rendering)
- Framework: Phaser 3 or raw Canvas 2D / PixiJS
- Language: JavaScript / TypeScript
- Save: localStorage or IndexedDB
- Hosting: itch.io, GitHub Pages, or custom domain

**Team:** 1 (solo developer)

**Timeline:** 2–4 months to MVP as a learning project.

**MVP (Truly Minimal):**
- 30 playable levels in Spring world
- Core connect-flower mechanic with bloom meter
- 1 power-up (Watering Can)
- Level progression (stars, unlock next level)
- Basic audio and visual juice
- No IAP, no ads, no online features

**Post-MVP:** Add remaining 3 worlds, additional power-ups, PWA support, and mobile touch optimization.

## Open Questions

- Hosting: itch.io? GitHub Pages? Custom domain?
- Does mobile touch input work reliably via pointer events?
- Name: placeholder *Bloom Blast* or *Flower Connect* (not "Blossom Blast Saga").
- Exact level design feel needs iteration after the first 10 playable levels.

## Key Risks

| Risk | Impact | Mitigation |
|---|---|---|
| **Clone legality** | Legal risk | Use only original assets and a distinct visual style. Avoid King's trademarks, names, and IP. |
| **Scope creep** | Solo dev + feature creep = never finishes | Stick to the MVP. No online features, no leaderboards in v1. |
| **Asset creation** | Solo developer with limited art skills | Use simple vector and geometric shapes drawn with Canvas primitives. No custom art assets required. |
