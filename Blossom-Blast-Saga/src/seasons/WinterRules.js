// Season rule interface: { applyMove(board, tiles), onBloom(board), getModifiers() }

export const WinterRules = {
  name: 'winter',

  /**
   * Winter: frozen tiles already handled by Tile.js (hp: 2 when special=FROZEN)
   * and by GameplayScene._afterMatchAnimation (HP decrement logic).
   * This rule ensures new tiles spawned during Winter levels have
   * a chance to be frozen.
   */
  applyMove(board, matchedTiles) {
    // After a match, newly spawned tiles have a small chance to be frozen
    // (this is handled at board fill time, so this is a no-op here)
    // Visual-only: nothing to do at move time
  },

  /**
   * Winter bloom: all frozen tiles on the board thaw by 1 HP.
   * If a tile reaches HP 0, it clears automatically.
   */
  onBloom(board) {
    for (const tile of board.getAllTiles()) {
      if (tile && tile.special === 'frozen' && tile.hp > 1) {
        tile.hp--; // partially thaw
      } else if (tile && tile.special === 'frozen' && tile.hp === 1) {
        // Fully thawed — clear and replace with random type
        tile.special = null;
        tile.hp = 1;
      }
    }
  },

  getModifiers() {
    return {
      frozenTiles: true,
      description: 'Frozen tiles require 2 matches to clear',
    };
  },
};
