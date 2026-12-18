// Camera storage calculator. All math is client-side; no data leaves the browser.
// Unit convention (matches Reolink's published tables): 1 GB = 1024 MB.
(function () {
  "use strict";
  var KBIT_PER_GB = 1024 * 1024 * 8; // kilobits in 1 GB (1 GB = 1024^2 KB, 1 KB = 8 kbit), as in Reolink tables
  var SIZES_GB = [32, 64, 128, 256, 512, 1024, 2048, 4096, 6144, 8192, 12288, 16384];

  function $(id) { return document.getElementById(id); }
  function num(id, fallback) {
    var v = parseFloat($(id).value);
    return isFinite(v) ? v : fallback;
  }
  function fmtGB(gb) {
    if (gb >= 1024) return (gb / 1024).toFixed(gb / 1024 >= 10 ? 1 : 2) + " TB (" + Math.round(gb).toLocaleString() + " GB)";
    if (gb >= 10) return gb.toFixed(1) + " GB";
    return gb.toFixed(2) + " GB";
  }
  function fmtSize(gb) { return gb >= 1024 ? (gb / 1024) + " TB" : gb + " GB"; }
  function fmtDays(d) {
    if (d >= 365) return (d / 365).toFixed(1) + " years (" + Math.round(d).toLocaleString() + " days)";
    if (d >= 2) return d.toFixed(1) + " days";
    return (d * 24).toFixed(1) + " hours";
  }

  // GB written per camera per day
  function gbPerCamDay(kbps, hoursPerDay) {
    return kbps * hoursPerDay * 3600 / KBIT_PER_GB;
  }

  function calc() {
    var cams = Math.max(1, Math.round(num("cams", 1)));
    var kbps = Math.max(1, num("kbps", 4096));
    var sub = $("substream").checked ? Math.max(0, num("subkbps", 0)) : 0;
    var total = kbps + sub;
    var mode = document.querySelector('input[name="mode"]:checked').value;
    var hours = mode === "continuous" ? 24 : Math.min(24, Math.max(0, num("eventhours", 1)));
    var days = Math.max(1, num("days", 14));
    var have = Math.max(0, num("have", 0));

    var perDay = gbPerCamDay(total, hours) * cams;
    var need = perDay * days;
    var rec = null;
    for (var i = 0; i < SIZES_GB.length; i++) { if (SIZES_GB[i] >= need) { rec = SIZES_GB[i]; break; } }

    $("r-perday").textContent = fmtGB(perDay);
    $("r-need").textContent = fmtGB(need);
    $("r-size").textContent = rec ? fmtSize(rec) : "more than 16 TB (split across drives or lower the bitrate)";
    $("r-have").textContent = have > 0 && perDay > 0 ? fmtDays(have / perDay) : "—";
    $("r-detail").textContent = cams + " camera" + (cams > 1 ? "s" : "") + " × " + total.toLocaleString() + " kbps × " +
      hours + " h/day × " + days + " days" + (sub ? " (includes " + sub + " kbps sub-stream)" : "");
  }

  function presetChanged() {
    var sel = $("preset");
    var opt = sel.options[sel.selectedIndex];
    if (opt.dataset.kbps) $("kbps").value = opt.dataset.kbps;
    $("preset-note").textContent = opt.dataset.note || "";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = $("storage-form");
    if (!form) return;
    form.addEventListener("input", calc);
    form.addEventListener("change", calc);
    $("preset").addEventListener("change", presetChanged);
    document.querySelectorAll('input[name="mode"]').forEach(function (r) {
      r.addEventListener("change", function () {
        $("events-wrap").hidden = document.querySelector('input[name="mode"]:checked').value !== "events";
      });
    });
    function subToggle() { $("sub-wrap").hidden = !$("substream").checked; }
    $("substream").addEventListener("change", subToggle);
    subToggle();
    presetChanged();
    calc();
  });

  // exposed for automated checks
  window.NoSubCamsStorage = { gbPerCamDay: gbPerCamDay, KBIT_PER_GB: KBIT_PER_GB };
})();
