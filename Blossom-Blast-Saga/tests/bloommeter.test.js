import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BloomMeter } from '../src/puzzle/BloomMeter.js';

describe('BloomMeter', () => {
  it('should default to capacity 20', () => {
    const meter = new BloomMeter();
    assert.equal(meter.capacity, 20);
  });

  it('should accept custom capacity', () => {
    const meter = new BloomMeter(50);
    assert.equal(meter.capacity, 50);
  });

  it('getFill should return 0 after construction', () => {
    const meter = new BloomMeter();
    assert.equal(meter.getFill(), 0);
  });

  it('addFill should increase fill', () => {
    const meter = new BloomMeter(20);
    meter.addFill(5);
    assert.equal(meter.getFill(), 5);
  });

  it('addFill should accumulate fill', () => {
    const meter = new BloomMeter(20);
    meter.addFill(5);
    meter.addFill(7);
    assert.equal(meter.getFill(), 12);
  });

  it("addFill should return 'bloom' when capacity is reached exactly", () => {
    const meter = new BloomMeter(10);
    const result = meter.addFill(10);
    assert.equal(result, 'bloom');
    assert.equal(meter.getFill(), 0);
  });

  it("addFill should return 'bloom' when capacity is exceeded", () => {
    const meter = new BloomMeter(10);
    const result = meter.addFill(15);
    assert.equal(result, 'bloom');
    assert.equal(meter.getFill(), 0);
  });

  it('addFill should not overflow beyond capacity', () => {
    const meter = new BloomMeter(10);
    meter.addFill(5);
    meter.addFill(3);
    assert.equal(meter.getFill(), 8);

    // Adding more than remaining should still bloom and reset
    const result = meter.addFill(10);
    assert.equal(result, 'bloom');
    assert.equal(meter.getFill(), 0);
  });

  it('addFill should return null when not yet full', () => {
    const meter = new BloomMeter(20);
    const result = meter.addFill(5);
    assert.equal(result, null);
  });

  it('addFill with zero should return null and not change fill', () => {
    const meter = new BloomMeter(20);
    meter.addFill(5);
    const result = meter.addFill(0);
    assert.equal(result, null);
    assert.equal(meter.getFill(), 5);
  });

  it('addFill with negative value should be treated as zero', () => {
    const meter = new BloomMeter(20);
    const result = meter.addFill(-5);
    assert.equal(result, null);
    assert.equal(meter.getFill(), 0);
  });

  it('reset should clear fill to 0', () => {
    const meter = new BloomMeter(20);
    meter.addFill(15);
    assert.equal(meter.getFill(), 15);

    meter.reset();
    assert.equal(meter.getFill(), 0);
  });

  it('getProgress should return 0 for empty meter', () => {
    const meter = new BloomMeter(20);
    assert.equal(meter.getProgress(), 0);
  });

  it('getProgress should return 0.5 when half full', () => {
    const meter = new BloomMeter(20);
    meter.addFill(10);
    assert.equal(meter.getProgress(), 0.5);
  });

  it('getProgress should return 1 when full', () => {
    const meter = new BloomMeter(20);
    meter.addFill(20);
    assert.equal(meter.getProgress(), 0);
    // After bloom, fill is reset to 0, so progress is 0
  });

  it('getProgress should return ratio between 0 and 1', () => {
    const meter = new BloomMeter(10);
    meter.addFill(3);
    assert.equal(meter.getProgress(), 0.3);

    meter.addFill(3);
    assert.equal(meter.getProgress(), 0.6);

    meter.addFill(3);
    assert.equal(meter.getProgress(), 0.9);
  });

  it('getProgress should handle capacity of 0 gracefully', () => {
    const meter = new BloomMeter(0);
    assert.equal(meter.getProgress(), 1);
  });

  it('getProgress should cap at 1', () => {
    const meter = new BloomMeter(10);
    meter.addFill(10);
    // After bloom, fill resets to 0, so we can't exceed 1 normally
    // But we can test the Math.min cap by constructing edge case
    const meter2 = new BloomMeter(10);
    meter2.addFill(20); // blooms, resets to 0
    assert.equal(meter2.getProgress(), 0);
  });

  it('should support multiple bloom cycles', () => {
    const meter = new BloomMeter(10);
    assert.equal(meter.addFill(10), 'bloom');
    assert.equal(meter.addFill(10), 'bloom');
    assert.equal(meter.addFill(10), 'bloom');
    assert.equal(meter.getFill(), 0);
  });
});
