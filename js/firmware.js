/* =========================================================
   Firmware page: reads /firmware/latest.json so the page never needs editing for a new release.
   ========================================================= */
(function firmwarePage() {
  const box = document.getElementById('fwBox');
  if (!box) return;
  const FOLDER = 'https://b-boxuk.co.uk/firmware/';
  const $ = id => document.getElementById(id);
  const mb = n => (n / 1048576).toFixed(1) + ' MB';

  function empty(msg) {
    $('fwStatus').textContent = msg;
    $('fwStatus').hidden = false;
    $('fwDetails').hidden = true;
  }

  fetch('/firmware/latest.json', { cache: 'no-store' })
    .then(r => {
      if (r.status === 404) { const e = new Error('none'); e.none = true; throw e; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(j => {
      if (!j || !j.version) throw new Error('no version');
      $('fwVersion').textContent = 'Version ' + j.version;
      $('fwNotes').textContent = j.notes || '';
      $('fwNotes').hidden = !j.notes;
      if (j.size) { $('fwSize').textContent = mb(j.size); $('fwSizeRow').hidden = false; }
      if (j.sha256) { $('fwHash').textContent = j.sha256; $('fwHashRow').hidden = false; }
      // only ever link to files in our own firmware folder
      if (typeof j.usb === 'string' && j.usb.startsWith(FOLDER)) {
        $('fwUsb').href = j.usb;
        $('fwUsb').hidden = false;
      }
      $('fwStatus').hidden = true;
      $('fwDetails').hidden = false;
    })
    .catch(e => empty(e.none
      ? 'No firmware has been published yet.'
      : 'The latest firmware could not be loaded right now. Please try again in a moment.'));
})();
