import { chromium } from "playwright-core";
const BASE = "http://localhost:4173";
const SHOTS = process.env.HOME + "/workspace/your_files/v-shoes-shots";
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name, extra); } };

const browser = await chromium.launch({
  executablePath: "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--in-process-gpu"],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("404")) errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

// ---- home hero
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(600);
ok("hero shows Drift", await page.getByRole("heading", { name: "Drift" }).isVisible());
await page.screenshot({ path: `${SHOTS}/desktop-hero.png` });
await page.getByRole("button", { name: "Next shoe", exact: true }).click();
await page.waitForTimeout(400);
ok("carousel switches to Halo", await page.getByRole("heading", { name: "Halo" }).isVisible());
await page.screenshot({ path: `${SHOTS}/halo-world.png` });
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(300);
ok("keyboard carousel to Strata", await page.getByRole("heading", { name: "Strata" }).isVisible());

// ---- product 3D
await page.goto(BASE + "/product/drift/?colour=night-shift", { waitUntil: "networkidle" });
await page.waitForTimeout(2200);
ok("3D canvas present", (await page.locator("[data-testid=shoe-3d] canvas").count()) === 1);
// pixel check: canvas not blank
const nonBlank = await page.evaluate(() => {
  const c = document.querySelector("[data-testid=shoe-3d] canvas");
  const gl = c.getContext("webgl2") || c.getContext("webgl");
  return !!gl && c.width > 100;
});
ok("3D canvas sized + GL context", nonBlank);
await page.getByRole("button", { name: "Pause spin" }).click();
const box = await page.locator("[data-testid=shoe-3d] canvas").boundingBox();
const shot1 = await page.screenshot({ clip: box });
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await page.mouse.move(box.x + box.width / 2 + 260, box.y + box.height / 2 + 30, { steps: 12 });
await page.mouse.up();
await page.waitForTimeout(500);
const shot2 = await page.screenshot({ clip: box });
ok("3D drag rotates (pixels change)", !shot1.equals(shot2));
await page.screenshot({ path: `${SHOTS}/product-3d.png` });
// colour recolour
await page.getByRole("button", { name: "Colour Summit White" }).click();
await page.waitForTimeout(600);
ok("colour switch updates label+URL", (await page.locator("text=Colour Summit White").count()) >= 1 && page.url().includes("colour=summit"));
const shot3 = await page.screenshot({ clip: box });
ok("3D recolours live (pixels change)", !shot2.equals(shot3));
await page.getByRole("button", { name: "Colour Night Shift" }).click();
await page.waitForTimeout(300);
// size + add
await page.getByRole("button", { name: "Add to bag" }).click();
ok("size required error", await page.locator("text=Pick a size first").isVisible());
await page.getByRole("radio", { name: /^EU 42/ }).click();
ok("stock + SKU shown", (await page.locator("text=V-DRIFT-NIGHT-SHIFT-42").count()) >= 1);
await page.getByRole("button", { name: "Add to bag" }).click();
await page.waitForTimeout(500);
ok("bag drawer opens with line", await page.locator("text=Night Shift · EU 42").first().isVisible());
ok("bag total $180 + tax", await page.locator("text=$194.40").first().isVisible().catch(() => false));
// promo wrong + right
await page.getByLabel("Promo code").fill("NOPE");
await page.getByRole("button", { name: "Apply" }).click();
ok("wrong promo error", await page.locator("text=doesn't exist").isVisible());
await page.getByLabel("Promo code").fill("DRIFT10");
await page.getByRole("button", { name: "Apply" }).click();
await page.waitForTimeout(300);
ok("DRIFT10 discount -$18", await page.locator("text=−$18.00").first().isVisible().catch(() => false));
ok("total after promo $174.96", await page.locator("text=$174.96").first().isVisible().catch(() => false));
// checkout validation + order
await page.getByRole("button", { name: /Checkout \(demo\)/ }).click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: /Place demo order/ }).click();
ok("checkout validation errors", await page.locator("text=Enter a valid email").isVisible());
await page.getByLabel("Full name").fill("Olivia Test");
await page.getByRole("dialog").getByLabel(/^Email/).fill("olivia@example.com");
await page.getByLabel("Phone").fill("+8801700000000");
await page.getByLabel("City").fill("Dhaka");
await page.getByLabel("Street address").fill("12 Test Road");
await page.getByRole("button", { name: /Place demo order/ }).click();
await page.getByText("Order confirmed").waitFor({ timeout: 8000 }).catch(() => {});
ok("order confirmed with number", await page.getByText(/V-\d{6}/).first().isVisible().catch(() => false));
await page.keyboard.press("Escape");
// gallery
await page.getByRole("tab", { name: /Photos/ }).click();
await page.getByRole("button", { name: "Next photo" }).click();
ok("gallery counter 2/4", await page.locator("text=2 / 4").first().isVisible());
await page.evaluate(() => scrollTo(0, 1400));
await page.waitForTimeout(500);
await page.screenshot({ path: `${SHOTS}/details.png` });
ok("details exact copy", await page.locator("text=Flutes cut into the sidewall").isVisible());
ok("spec 33/25", await page.locator("text=33/25 mm").isVisible());

// ---- shoes filters/search
await page.goto(BASE + "/shoes/", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: `${SHOTS}/shoes-grid.png` });
await page.getByRole("button", { name: "Trail", exact: true }).click();
await page.waitForTimeout(300);
ok("trail filter 6 colourways", await page.locator("text=6 colourways").isVisible());
await page.getByPlaceholder("Search name or colour…").fill("volt");
await page.waitForTimeout(300);
ok("search volt finds Halo", await page.locator("text=Halo").first().isVisible());

// ---- inside + about fit finder
await page.goto(BASE + "/inside/", { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.screenshot({ path: `${SHOTS}/inside.png` });
await page.getByRole("button", { name: "Chevron rubber outsole" }).first().click();
ok("inside part switch", await page.locator("text=Full-length chevron rubber").isVisible());
await page.goto(BASE + "/about/", { waitUntil: "networkidle" });
await page.getByLabel("Your foot length (cm)").fill("26.1");
await page.getByRole("button", { name: "Find my size" }).click();
ok("fit finder EU 42", await page.locator("text=start with EU 42").isVisible());

// ---- currency
await page.goto(BASE + "/product/drift/", { waitUntil: "networkidle" });
await page.getByLabel("Currency").selectOption("BDT");
await page.waitForTimeout(300);
ok("BDT conversion ৳21,960", await page.locator("text=৳21,960").first().isVisible().catch(() => false));
await page.getByLabel("Currency").selectOption("USD");

// ---- admin
await page.goto(BASE + "/admin/", { waitUntil: "networkidle" });
await page.getByLabel("PIN").fill("1111");
await page.getByRole("button", { name: "Unlock" }).click();
ok("admin wrong PIN rejected", await page.locator("text=Wrong PIN").isVisible());
await page.getByLabel("PIN").fill("2468");
await page.getByRole("button", { name: "Unlock" }).click();
await page.waitForTimeout(600);
ok("admin dashboard", await page.getByRole("heading", { name: "Dashboard" }).isVisible());
await page.screenshot({ path: `${SHOTS}/admin-dashboard.png` });
await page.getByRole("button", { name: "Orders", exact: true }).click();
await page.waitForTimeout(400);
await page.locator("text=Olivia Test").first().waitFor({ timeout: 6000 }).catch(() => {});
ok("checkout order in admin", await page.locator("text=Olivia Test").first().isVisible().catch(() => false));
// admin price edit -> storefront
await page.getByRole("button", { name: "Products", exact: true }).click();
const priceInputs = page.locator("label:has-text('Price ×') input");
await priceInputs.first().fill("0.5");
await priceInputs.first().press("Tab");
await page.waitForTimeout(900);
await page.goto(BASE + "/product/drift/", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.locator("text=$90.00").first().waitFor({ timeout: 6000 }).catch(() => {});
ok("admin price edit reflects ($90)", await page.locator("text=$90.00").first().isVisible().catch(() => false));

// ---- responsive audit
const widths = [360, 390, 768, 1024, 1280, 1440, 1920];
for (const w of widths) {
  await page.setViewportSize({ width: w, height: 900 });
  for (const path of ["/", "/product/drift/?colour=night-shift", "/shoes/", "/inside/", "/about/", "/admin/"]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(450);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(`no overflow ${path} @${w}`, overflow <= 0, `overflow=${overflow}`);
  }
}
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(700);
await page.screenshot({ path: `${SHOTS}/mobile-hero.png` });
await page.goto(BASE + "/admin/", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: `${SHOTS}/admin-mobile.png` });

ok("zero console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
console.log(`\n${pass}/${pass + fail} checks pass, ${fail} fail`);
await browser.close();
process.exit(fail ? 1 : 0);
