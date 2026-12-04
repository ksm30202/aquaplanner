p='siteold/index.html'; s=open(p).read()
s=s.replace("window.__H=HABIT_BY_SHAPE;","window.__H=HABIT_BY_SHAPE; window.FILTERS=FILTERS; window.AIR_PUMPS=AIR_PUMPS; window.WAVE_PUMPS=WAVE_PUMPS; window.__nvL=nvLights; window.__gl=getLight; window.__pd=getPowerDevices; window.__cc=cableColor; window.__ci=cableIcon; window.__NV=NV; window.__LS=LIGHTS; window.__rct=renderControlTab; window.__nss=nvSurfSources; window.__save=saveSetupNow; window.__undo=()=>document.getElementById('btnUndo')&&document.getElementById('btnUndo').click();",1)
open(p,'w').write(s)
