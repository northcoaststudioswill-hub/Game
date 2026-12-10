  /* ---------------------------------------------------------------- JOINT NAME LABELS */
  const labelBox = $('labels');
  const labelled = jointList.filter((j) => !/^(index|middle|ring|pinky|thumb|toe)/.test(j.name));
  const labelEls = labelled.map((j) => { const el = document.createElement('span'); el.textContent = j.name; labelBox.appendChild(el); return el; });
  let showLabels = false;
  labelBox.hidden = true;
  const v3 = new T.Vector3();
  function updateLabels() {
    const w = window.innerWidth, h = window.innerHeight;
    for (let i = 0; i < labelled.length; i++) {
      const j = labelled[i];
      v3.setFromMatrixPosition(j.matrixWorld).project(camera);
      const side = /L$/.test(j.name) ? 1 : (/R$/.test(j.name) ? -1 : 0);
      const x = (v3.x * 0.5 + 0.5) * w, y = (-v3.y * 0.5 + 0.5) * h;
      labelEls[i].style.display = v3.z < 1 ? '' : 'none';
      labelEls[i].style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(' +
        (side === 0 ? '-50%' : (v3.x > 0 ? '10px' : 'calc(-100% - 10px)')) + ',-50%)';
    }
  }

