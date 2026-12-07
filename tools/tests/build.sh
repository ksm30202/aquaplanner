#!/bin/bash
# builds the test copies: sitev = as shipped (full screen opens for watching); site3 / nvroot = full screen opens in edit mode (older tests)
S=__TESTDIR__
cd $S && python3 mk3.py >/dev/null && python3 hooks.py >/dev/null && sed -i 's/window.__H=HABIT_BY_SHAPE;/window.__H=HABIT_BY_SHAPE; window.__dpi=drawPlantIllustration; window.__cm=getItemCm; window.__SWIM=SWIM; window.__pf=plantFlowAt; window.__flex=plantFlex; window.__setPF=(o)=>{PLANT_FLOW=o;}; window.__fp=getFootprintPct; window.__tan=tanninLevel; window.__flow=flowAt; window.__cf=checkFiltration; window.__FL=FILTERS; window.__tpl=applyScapeTemplate; window.__HS=HARDSCAPES; window.__PL=PLANTS; window.__icm=getItemCm; window.__tny=terrainNy; window.__tpl=applyScapeTemplate; window.__drf=drawRealFish; window.__rs=realSprite; window.__pw=renderPowerHTML; window.__reo=reorderPlaced; window.__rsb=renderSelectionBar; window.__bsp=buildSharePayload; window.__sum=buildSummaryText; window.__fit=checkItemFit; window.__compat=checkSpeciesCompat; window.__SP=SPECIES; window.__TP=TANK_PRESETS; window.__detail=openDetailModal; window.__PAN=FS_PAN; window.__FOL=FS_FOLLOW;/' site3/index.html && python3 hk2.py site3/index.html >/dev/null
python3 inline_wood.py site3/index.html
# older tests keep the bare start (empty tank, classic view, light on its timer, save buttons); the first-look tests ask for it with aq_test_firstlook=1
sed -i "s/const FIRST_LOOK = true;/const FIRST_LOOK = (() => { try { return localStorage.getItem('aq_test_firstlook') === '1'; } catch (_) { return false; } })();/" site3/index.html
grep -c "aq_test_firstlook" site3/index.html
mkdir -p sitec/site3 && cp site3/index.html sitec/site3/index.html   # sitec = as shipped on phones (tools folded away)
sed -i 's/const COMPACT_HOME = true;/const COMPACT_HOME = false;/' site3/index.html   # older tests reach every button directly
mkdir -p sitev/site3
cp site3/index.html sitev/site3/index.html
sed -i 's/state._fsEdit = false;   \/\/ full screen opens for watching/state._fsEdit = true;   \/\/ TEST: opens in edit mode/' site3/index.html
grep -c "TEST: opens in edit mode" site3/index.html
sed 's/let NATURAL = (() => {/let NATURAL = true || (() => {/' site3/index.html > nvroot/site3/index.html
for d in site3 sitev/site3 nvroot/site3 sitec/site3 siteold; do cp /home/user/aquaplanner/stats.js /home/user/aquaplanner/units.js $S/$d/ 2>/dev/null; done; true
