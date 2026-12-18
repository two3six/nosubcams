// 5-year cost calculator: cloud subscription vs local storage. Client-side only.
(function () {
  "use strict";
  // Prices from official pricing pages, checked Dec 18, 2026. See sources on the page.
  // perCam: plan is sold per camera/device, so cost scales with camera count.
  var PLANS = {
    "ring-solo":      { label: "Ring Solo (1 device)",                 monthly: 4.99,  annual: 49.99,  perCam: true },
    "ring-multi":     { label: "Ring Multi (all devices, one location)", monthly: 9.99,  annual: 99.99,  perCam: false },
    "ring-pro":       { label: "Ring Pro (all devices, one location)",  monthly: 19.99, annual: 199.99, perCam: false },
    "wyze-plus":      { label: "Wyze Cam Plus (1 camera per license, max 3 per account)", monthly: 3.99, annual: 29.99, perCam: true, maxLicenses: 3 },
    "wyze-unlimited": { label: "Wyze Cam Unlimited (unlimited cameras)", monthly: 9.99,  annual: 99.99,  perCam: false },
    "wyze-pro":       { label: "Wyze Cam Unlimited Pro (unlimited cameras)", monthly: 19.99, annual: 199.99, perCam: false },
    "eufy-basic":     { label: "eufy Cloud Backup Basic (1 device)",    monthly: 3.99,  annual: 39.99,  perCam: true },
    "eufy-plus":      { label: "eufy Cloud Backup Plus (all devices)",  monthly: 13.99, annual: 139.99, perCam: false },
    "arlo-aware-1":   { label: "Arlo Smart Aware, single camera",       monthly: 9.99,  annual: 95.88,  perCam: false, singleOnly: true },
    "arlo-aware":     { label: "Arlo Smart Aware, unlimited cameras",   monthly: 19.99, annual: 215.88, perCam: false },
    "arlo-secure":    { label: "Arlo Smart Secure, unlimited cameras",  monthly: 29.99, annual: 299.98, perCam: false },
    "nest-standard":  { label: "Google Home Premium Standard (Nest Aware successor)", monthly: 10, annual: 100, perCam: false },
    "nest-advanced":  { label: "Google Home Premium Advanced",          monthly: 20,    annual: 200,    perCam: false },
    "tapo-care":      { label: "Tapo Care Premium (starting price)",    monthly: 3.49,  annual: 34.99,  perCam: false },
    "custom":         { label: "Custom plan", monthly: 0, annual: 0, perCam: false }
  };

  function $(id) { return document.getElementById(id); }
  function num(id, fb) { var v = parseFloat($(id).value); return isFinite(v) ? v : fb; }
  function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  function planChanged() {
    var p = PLANS[$("plan").value];
    $("custom-wrap").hidden = $("plan").value !== "custom";
  }

  function calc() {
    var cams = Math.max(1, Math.round(num("cams", 1)));
    var years = Math.max(1, num("years", 5));
    var key = $("plan").value;
    var p = PLANS[key];
    var billing = $("billing").value;
    var monthly = p.monthly, annual = p.annual, perCam = p.perCam;
    if (key === "custom") {
      monthly = Math.max(0, num("c-monthly", 0));
      annual = Math.max(0, num("c-annual", 0));
      perCam = $("c-percam").checked;
    }
    var units = perCam ? cams : 1;
    var yearly = billing === "annual" ? annual : monthly * 12;
    var cloud = yearly * units * years;

    var local = Math.max(0, num("l-cards", 0)) * cams * Math.max(1, num("l-cardcount", 1))
      + Math.max(0, num("l-hub", 0)) + Math.max(0, num("l-drive", 0)) + Math.max(0, num("l-other", 0));

    $("c-cloud").textContent = money(cloud);
    $("c-local").textContent = money(local);
    var diff = cloud - local;
    $("c-diff").textContent = diff >= 0 ? money(diff) + " less with local storage" : money(-diff) + " less with the cloud plan";
    $("c-avg").textContent = money(cloud / (years * 12)) + " per month averaged over " + years + " years";

    var notes = [];
    if (p.maxLicenses && cams > p.maxLicenses) notes.push("Wyze sells at most " + p.maxLicenses + " Cam Plus licenses per account, so " + cams + " cameras can't all be covered this way. Compare Cam Unlimited instead.");
    if (p.singleOnly && cams > 1) notes.push("This Arlo plan covers a single camera. For more than one camera, pick Arlo Smart Aware, unlimited cameras.");
    if (key === "tapo-care") notes.push("Tapo lists this as a starting price (\"Starting at\"); the price for more cameras may be higher.");
    if (perCam) notes.push("This plan is priced per camera/device, so it's multiplied by " + cams + ".");
    notes.push("Excludes tax, price changes, and the cost of the cameras themselves.");
    $("c-notes").innerHTML = notes.map(function (n) { return "<li>" + n + "</li>"; }).join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("cost-form")) return;
    $("cost-form").addEventListener("input", calc);
    $("cost-form").addEventListener("change", calc);
    $("plan").addEventListener("change", planChanged);
    planChanged();
    calc();
  });

  window.NoSubCamsCost = { PLANS: PLANS };
})();
