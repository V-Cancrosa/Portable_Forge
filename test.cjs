const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
  try {
    const page = await browser.newPage();
    await page.setContent('<style>body{margin:0}#interface{position:fixed;inset:0}</style><canvas></canvas><div id="interface"><div id="sidebar"></div></div>');
    await page.evaluate(() => {
      const settings = {};
      window.Hooks = { on: () => {}, once: (_, callback) => callback() };
      window.ui = {sidebar:{ activeTab:"combat", changeTab(tab){this.activeTab=tab} }};
      document.body.classList.add("foe-phone");
      window.game = {system:{id:"foe-rpg"},user:{}, settings: {
        register: (_, k, opt) => settings[k] = opt,
        get: (_, k) => settings[k].default,
        set: (k, v) => { settings[k].default = v; settings[k].onChange(v); }
      }};
    });
    await page.addStyleTag({ path: "mobile.css" });
    await page.addScriptTag({ path: "mobile.js" });
    const toggle = page.locator("#portable-forge-toggle");
    const resize = async (width, height) => {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.dispatchEvent(new Event("resize")));
    };
    await resize(900, 600);
    assert(await toggle.isHidden());
    await resize(360, 640);
    assert.equal(await toggle.getAttribute("aria-pressed"), "false");
    await toggle.click();
    const ui = page.locator("#interface");
    assert.deepEqual(await ui.boundingBox(), {x:0,y:0,width:360,height:580});
    assert.equal(await ui.evaluate(e => getComputedStyle(e).zoom), "0.6");
    const nav = view => page.locator('#portable-forge-bar [data-view='+view+']');
    assert(await toggle.isHidden());
    assert.equal(await page.locator("body.foe-phone").count(),0);
    await nav("sheet").click();
    assert.equal(await page.evaluate(()=>ui.sidebar.activeTab),"actors");
    await page.evaluate(()=>game.user.character={sheet:{render(){
      document.body.insertAdjacentHTML("beforeend",'<div class="application"><header class="window-header"></header></div>');
    }}});
    await nav("sheet").click();
    assert.equal((await page.locator(".application").boundingBox()).height,580);
    await nav("chat").click();
    assert(await page.locator(".application").isHidden());
    assert.equal(await page.evaluate(()=>ui.sidebar.activeTab),"chat");
    assert.equal((await page.locator("#sidebar").boundingBox()).height,580);
    await nav("more").click();
    assert.equal(await page.evaluate(()=>ui.sidebar.activeTab),"actors");
    await nav("map").click();
    await resize(720, 640);
    assert.equal((await page.locator("#portable-forge-bar").boundingBox()).x,652);
    assert.equal(await ui.evaluate(e => getComputedStyle(e).zoom), "0.8");
    await page.evaluate(() => game.settings.set("adjustment", -15));
    assert.equal(await ui.evaluate(e => getComputedStyle(e).zoom), "0.65");
    await resize(1200, 700);
    await nav("exit").click();
    assert.equal(await page.evaluate(()=>ui.sidebar.activeTab),"combat");
    assert(await toggle.isHidden());
    assert.equal(await ui.evaluate(e => getComputedStyle(e).zoom), "1");
    await page.evaluate(() => game.settings.set("threshold", 1300));
    assert(await toggle.isVisible());
    console.log("OK");
  } finally { await browser.close(); }
})();
