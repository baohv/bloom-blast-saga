export const BOARD_COLS = 7;
export const BOARD_ROWS = 9;
export const FLOWER_TYPES = ['rose', 'tulip', 'daisy', 'lily', 'orchid', 'violet'];
export const FLOWER_COLORS = {
  rose: '#FF6B8A',
  tulip: '#FFD93D',
  daisy: '#6BCB77',
  lily: '#4D96FF',
  orchid: '#9B59B6',
  violet: '#72DDF7'
};
export const MIN_MATCH = 3;
export const CHAIN_BONUS_THRESHOLD = 6;
export const RARE_BONUS_THRESHOLD = 8;
export const BLOOM_CAPACITY = 20;
export const BLOOM_POINTS_MULTIPLIER = 50;
export const CHAIN_FILL = [0, 1, 3, 5]; // index = chain - 2
export const TILE_SIZE = 64;
export const GRID_OFFSET_X = 0; // calculated at runtime
export const GRID_OFFSET_Y = 80;
export const MOVE_LIMIT_DEFAULT = 15;
export const STAR_THRESHOLDS = [1.0, 1.5, 2.0]; // score multiplier for 1/2/3 stars
export const BG_COLOR = '#1a1a2e';
export const ANIM_DURATION = 300; // ms
export const FALL_SPEED = 0.5; // tiles per frame
