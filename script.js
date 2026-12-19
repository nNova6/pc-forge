/* =====================================================
   SCRIPT.JS - the "muscles" of the website
   It handles: the list of parts, the total price,
   the compatibility checks, performance bars, presets
   and saving.
   ===================================================== */


/* ---------- 1. THE PARTS DATA ----------
   Each part is an object. For example:
   { id: "r5-7600", name: "Ryzen 5 7600", price: 200,
     socket: "AM5", watts: 65, gaming: 70, work: 65 }
   "watts" = power the part uses. "gaming", "work", "speed"
   are simple scores from 0 to 100 that I chose myself.
   To add a new part, copy one line and change the values. */

/* ---------- PRICES IN DZD ----------
   The prices in the PARTS list below are written in US dollars.
   We convert them to Algerian dinars (DZD) when we show them.
   To change the exchange rate, change the number below.
   (The official bank rate and the street market rate are very
   different in Algeria, so choose one and say which in your report.) */
const USD_TO_DZD = 240;

// Price of a part in DZD, rounded to the nearest 500 to look like shop prices
function priceOf(part) {
  return Math.round(part.price * USD_TO_DZD / 500) * 500;
}

// Turn 125000 into "125 000 DZD"
function formatDZD(amount) {
  return amount.toLocaleString("en-US").replace(/,/g, " ") + " DZD";
}

const CATEGORIES = [
  { key: "cpu",     label: "Processor (CPU)" },
  { key: "mobo",    label: "Motherboard" },
  { key: "ram",     label: "Memory (RAM)" },
  { key: "gpu",     label: "Graphics card (GPU)" },
  { key: "storage", label: "Storage" },
  { key: "psu",     label: "Power supply (PSU)" },
  { key: "case",    label: "Case" }
];

const PARTS = {
  cpu: [
    { id: "r5-5600",  name: "AMD Ryzen 5 5600",   price: 130, socket: "AM4",     watts: 65,  gaming: 55, work: 50 },
    { id: "r5-7600",  name: "AMD Ryzen 5 7600",   price: 200, socket: "AM5",     watts: 65,  gaming: 70, work: 65 },
    { id: "r7-7800",  name: "AMD Ryzen 7 7800X3D", price: 400, socket: "AM5",    watts: 120, gaming: 95, work: 80 },
    { id: "i5-12400", name: "Intel Core i5-12400", price: 160, socket: "LGA1700", watts: 65,  gaming: 60, work: 58 },
    { id: "i7-14700", name: "Intel Core i7-14700K", price: 400, socket: "LGA1700", watts: 125, gaming: 85, work: 95 }
  ],
  mobo: [
    { id: "b550",    name: "B550 board (AM4, DDR4)",      price: 100, socket: "AM4",     ramType: "DDR4" },
    { id: "b650",    name: "B650 board (AM5, DDR5)",      price: 150, socket: "AM5",     ramType: "DDR5" },
    { id: "x670",    name: "X670E board (AM5, DDR5)",     price: 280, socket: "AM5",     ramType: "DDR5" },
    { id: "b660",    name: "B660 board (LGA1700, DDR4)",  price: 110, socket: "LGA1700", ramType: "DDR4" },
    { id: "b760",    name: "B760 board (LGA1700, DDR5)",  price: 140, socket: "LGA1700", ramType: "DDR5" }
  ],
  ram: [
    { id: "16-d4", name: "16 GB DDR4", price: 40,  ramType: "DDR4", work: 45 },
    { id: "32-d4", name: "32 GB DDR4", price: 75,  ramType: "DDR4", work: 75 },
    { id: "16-d5", name: "16 GB DDR5", price: 60,  ramType: "DDR5", work: 55 },
    { id: "32-d5", name: "32 GB DDR5", price: 110, ramType: "DDR5", work: 90 }
  ],
  gpu: [
    { id: "rx7600",  name: "Radeon RX 7600 8 GB",       price: 260,  watts: 165, gaming: 52, work: 45 },
    { id: "rtx4060", name: "GeForce RTX 4060 8 GB",     price: 300,  watts: 115, gaming: 60, work: 55 },
    { id: "rtx4070", name: "GeForce RTX 4070 Super",    price: 600,  watts: 220, gaming: 80, work: 75 },
    { id: "rtx4080", name: "GeForce RTX 4080 Super",    price: 1000, watts: 320, gaming: 92, work: 90 }
  ],
  storage: [
    { id: "ssd500", name: "500 GB SSD",       price: 40,  speed: 60 },
    { id: "nvme1",  name: "1 TB NVMe SSD",    price: 70,  speed: 85 },
    { id: "nvme2",  name: "2 TB NVMe SSD",    price: 130, speed: 90 },
    { id: "hdd2",   name: "2 TB hard drive",  price: 55,  speed: 25 }
  ],
  psu: [
    { id: "psu450",  name: "450 W power supply",  price: 45,  watts: 450 },
    { id: "psu650",  name: "650 W power supply",  price: 70,  watts: 650 },
    { id: "psu750",  name: "750 W power supply",  price: 95,  watts: 750 },
    { id: "psu850",  name: "850 W power supply",  price: 120, watts: 850 },
    { id: "psu1000", name: "1000 W power supply", price: 170, watts: 1000 }
  ],
  case: [
    { id: "mini", name: "Compact case",    price: 50 },
    { id: "mid",  name: "Mid tower case",  price: 70 },
    { id: "full", name: "Full tower case", price: 120 }
  ]
};

/* Small line drawings (SVG) shown next to each dropdown label.
   Each one is just a few shapes drawn inside a 24 x 24 box. */
const ICONS = {
  cpu:     '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  mobo:    '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="5" height="5"/><path d="M15 7h2M15 10h2M7 16h10"/>',
  ram:     '<rect x="2" y="7" width="20" height="9" rx="1"/><path d="M6 7v9M10 7v9M14 7v9M18 7v9M5 16v3M9 16v3M13 16v3M17 16v3"/>',
  gpu:     '<rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="8" cy="12" r="3"/><circle cx="16" cy="12" r="3"/><path d="M5 17v2M19 17v2"/>',
  storage: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M14 10h4M14 14h4"/>',
  psu:     '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M13 8l-4 5h4l-2 4"/>',
  case:    '<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="8" r="2.5"/><circle cx="12" cy="15" r="2.5"/>'
};

/* Ready-made builds (each one is checked to be compatible) */
const PRESETS = {
  budget: { cpu: "r5-5600", mobo: "b550", ram: "16-d4", gpu: "rx7600",
            storage: "nvme1", psu: "psu650", case: "mini" },
  gaming: { cpu: "r7-7800", mobo: "b650", ram: "32-d5", gpu: "rtx4070",
            storage: "nvme2", psu: "psu850", case: "mid" },
  editing: { cpu: "i7-14700", mobo: "b760", ram: "32-d5", gpu: "rtx4060",
             storage: "nvme2", psu: "psu850", case: "full" }
};


/* ---------- 2. THE CURRENT CHOICES ----------
   Remembers which part is picked in each category.
   An empty text "" means nothing is chosen yet. */
let selected = {};
for (const cat of CATEGORIES) {
  selected[cat.key] = "";
}


/* ---------- 3. GRAB PARTS OF THE PAGE ---------- */
const selectorsBox = document.getElementById("selectors");
const partList     = document.getElementById("partList");
const totalPrice   = document.getElementById("totalPrice");
const budgetInput  = document.getElementById("budgetInput");
const budgetMsg    = document.getElementById("budgetMsg");
const verdict      = document.getElementById("verdict");
const checkList    = document.getElementById("checkList");
const saveMsg      = document.getElementById("saveMsg");


/* ---------- 4. CREATE THE DROPDOWNS ----------
   Instead of typing 7 dropdowns by hand in HTML, we
   build them with a loop, using the CATEGORIES list. */
function buildSelectors() {
  for (const cat of CATEGORIES) {
    const field = document.createElement("div");
    field.className = "field";

    const label = document.createElement("label");
    label.htmlFor = "sel-" + cat.key;
    // icon (our own SVG code) + the text label
    label.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
                      ICONS[cat.key] + '</svg><span></span>';
    label.querySelector("span").textContent = cat.label;

    const select = document.createElement("select");
    select.id = "sel-" + cat.key;

    // First option = nothing chosen
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = "Choose...";
    select.appendChild(empty);

    // One option for each part in this category
    for (const part of PARTS[cat.key]) {
      const option = document.createElement("option");
      option.value = part.id;
      option.textContent = part.name + "  (" + formatDZD(priceOf(part)) + ")";
      select.appendChild(option);
    }

    // When the person picks something, remember it and update the page
    select.addEventListener("change", function () {
      selected[cat.key] = select.value;
      update();
    });

    // A box under the dropdown where the part photo will appear
    const preview = document.createElement("div");
    preview.className = "preview";
    preview.id = "preview-" + cat.key;

    field.appendChild(label);
    field.appendChild(select);
    field.appendChild(preview);
    selectorsBox.appendChild(field);
  }
}

// Find the full part object for a category (or null if none chosen)
function getPart(catKey) {
  const id = selected[catKey];
  for (const part of PARTS[catKey]) {
    if (part.id === id) return part;
  }
  return null;
}

// Make the dropdowns show what is in "selected" (used by presets / load)
function syncDropdowns() {
  for (const cat of CATEGORIES) {
    document.getElementById("sel-" + cat.key).value = selected[cat.key];
  }
}


/* ---------- 4b. PART PHOTOS ----------
   Photos live in the "images" folder and are named after the
   part id, for example: images/r5-7600.jpg
   If a photo file is missing, we show a grey box instead,
   so the page never looks broken. */
function makePhoto(part, small) {
  const img = document.createElement("img");
  img.src = "images/" + part.id + ".jpg";
  img.alt = part.name;
  img.className = small ? "photo thumb" : "photo";

  // "error" happens when the file cannot be found
  img.addEventListener("error", function () {
    const box = document.createElement("div");
    box.className = small ? "photo thumb placeholder" : "photo placeholder";
    box.textContent = small ? "" : "No photo yet";
    img.replaceWith(box);
  });

  return img;
}

// Show the photo of the chosen part under each dropdown
function showPreviews() {
  for (const cat of CATEGORIES) {
    const box = document.getElementById("preview-" + cat.key);
    box.innerHTML = "";
    const part = getPart(cat.key);
    if (part) {
      box.appendChild(makePhoto(part, false));
    }
    // highlight the card (box.parentElement) when something is chosen
    box.parentElement.classList.toggle("chosen", part !== null);
  }
}


/* ---------- 5. THE MAIN UPDATE FUNCTION ----------
   Runs every time something changes. It redraws the
   summary, the total, the checks and the bars. */
function update() {
  showPreviews();
  showSummary();
  showCompatibility();
  showPerformance();
  showBudget();
}


/* ---------- 6. SUMMARY AND TOTAL ---------- */
function getTotal() {
  let total = 0;
  for (const cat of CATEGORIES) {
    const part = getPart(cat.key);
    if (part) total += priceOf(part);
  }
  return total;
}

function showSummary() {
  partList.innerHTML = "";
  let anyChosen = false;

  for (const cat of CATEGORIES) {
    const part = getPart(cat.key);
    if (!part) continue;          // skip categories with nothing chosen
    anyChosen = true;

    const li = document.createElement("li");

    const left = document.createElement("div");
    left.className = "part-name";
    const small = document.createElement("span");
    small.className = "cat";
    small.textContent = cat.label;
    left.appendChild(small);
    left.appendChild(document.createTextNode(part.name));

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatDZD(priceOf(part));

    li.appendChild(makePhoto(part, true));   // small photo
    li.appendChild(left);
    li.appendChild(price);
    partList.appendChild(li);
  }

  if (!anyChosen) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No parts chosen yet.";
    partList.appendChild(li);
  }

  animateTotal(getTotal());

  // Count how many categories have a part, e.g. "5/7"
  let count = 0;
  for (const cat of CATEGORIES) {
    if (getPart(cat.key)) count++;
  }
  document.getElementById("partCount").textContent = count + "/" + CATEGORIES.length;
}

// The total price counts up or down smoothly instead of jumping
let shownTotal = 0;
let animationId = null;

function animateTotal(target) {
  cancelAnimationFrame(animationId);
  const start = shownTotal;
  const startTime = performance.now();
  const duration = 450;   // milliseconds

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    shownTotal = Math.round(start + (target - start) * progress);
    totalPrice.textContent = formatDZD(shownTotal);
    if (progress < 1) {
      animationId = requestAnimationFrame(step);
    }
  }
  animationId = requestAnimationFrame(step);
}


/* ---------- 7. COMPATIBILITY CHECKS ----------
   Three rules:
   1. CPU socket must match the motherboard socket.
   2. RAM type (DDR4 / DDR5) must match the motherboard.
   3. The power supply must be strong enough. */
function showCompatibility() {
  const cpu = getPart("cpu");
  const mobo = getPart("mobo");
  const ram = getPart("ram");
  const gpu = getPart("gpu");
  const psu = getPart("psu");

  const results = [];   // each result: { ok: true/false, text: "..." }

  // Rule 1: socket
  if (cpu && mobo) {
    if (cpu.socket === mobo.socket) {
      results.push({ ok: true, text: "CPU and motherboard both use the " + cpu.socket + " socket." });
    } else {
      results.push({ ok: false, text: "The CPU needs socket " + cpu.socket +
        " but the motherboard is " + mobo.socket + "." });
    }
  }

  // Rule 2: RAM type
  if (ram && mobo) {
    if (ram.ramType === mobo.ramType) {
      results.push({ ok: true, text: "RAM and motherboard both use " + ram.ramType + "." });
    } else {
      results.push({ ok: false, text: "The RAM is " + ram.ramType +
        " but the motherboard needs " + mobo.ramType + "." });
    }
  }

  // Rule 3: power supply
  // Estimated use = CPU + graphics card + 100 W for everything else.
  // We want 20% extra room, so we multiply by 1.2.
  if (psu && (cpu || gpu)) {
    const cpuWatts = cpu ? cpu.watts : 0;
    const gpuWatts = gpu ? gpu.watts : 0;
    const needed = Math.ceil((cpuWatts + gpuWatts + 100) * 1.2);

    if (psu.watts >= needed) {
      results.push({ ok: true, text: "The " + psu.watts + " W power supply is enough (about " +
        needed + " W recommended)." });
    } else {
      results.push({ ok: false, text: "The " + psu.watts + " W power supply is too weak. " +
        "This build needs about " + needed + " W." });
    }
  }

  // Draw the results
  checkList.innerHTML = "";
  let problems = 0;

  for (const r of results) {
    const li = document.createElement("li");
    li.className = r.ok ? "ok" : "bad";
    li.textContent = r.text;
    checkList.appendChild(li);
    if (!r.ok) problems++;
  }

  // The headline message
  if (results.length === 0) {
    verdict.textContent = "Pick a CPU, motherboard, RAM or power supply to see checks.";
    verdict.className = "verdict";
  } else if (problems === 0) {
    verdict.textContent = "No problems found.";
    verdict.className = "verdict good";
  } else if (problems === 1) {
    verdict.textContent = "1 problem to fix.";
    verdict.className = "verdict bad";
  } else {
    verdict.textContent = problems + " problems to fix.";
    verdict.className = "verdict bad";
  }
}


/* ---------- 8. PERFORMANCE BARS ----------
   Each bar mixes the scores of the chosen parts.
   The numbers like 0.65 mean "how much this part matters".
   Missing parts count as 0, so the bars grow as you add parts. */
function score(part, field) {
  return part && part[field] ? part[field] : 0;
}

function showPerformance() {
  const cpu = getPart("cpu");
  const gpu = getPart("gpu");
  const ram = getPart("ram");
  const storage = getPart("storage");

  // Gaming depends mostly on the graphics card
  const gaming = 0.65 * score(gpu, "gaming") + 0.35 * score(cpu, "gaming");

  // Editing uses CPU, RAM, graphics card and fast storage
  const editing = 0.40 * score(cpu, "work") + 0.25 * score(ram, "work") +
                  0.20 * score(gpu, "work") + 0.15 * score(storage, "speed");

  // Office work needs very little, so the score is boosted (max 100)
  const office = Math.min(100, 1.3 * (0.45 * score(cpu, "work") +
                  0.30 * score(ram, "work") + 0.25 * score(storage, "speed")));

  setBar("Gaming", gaming);
  setBar("Editing", editing);
  setBar("Office", office);
}

function setBar(name, value) {
  const rounded = Math.round(value);
  document.getElementById("bar" + name).style.width = rounded + "%";
  document.getElementById("num" + name).textContent = rounded;
}


/* ---------- 9. BUDGET ---------- */
function showBudget() {
  const budget = Number(budgetInput.value);
  const total = getTotal();

  if (!budget || budget <= 0) {
    budgetMsg.textContent = "";
    budgetMsg.className = "note";
  } else if (total > budget) {
    budgetMsg.textContent = "Over budget by " + formatDZD(total - budget) + ".";
    budgetMsg.className = "note bad";
  } else {
    budgetMsg.textContent = "Within budget. " + formatDZD(budget - total) + " left.";
    budgetMsg.className = "note good";
  }
}

budgetInput.addEventListener("input", showBudget);


/* ---------- 10. PRESETS AND CLEAR ---------- */
const presetButtons = document.querySelectorAll("[data-preset]");
for (const button of presetButtons) {
  button.addEventListener("click", function () {
    const preset = PRESETS[button.dataset.preset];
    for (const cat of CATEGORIES) {
      selected[cat.key] = preset[cat.key];
    }
    syncDropdowns();
    update();
  });
}

document.getElementById("clearBtn").addEventListener("click", function () {
  for (const cat of CATEGORIES) {
    selected[cat.key] = "";
  }
  syncDropdowns();
  update();
});


/* ---------- 11. SAVE AND LOAD (localStorage) ---------- */
document.getElementById("saveBtn").addEventListener("click", function () {
  try {
    localStorage.setItem("pcForgeBuild", JSON.stringify(selected));
    saveMsg.textContent = "Build saved in this browser.";
  } catch (error) {
    saveMsg.textContent = "Could not save in this browser.";
  }
});

document.getElementById("loadBtn").addEventListener("click", function () {
  try {
    const saved = localStorage.getItem("pcForgeBuild");
    if (!saved) {
      saveMsg.textContent = "No saved build found yet.";
      return;
    }
    const data = JSON.parse(saved);
    for (const cat of CATEGORIES) {
      selected[cat.key] = data[cat.key] || "";
    }
    syncDropdowns();
    update();
    saveMsg.textContent = "Saved build loaded.";
  } catch (error) {
    saveMsg.textContent = "Could not load the saved build.";
  }
});


/* ---------- 12. START THE APP ---------- */
buildSelectors();
update();
