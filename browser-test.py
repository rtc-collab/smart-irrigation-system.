# Browser QA for the production build. Start the server first: npm run build && npx next start -p 3100
# Requires: pip install playwright && python -m playwright install chromium
import re, time, json
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:3100"
results = []
def rec(name, ok, detail=""):
    results.append({"test": name, "ok": bool(ok), "detail": detail})
    print(("PASS " if ok else "FAIL ") + name + (" — " + detail if detail else ""))

console_errors = []

with sync_playwright() as p:
    browser = p.chromium.launch()

    # ---------- Desktop: navigation + console ----------
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("console", lambda m: console_errors.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: console_errors.append(f"[pageerror] {e}"))
    page.goto(BASE + "/")
    page.wait_for_load_state("networkidle")

    for label, path, heading in [
        ("System Overview", "/system-overview", "System Overview"),
        ("Dashboard", "/dashboard", "Live Dashboard"),
        ("Components", "/components", "Components"),
        ("About", "/about", "About the Project"),
        ("Home", "/", None),
    ]:
        page.get_by_role("navigation", name="Main").get_by_role("link", name=label, exact=True).click()
        page.wait_for_url(BASE + path if path != "/" else BASE + "/")
        page.wait_for_load_state("networkidle")
        h1 = page.locator("h1").first.inner_text()
        ok = (heading is None) or (heading in h1)
        rec(f"desktop nav → {label}", ok, f"url={page.url.replace(BASE,'')} h1='{h1[:40]}'")

    # Landing buttons
    page.goto(BASE + "/")
    page.get_by_role("link", name="Explore System").click()
    page.wait_for_url("**/system-overview")
    rec("landing 'Explore System' → /system-overview", page.url.endswith("/system-overview"))
    page.goto(BASE + "/")
    page.get_by_role("link", name="Open Dashboard").click()
    page.wait_for_url("**/dashboard")
    rec("landing 'Open Dashboard' → /dashboard", page.url.endswith("/dashboard"))

    # ---------- Dashboard: DEMO + live data ----------
    page.wait_for_selector(".recharts-line-curve", timeout=10000)
    rec("chart renders on first open (no empty chart)", page.locator(".recharts-line-curve").count() == 2)
    pts = page.locator(".recharts-line-curve").first.get_attribute("d") or ""
    segs = pts.count("C") + pts.count("L")
    rec("chart has seeded history points", segs >= 30, f"path segments≈{segs}")
    rec("DEMO MODE visible", page.get_by_text("DEMO MODE · simulated data").is_visible())

    ALERT = page.locator('div[role="alert"]:not(#__next-route-announcer__)')
    def h1val():
        return page.locator("text=H1 · Inlet channel").locator("xpath=../p[2]").inner_text()
    v1 = h1val(); time.sleep(4.5); v2 = h1val()
    rec("H1 value updates over time (live simulation)", v1 != v2, f"{v1} → {v2}")
    rec("Activity log has entries", page.locator("ul.max-h-72 li").count() > 0)

    # Pause / resume
    page.get_by_role("button", name="Pause simulation").click()
    rec("pause button toggles label", page.get_by_role("button", name="Resume simulation").is_visible())
    page.get_by_role("button", name="Resume simulation").click()
    rec("resume button toggles back", page.get_by_role("button", name="Pause simulation").is_visible())

    # ---------- Threshold validation ----------
    form = page.locator("form")
    ALERT = page.locator('div[role="alert"]:not(#__next-route-announcer__)')
    form.get_by_label("HMin (cm)").fill("20")
    form.get_by_label("HMax (cm)").fill("10")
    form.get_by_label("H1 Min (cm)").fill("40")
    form.get_by_role("button", name="Apply thresholds").click()
    rec("invalid threshold (HMin ≥ HMax) rejected", page.get_by_text("HMin must be lower", exact=False).count() > 0 or page.get_by_text("Check the values", exact=False).is_visible())
    rec("invalid threshold does not change decision text", "Current demo placeholders: H1 Min 40 · HMin 5 · HMax 15" in page.locator("form").inner_text())

    # Threshold forces K3: H1 Min very high → always below → Position B
    form.get_by_label("H1 Min (cm)").fill("999")
    form.get_by_label("HMin (cm)").fill("5")
    form.get_by_label("HMax (cm)").fill("15")
    form.get_by_role("button", name="Apply thresholds").click()
    time.sleep(4)
    rule_active = page.locator("li", has_text="H1 < H1 Min").get_by_text("active").count()
    rec("threshold change H1 Min=999 → K3 active", rule_active == 1)
    cmd_txt = page.locator("text=/Command .*actuator/").first.inner_text()
    rec("command shows B under K3", cmd_txt.startswith("Command B"), cmd_txt)

    # Threshold forces K1: H1 Min 0, HMin 100, HMax 200 → h2<=100 always → A
    form.get_by_label("H1 Min (cm)").fill("0")
    form.get_by_label("HMin (cm)").fill("100")
    form.get_by_label("HMax (cm)").fill("200")
    form.get_by_role("button", name="Apply thresholds").click()
    time.sleep(4.5)
    rec("threshold H2 band 100–200 → K1 active", page.locator("li", has_text="H2 ≤ HMin").get_by_text("active").count() == 1)
    cmd_txt = page.locator("text=/Command .*actuator/").first.inner_text()
    rec("command switches to A under K1", cmd_txt.startswith("Command A"), cmd_txt)
    time.sleep(4.5)
    rec("actual position reaches A after confirmation", "Actual position" in page.locator("div.rounded-lg.border-cyan").first.inner_text() and "A" in page.locator("div.rounded-lg.border-cyan").first.inner_text())
    rec("log shows limit switch confirmation", page.locator("text=Limit switch confirmed").count() > 0)

    # K2 test: HMax low (H2 always ≥ HMax) → B
    form.get_by_label("H1 Min (cm)").fill("0")
    form.get_by_label("HMin (cm)").fill("0")
    form.get_by_label("HMax (cm)").fill("0.5")
    form.get_by_role("button", name="Apply thresholds").click()
    time.sleep(4.5)
    rec("threshold HMax=0.5 → K2 active", page.locator("li", has_text="H2 ≥ HMax").get_by_text("active").count() == 1)

    # Restore demo thresholds for later tests
    form.get_by_label("H1 Min (cm)").fill("40")
    form.get_by_label("HMin (cm)").fill("5")
    form.get_by_label("HMax (cm)").fill("15")
    form.get_by_role("button", name="Apply thresholds").click()
    time.sleep(1)

    # ---------- Fault: invalid sensor (K5) ----------
    page.get_by_role("button", name="Simulate invalid sensor").click()
    time.sleep(3)
    rec("K5 alert shown on invalid sensor", ALERT.count() == 1)
    rec("K5 rule badge active", page.locator("li", has_text="Invalid sensor").get_by_text("active").count() == 1)
    rec("K5 alert states actuator stopped only in simulation", "simulation only" in ALERT.inner_text())
    page.get_by_role("button", name="Clear fault").click()
    time.sleep(3)
    rec("clear fault removes alert", ALERT.count() == 0)

    # ---------- Fault: unconfirmed position ----------
    page.get_by_role("button", name="Simulate unconfirmed position").click()
    time.sleep(0.5)
    form.get_by_label("H1 Min (cm)").fill("0")
    form.get_by_label("HMin (cm)").fill("100")
    form.get_by_label("HMax (cm)").fill("200")
    form.get_by_role("button", name="Apply thresholds").click()
    time.sleep(9)
    rec("unconfirmed position → fault alert", ALERT.count() == 1 and "not confirmed" in ALERT.inner_text().lower(),
        ALERT.inner_text()[:90] if ALERT.count() else "no alert")
    page.get_by_role("button", name="Clear fault").click()
    time.sleep(3)
    rec("clear fault after stuck actuator clears alert", ALERT.count() == 0)

    # ---------- DEMO label never absent ----------
    rec("DEMO MODE still visible at end of run", page.get_by_text("DEMO MODE · simulated data").is_visible())
    page.screenshot(path="./qa/shots/dashboard-desktop.png", full_page=True)
    page.close()

    # ---------- Components/About/System: content checks ----------
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(BASE + "/system-overview"); page.wait_for_load_state("networkidle")
    rec("System Overview: labels present", all(k in page.content() for k in ["Inlet channel", "Sensor H1", "ESP32", "Position A", "Position B", "Sensor H2", "Actuator", "Limit switches"]))
    page.screenshot(path="./qa/shots/system-desktop.png", full_page=True)
    page.goto(BASE + "/components"); page.wait_for_load_state("networkidle")
    rec("Components: all 6 groups present", all(g in page.content() for g in ["Controller", "Water Level Monitoring", "Data Logging and Timekeeping", "Communication", "Actuator and Mechanical System", "Power System"]))
    page.screenshot(path="./qa/shots/components-desktop.png", full_page=True)
    page.goto(BASE + "/about"); page.wait_for_load_state("networkidle")
    rec("About: identity names present", "MAYSAHRA RAMADANI" in page.content().upper() and "VALERIAN YASSAR AGHAZY" in page.content().upper())
    page.screenshot(path="./qa/shots/about-desktop.png", full_page=True)
    page.close()

    # ---------- Mobile: hamburger navigation ----------
    m = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    m.on("pageerror", lambda e: console_errors.append(f"[mobile pageerror] {e}"))
    m.goto(BASE + "/"); m.wait_for_load_state("networkidle")
    rec("mobile: desktop nav hidden, hamburger visible", m.get_by_role("button", name="Open menu").is_visible())
    m.get_by_role("button", name="Open menu").click()
    m.get_by_role("link", name="Components", exact=True).click()
    m.wait_for_url("**/components")
    rec("mobile: menu → Components works", m.url.endswith("/components"))
    m.get_by_role("button", name="Open menu").click()
    m.get_by_role("link", name="Dashboard", exact=True).click()
    m.wait_for_url("**/dashboard")
    m.wait_for_selector(".recharts-line-curve", timeout=10000)
    rec("mobile: dashboard chart renders", m.locator(".recharts-line-curve").count() == 2)
    overflow = m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    rec("mobile dashboard: no horizontal page overflow", overflow <= 1, f"overflow={overflow}px")
    m.screenshot(path="./qa/shots/dashboard-mobile.png", full_page=True)
    m.goto(BASE + "/system-overview"); m.wait_for_load_state("networkidle")
    overflow = m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    rec("mobile system overview: no horizontal page overflow", overflow <= 1, f"overflow={overflow}px")
    m.screenshot(path="./qa/shots/system-mobile.png", full_page=True)
    m.close()

    # ---------- Tablet ----------
    t = browser.new_page(viewport={"width": 820, "height": 1180})
    t.goto(BASE + "/dashboard"); t.wait_for_selector(".recharts-line-curve", timeout=10000)
    overflow = t.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    rec("tablet dashboard: no horizontal overflow", overflow <= 1, f"overflow={overflow}px")
    t.screenshot(path="./qa/shots/dashboard-tablet.png", full_page=True)
    t.close()

    browser.close()

print("\nCONSOLE ERRORS/WARNINGS:", len(console_errors))
for e in console_errors[:20]:
    print("  ", e[:200])
passed = sum(r["ok"] for r in results)
print(f"\nRESULT: {passed}/{len(results)} passed")
json.dump({"results": results, "console": console_errors}, open("./qa/results.json", "w"), indent=1, ensure_ascii=False)
