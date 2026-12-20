// Vialog free reconstitution calculator (pure arithmetic, no dosing guidance)
(function () {
  const $ = id => document.getElementById(id);
  const n = v => parseFloat(String(v).replace(',', '.'));
  const f = (x, d) => Number(x.toFixed(d)).toString();
  function run() {
    const vial = n($('c-vial').value) / ($('c-vu').value === 'mcg' ? 1000 : 1);
    const water = n($('c-water').value);
    const dose = n($('c-dose').value) / ($('c-du').value === 'mcg' ? 1000 : 1);
    const syr = n($('c-syr').value);
    const out = $('c-out');
    if (!(vial > 0 && water > 0 && dose > 0)) { out.classList.add('empty'); return; }
    out.classList.remove('empty');
    const conc = vial / water, vol = dose / conc, units = vol * 100;
    $('c-units').textContent = f(units, 1);
    $('c-conc').textContent = f(conc, 3) + ' mg/mL';
    $('c-vol').textContent = f(vol, 3) + ' mL';
    $('c-per').textContent = f(vial / dose, 1);
    $('c-fill').style.width = Math.min(100, units / (syr * 100) * 100) + '%';
    $('c-cap').textContent = syr * 100;
    $('c-warn').hidden = vol <= syr + 1e-9;
  }
  document.querySelectorAll('#calc input, #calc select').forEach(e => e.addEventListener('input', run));
  run();
})();
