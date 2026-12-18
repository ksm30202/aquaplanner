import test from 'node:test';
import assert from 'node:assert/strict';
import { bootAppInVm } from './helpers/runtime-harness.mjs';

for (const lang of ['ko', 'en', 'ja']) {
  test(`Full app boots cleanly without runtime errors (${lang})`, () => {
    const { SJ, errors, rafQueue } = bootAppInVm({ lang });
    assert.deepEqual(errors, [], `Uncaught errors during ${lang} boot: ${JSON.stringify(errors)}`);
    assert.equal(SJ.state.lang, lang);
    assert.ok(SJ.state.computed.netL > 0, 'Expected computed netL > 0 after boot');
    assert.ok(rafQueue.length > 0, 'Expected mainLoop scheduled via requestAnimationFrame');
    // Execute one animation frame safely
    rafQueue[0](1016);
    assert.deepEqual(errors, [], `Uncaught errors during animation frame (${lang})`);
  });
}

test('Applying diverse recommended presets and running simulation actions produces zero errors', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  for (const presetId of ['starter', 'native_riffle', 'turtle_musk']) {
    SJ.applySetupPreset(presetId, true);
    SJ.recalcAndRenderAll(true);
    assert.ok(SJ.state.computed.netL > 0, `Preset ${presetId} should compute positive netL`);
  }
  SJ.feedFish();
  SJ.advanceSimulationHours(48);
  SJ.scrapeAlgae();
  SJ.doWaterChange50();
  SJ.recalcAndRenderAll(false);
  assert.deepEqual(errors, [], `Unexpected errors during preset & simulation flow: ${JSON.stringify(errors)}`);
});
