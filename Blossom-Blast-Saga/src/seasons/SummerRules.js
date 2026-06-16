// Season rule interface: { applyMove(board, tiles), onBloom(board), getModifiers() }

export const SummerRules = {
  name: 'summer',

  /**
   * Summer: matched tiles have a 30% chance to become sun-charged.
   * Sun-charged tiles award double points when matched.
   */
  applyMove(board, matchedTiles) {
    for (const tile of matchedTiles) {
      if (tile && !tile.special && Math.random() < 0.3) {
        tile.special = 'charged';
      }
    }
  },

  /**
   * Summer bloom: all sun-charged tiles on the board activate simultaneously,
   * awarding bonus points (handled by GameplayScene via modifier).
   */
  onBloom(board) {
    for (const tile of board.getAllTiles()) {
      if (tile && tile.special === 'charged') {
        tile.special = null; // consume the charge
      }
    }
  },

  getModifiers() {
    return {
      chargedTiles: true,
      description: 'Sun-charged tiles award double points',
    };
  },
};
