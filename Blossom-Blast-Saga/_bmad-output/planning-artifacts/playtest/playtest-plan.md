# Playtest Plan: Blossom Blast Saga Clone

**Version**: 0.2 (MVP)
**Created**: 2026-06-15
**Session Date(s)**: TBD

---

## Overview

### Objective

Validate that the core connect-flower puzzle mechanic is **fun, intuitive, and satisfying** before adding more content. Key questions:
- Can new players figure out the drag-to-connect mechanic without instruction?
- Is the difficulty curve appropriate (levels 1-30)?
- Does the bloom meter provide satisfying reward cadence?
- Are there any game-breaking bugs or UX blockers?

### Build Information

- **Version**: MVP v0.2 (post code review fixes)
- **Platform**: Web (Desktop Chrome/Firefox/Edge, Mobile Safari/Chrome)
- **Content**: 30 Spring world levels, core mechanic, bloom meter, seed chains, basic audio
- **Known Issues**: Canvas API may flicker on older Safari; particles use CPU not GPU

### Success Criteria

- **80%** of participants complete level 5 without assistance
- **60%** of participants discover chain bonuses naturally (6+ matches)
- Average star rating across levels 1-10: **≥ 2.0 out of 3**
- No CRITICAL bugs found (game crashes, softlocks)
- Overall sentiment: **"I'd play more"** from ≥ 50% of participants

---

## Participants

### Target Profile

- **Player Type**: Casual puzzle gamers
- **Genre Experience**: Familiar with match-3 / connect games (Candy Crush, Blossom Blast Saga, Gardenscapes)
- **Age Range**: 25-50 (primary target per GDD)
- **Other Criteria**: Mix of mobile and desktop players

### Recruitment

- **Count**: 3-5 participants
- **Source**: Friends/family (solo dev — no budget for external panel)
- **Compensation**: None (volunteer; coffee/thanks)

---

## Session Structure

### Pre-Session (10 minutes)

1. **Welcome (3 min)**
   - "I built a puzzle game — want to try it and tell me what you think?"
   - Emphasize: "We're testing the game, not you"

2. **Setup (4 min)**
   - Open `localhost:3000` or hosted URL in their browser
   - No recording needed (informal)
   - No instructions on HOW to play — watch what they do first

3. **Instructions (3 min)**
   - "Play as you normally would"
   - "Tell me what you're thinking if you feel like it"
   - "Ask questions anytime"
   - "You can stop whenever"

### Gameplay Session (20-30 minutes)

#### Free Play

- [x] Free play — Let them explore naturally, start from level 1
- [ ] Guided tasks — Save for focused playtest later

#### Focus Areas

1. **First-time UX** — Can they figure out the drag mechanic? How long does it take?
2. **Difficulty curve** — Do levels 1-5 feel too easy? Where do they first lose?
3. **Bloom meter** — Do they notice it? Does the bloom event feel rewarding?
4. **Chain bonuses** — Do they discover 6+ chains? Does the seed tile make sense?
5. **Mobile input** — Does touch drag work on mobile browsers?

#### Intervention Threshold

Only intervene when:

- [x] Critical bug prevents progress (console error, white screen)
- [x] Player is genuinely distressed / frustrated
- [ ] Session time is running out (20 min target)
- [x] Player explicitly asks for help

### Post-Session (10 minutes)

#### Immediate Reactions

1. "What was your overall impression — would you play this again?"
2. "What moment felt the best?"
3. "What was frustrating or confusing?"

#### Feature-Specific Questions

1. "How did you figure out how to play? Was it obvious?"
2. "Did you notice the bar at the top filling up? What did you think when it triggered?"
3. "Did you discover you could make longer chains? How did that feel?"
4. "Were any levels too easy? Too hard?"

#### Open Feedback

1. "What would you add or change?"
2. "Anything else you want to share?"

---

## Observation Guide

### What to Watch For

| Signal | Examples | Action |
|---|---|---|
| **Confusion** | Staring at board, clicking randomly, trying swap moves | Note level + time |
| **Frustration** | Repeatedly losing same level, sighing, tabbing away | Note level + cause |
| **Engagement** | Leaning in, "Nice!", "One more try", fast play | Note feature |
| **Discovery** | "Oh!", making 6+ chain, bloom trigger | Note what triggered it |
| **Boredom** | Rushing, giving up mid-level, checking phone | Note drop-off point |

### Metrics to Collect

- [ ] Levels completed (which did they stop at?)
- [ ] First match time (how long to make first move?)
- [ ] Bloom triggers (did they trigger at least one?)
- [ ] Longest chain observed
- [ ] Number of retries on each level
- [ ] Total session duration
- [ ] Star distribution (1/2/3 stars per level)

---

## Note-Taking Template

```
Participant: ___  Date: ___  Observer: ___

TIME | LEVEL | OBSERVATION | REACTION | NOTES
-----|-------|-------------|----------|------
     |       |             |          |
     |       |             |          |
     |       |             |          |

Key Moments:
1.
2.
3.

Overall Impression:

```

---

## Team Roles

| Role | Responsibilities | Assigned To |
|---|---|---|
| **Facilitator** | Welcome, observe, interview | baohv (solo dev) |
| **Note-taker** | Observations, timestamps | baohv |
| **Tech Support** | Build, troubleshooting | baohv |

*(As a solo dev, you'll facilitate and take notes simultaneously. Consider recording audio if helpful.)*

---

## Logistics

### Equipment

- [x] Game build deployed and tested (via `npx serve .` or GitHub Pages)
- [ ] Laptop/tablet for notes
- [ ] Browser console open (check for errors)
- [ ] Mobile device (test touch input)

### Testing Flow

1. Open game in browser
2. Play through levels 1-10 at minimum (or until they naturally stop)
3. After session: ask post-questions
4. If they lose interest early — that's data too!

---

## Post-Playtest Process

### Same Day

- [ ] Quick debrief — note 3 biggest reactions
- [ ] Consolidate raw notes
- [ ] Check browser console for errors

### Within 48 Hours

- [ ] Synthesize findings into report
- [ ] Identify patterns (common pain points, common joys)
- [ ] Prioritize fixes (P0 = crash, P1 = confusing, P2 = nice to have)

### Report Format

```markdown
## Playtest Report: {Date}

### Summary
- Participants: {count}
- Avg levels completed: {N}
- Overall sentiment: {positive/mixed/negative}

### Top Findings
1. {Finding with evidence}
2. {Finding with evidence}

### Priority Fixes
| Issue | Severity | Recommendation | Priority |
|---|---|---|---|
| {issue} | {sev} | {rec} | P0/P1/P2 |

### Next Steps
1. {action item}
2. {action item}
```
