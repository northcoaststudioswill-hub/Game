// The graphics laboratory: a hidden, lightweight panel for tuning both visual
// languages live. Every value lives in game.config, which can be exported and
// restored as JSON.

import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';
import { PALETTES } from '../world/strata.js';
import { cloneConfig } from '../config.js';

export class Lab {
  constructor(game) {
    this.game = game;
    const cfg = game.config;
    const gui = this.gui = new GUI({ title: 'Laboratory — Genesis 001', width: Math.min(320, innerWidth - 16) });
    gui.domElement.style.zIndex = 20; gui.domElement.style.maxHeight = '96vh';
    const live = () => game.applyConfig();
    const rebuildChar = () => game.rebuildCharacter();
    const rebuildWorld = () => game.rebuildWorld();

    const perf = this.perf = { fps: '', frame: '', draw: '', tris: '', res: '' };
    const fp = gui.addFolder('Performance');
    for (const k of Object.keys(perf)) fp.add(perf, k).name({ fps: 'FPS', frame: 'Frame (ms)', draw: 'Draw calls', tris: 'Triangles', res: 'Resolution' }[k]).disable().listen();

    const fc = gui.addFolder('Contour Anatomy');
    fc.add(cfg.character, 'density', 0.5, 1.8, 0.05).name('Contour density').onFinishChange(rebuildChar);
    fc.add(cfg.character, 'thickness', 0.3, 1.4, 0.01).name('Contour thickness').onChange(live);
    fc.add(cfg.character, 'luminosity', 0.3, 2, 0.01).name('Luminosity').onChange(live);
    fc.add(cfg.character, 'energy', 0, 2, 0.01).name('Internal energy').onChange(live);
    fc.add(cfg.character, 'shell', 0, 1, 0.01).name('Surface opacity').onChange(live);
    fc.add(cfg.debug, 'construction', { 'Full character': 0, 'Guide surfaces': 1, 'Contours only': 2, 'Internal energy': 3, 'Surfaces only': 4 }).name('Construction view').onChange(live);
    fc.add(cfg.debug, 'skeleton').name('Show skeleton').onChange(live);
    fc.add(cfg.debug, 'reinforced').name('Reinforced right arm').onChange(live);
    const fpr = fc.addFolder('Proportions').close();
    const P = cfg.character.proportions;
    for (const [k, a, b] of [['legLength', 0.85, 1.2], ['torsoLength', 0.85, 1.2], ['armLength', 0.85, 1.2], ['shoulderWidth', 0.8, 1.25], ['hipWidth', 0.8, 1.25], ['headSize', 0.85, 1.2], ['build', 0.8, 1.3], ['handSize', 0.8, 1.3]]) {
      if (P[k] !== undefined) fpr.add(P, k, a, b, 0.01).onFinishChange(rebuildChar);
    }

    const fw = gui.addFolder('Sedimentary Reality');
    fw.add(cfg.world, 'palette', Object.keys(PALETTES)).name('Palette').onChange(live);
    fw.add(cfg.world, 'layerDensity', 0.5, 2, 0.05).name('Layer density').onFinishChange(rebuildWorld);
    fw.add(cfg.world, 'layerThickness', 0.4, 2, 0.05).name('Layer relief').onFinishChange(rebuildWorld);
    fw.add(cfg.world, 'erosion', 0, 2.5, 0.05).name('Erosion').onFinishChange(rebuildWorld);
    fw.add(cfg.world, 'wobble', 0, 3, 0.01).name('Band irregularity').onChange(live);
    fw.add(cfg.world, 'laminations', 0, 3, 0.01).name('Fine laminations').onChange(live);
    fw.add(cfg.world, 'glow', 0, 3, 0.01).name('Mineral glow').onChange(live);

    const fl = gui.addFolder('Lighting').close();
    fl.add(cfg.light, 'sun', 0, 5, 0.05).name('Sun').onChange(live);
    fl.add(cfg.light, 'ambient', 0, 3, 0.05).name('Sky light').onChange(live);
    fl.add(cfg.light, 'azimuth', -180, 180, 1).name('Sun azimuth').onChange(live);
    fl.add(cfg.light, 'elevation', 8, 85, 1).name('Sun elevation').onChange(live);
    fl.add(cfg.light, 'cycle').name('Light follows their day').onChange(live);
    fl.add(cfg.light, 'fog', 0, 0.006, 0.0001).name('Fog').onChange(live);
    fl.add(cfg.light, 'shadows', ['off', 'low', 'medium', 'high']).name('Shadow quality').onChange(live);

    const fr = gui.addFolder('Render and motion').close();
    fr.add(cfg.render, 'quality', ['mobile', 'balanced', 'high']).name('World detail').onChange(rebuildWorld);
    fr.add(cfg.render, 'resolution', 0.5, 1, 0.05).name('Resolution scale').onChange(live);
    fr.add(cfg.render, 'adaptive').name('Adaptive resolution');
    fr.add(cfg.anim, 'speed', 0.1, 2, 0.01).name('Animation speed').onChange(live);
    fr.add(cfg.anim, 'timeScale', 0.05, 1.5, 0.01).name('Time scale').onChange(live);
    fr.add(cfg.camera, 'sensitivity', 0.3, 2.5, 0.01).name('Look sensitivity').onChange(live);
    fr.add(cfg.camera, 'invertY').name('Invert Y').onChange(live);
    fr.add(cfg.camera, 'fov', 35, 75, 1).name('Field of view').onChange(live);
    fr.add(cfg.audio, 'volume', 0, 1, 0.01).name('Sound volume').onChange(live);

    const io = {
      export: async () => {
        const text = JSON.stringify(cloneConfig(game.config), null, 2);
        try { await navigator.clipboard.writeText(text); this.note('Configuration copied to clipboard'); return; } catch (e) { /* no clipboard: below */ }
        // inside a frame (the artifact viewer) a download does nothing: show the text to copy by hand instead
        let framed = true; try { framed = window.top !== window; } catch (e) { /* cross-origin: framed */ }
        if (framed) { prompt('Copy this configuration:', text); return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = 'unwritten-config.json'; a.click();
      },
      restore: () => {
        const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
        inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { game.restoreConfig(JSON.parse(await f.text())); this.note('Configuration restored'); } catch (e) { this.note('Could not read that file'); } };
        inp.click();
      },
      paste: () => { const t = prompt('Paste a configuration (JSON):'); if (!t) return; try { game.restoreConfig(JSON.parse(t)); this.note('Configuration restored'); } catch (e) { this.note('That is not valid JSON'); } },
      save: () => { try { localStorage.setItem('unwritten.config', JSON.stringify(cloneConfig(game.config))); this.note('Saved in this browser'); } catch (e) { this.note('Storage is not available here'); } },
      reset: () => { try { localStorage.removeItem('unwritten.config'); } catch (e) { /* no storage */ } game.restoreConfig(null); this.note('Defaults restored'); },
    };
    const fi = gui.addFolder('Configuration');
    fi.add(io, 'export').name('Export (copy)');
    fi.add(io, 'restore').name('Restore from file');
    fi.add(io, 'paste').name('Restore from text');
    fi.add(io, 'save').name('Keep for next visit');
    fi.add(io, 'reset').name('Reset to defaults');
    this.status = fi.add({ s: '' }, 's').name('').disable();
  }

  note(text) { this.status.setValue(text); clearTimeout(this._t); this._t = setTimeout(() => this.status.setValue(''), 4000); }
  refresh() { for (const c of this.gui.controllersRecursive()) c.updateDisplay(); }
  get visible() { return !this.gui._hidden; }
  toggle() { if (this.gui._hidden) this.gui.show(); else this.gui.hide(); }
  setPerf(o) { Object.assign(this.perf, o); }
}
