(() => {
  "use strict";

  const DEFAULTS = { gold: 5000, credits: 150000, inv: [], charms: 0, opened: 0, globeOwned: 1 };
  const readNumber = (key, fallback) => {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  };
  const readInventory = () => {
    try {
      const value = JSON.parse(localStorage.getItem("inv") || "[]");
      return Array.isArray(value) ? value.filter(item =>
        item && typeof item.name === "string" && Number.isFinite(Number(item.comp))
      ) : [];
    } catch { return []; }
  };

  let gold = readNumber("gold", DEFAULTS.gold);
  let credits = readNumber("credits", DEFAULTS.credits);
  let inv = readInventory();
  let charms = readNumber("charms", DEFAULTS.charms);
  let opened = readNumber("opened", DEFAULTS.opened);
  let globeOwned = readNumber("globeOwned", DEFAULTS.globeOwned);
  let usedPromos = (() => {
    try {
      const value = JSON.parse(localStorage.getItem("usedPromos") || "[]");
      return Array.isArray(value) ? value.filter(v => typeof v === "string") : [];
    } catch { return []; }
  })();
  let level = opened >= 10 ? 2 : 1;

  const tanksI = [
    { name: "Vickers Mk.3 X", chance: 20, comp: 7500 },
    { name: "M60 X", chance: 20, comp: 7500 },
    { name: "Concept 1B X", chance: 20, comp: 7500 },
    { name: "Объект 260 X", chance: 20, comp: 7500 },
    { name: "Strv K X", chance: 20, comp: 7500 }
  ];
  const tanksII = [
    { name: "МС-11 X", chance: 0, comp: 15000 },
    { name: "Super Conqueror X", chance: 33.333, comp: 7500 },
    { name: "M60 X", chance: 33.333, comp: 7500 },
    { name: "XM57 X", chance: 33.334, comp: 7500 }
  ];

  const byId = id => document.getElementById(id);
  function save() {
    localStorage.setItem("gold", String(gold));
    localStorage.setItem("credits", String(credits));
    localStorage.setItem("inv", JSON.stringify(inv));
    localStorage.setItem("charms", String(charms));
    localStorage.setItem("opened", String(opened));
    localStorage.setItem("globeOwned", String(globeOwned));
    localStorage.setItem("usedPromos", JSON.stringify(usedPromos));
    updateUI();
  }

  function updateUI() {
    level = opened >= 10 ? 2 : 1;
    byId("gold").textContent = gold.toLocaleString("ru-RU");
    byId("credits").textContent = credits.toLocaleString("ru-RU");
    byId("charms").textContent = charms;
    byId("globeLvl").textContent = level === 2 ? "II" : "I";
    byId("globeOpened").textContent = opened % 10;
    byId("globeOwn").textContent = globeOwned;
    byId("invCount").textContent = inv.length;
    byId("lvl2").textContent = level === 2 ? "II" : "I";
    const chance = level === 2 ? ms11Chance() : 0;
    byId("chance").textContent = `${chance}%`;
    byId("inventory").innerHTML = "";
    if (!inv.length) {
      const empty = document.createElement("p");
      empty.textContent = "Пусто — открой шар!";
      empty.style.cssText = "opacity:.5;text-align:center;grid-column:1/3";
      byId("inventory").appendChild(empty);
    } else {
      inv.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "inv-item";
        const name = document.createElement("b");
        name.textContent = item.name;
        const type = document.createElement("small");
        type.textContent = item.type || "Предмет";
        const br1 = document.createElement("br");
        const br2 = document.createElement("br");
        const button = document.createElement("button");
        button.textContent = `Продать ${Math.floor(Number(item.comp) / 2)} 💰`;
        button.addEventListener("click", () => sell(index));
        card.append(name, br1, type, br2, button);
        byId("inventory").appendChild(card);
      });
    }
  }

  function tab(id) {
    document.querySelectorAll(".page").forEach(page => page.classList.toggle("active", page.id === id));
    document.querySelectorAll(".tabs button").forEach((button, index) => {
      button.classList.toggle("active", ["shop", "globe", "inv"][index] === id);
    });
  }

  function buy(type) {
    if (type === "craft") {
      if (credits < 25000) return alert("Не хватает кредитов!");
      credits -= 25000;
      const dropChance = 2 + Math.min(opened * 0.03, 1.5);
      if (Math.random() * 100 < dropChance) {
        globeOwned++;
        alert("🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!");
      } else inv.push({ name: "Бустер x3", type: "Расходник", comp: 500 });
    } else if (type === "golden") {
      if (gold < 750) return alert("Не хватает золота!");
      gold -= 750;
      if (Math.random() < 0.10) {
        globeOwned++;
        alert("🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!");
      } else inv.push({ name: "Премиум день", type: "Бонус", comp: 750 });
    } else if (type === "fest") {
      if (gold < 1250) return alert("Не хватает золота!");
      gold -= 1250;
      if (Math.random() < 0.04) {
        globeOwned++;
        alert("🎉 ВЫПАЛ СНЕЖНЫЙ ШАР!");
      } else inv.push({ name: "Камуфляж Легендарный", type: "Внешний вид", comp: 1000 });
    }
    save();
  }

  function buyGlobe() {
    if (gold < 2500) return alert("Не хватает золота!");
    gold -= 2500;
    globeOwned++;
    save();
  }

  function shake() {
    const globe = byId("snowGlobe");
    globe.classList.remove("shake");
    void globe.offsetWidth;
    globe.classList.add("shake");
    if (navigator.vibrate) navigator.vibrate(80);
    byId("snow").textContent = "❄️❄️❄️";
    setTimeout(() => { byId("snow").textContent = ""; }, 700);
  }

  function ms11Chance() {
    if (opened < 4) return 1;
    if (opened < 7) return 3;
    if (opened < 10) return 5;
    if (opened < 13) return 7.5;
    return 10;
  }

  function weightedPick(pool) {
    const total = pool.reduce((sum, item) => sum + item.chance, 0);
    let roll = Math.random() * total;
    for (const item of pool) {
      roll -= item.chance;
      if (roll < 0) return item;
    }
    return pool[pool.length - 1];
  }

  function openGlobe() {
    if (globeOwned <= 0) return alert("Нет шаров! Купи в магазине.");
    globeOwned--;
    opened++;
    level = opened >= 10 ? 2 : 1;

    let win;
    if (level === 2 && Math.random() * 100 < ms11Chance()) {
      win = { name: "МС-11 X", comp: 15000 };
    } else {
      win = weightedPick(level === 1 ? tanksI : tanksII.slice(1));
    }

    charms++;
    let guaranteed = false;
    if (charms >= 10) {
      win = { name: "Vickers Mk.3 X (ГАРАНТ 10 талисманов)", comp: 7500 };
      charms = 0;
      guaranteed = true;
    }

    const duplicate = inv.some(item => item.name === win.name);
    if (duplicate) {
      gold += win.comp;
      alert(`Дубликат! Компенсация +${win.comp.toLocaleString("ru-RU")} золота.`);
    } else {
      inv.push({ name: win.name, type: `Танк ${level} ур.`, comp: win.comp });
    }

    byId("result").textContent = "";
    const result = document.createElement("div");
    result.style.cssText = "background:linear-gradient(90deg,#ffcc00,#ff9900);color:#000;padding:16px;border-radius:16px;margin-top:16px;text-align:center";
    const title = document.createElement("h3");
    title.style.margin = "0";
    title.textContent = `🎉 ${win.name}!`;
    const detail = document.createElement("p");
    detail.style.margin = "6px 0 0";
    detail.textContent = guaranteed ? "Гарант за 10 талисманов!" :
      duplicate ? `Дубликат: компенсация ${win.comp} золота.` : "Предмет добавлен в инвентарь.";
    result.append(title, detail);
    byId("result").appendChild(result);
    save();
  }


  function activatePromo() {
    const input = byId("promoInput");
    const message = byId("promoMessage");
    const code = String(input.value || "").trim().toUpperCase();
    message.classList.remove("error");

    if (!code) {
      message.textContent = "Введи промокод.";
      message.classList.add("error");
      return;
    }
    if (code !== "SNOW2027") {
      message.textContent = "Такого промокода не существует.";
      message.classList.add("error");
      return;
    }
    if (usedPromos.includes(code)) {
      message.textContent = "Этот промокод уже использован.";
      message.classList.add("error");
      return;
    }

    usedPromos.push(code);
    gold += 20000;
    save();
    input.value = "";
    message.textContent = "Успешно! Начислено 20 000 золота. ❄️";
  }

  function sell(index) {
    const item = inv[index];
    if (!item) return;
    const price = Math.floor(Number(item.comp) / 2);
    if (!confirm(`Продать ${item.name} за ${price} золота?`)) return;
    inv.splice(index, 1);
    gold += price;
    save();
  }

  window.tab = tab;
  window.buy = buy;
  window.buyGlobe = buyGlobe;
  window.shake = shake;
  window.openGlobe = openGlobe;
  window.sell = sell;\n  window.activatePromo = activatePromo;
  updateUI();
})();
