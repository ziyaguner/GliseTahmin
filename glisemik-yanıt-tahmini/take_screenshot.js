import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  // Set a good viewport for screenshots
  await page.setViewport({ width: 1440, height: 900 });

  console.log('Navigating to local site...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

  // Wait a little extra just in case animations are running
  await new Promise(r => setTimeout(r, 2000));

  console.log('Taking full page screenshot...');
  await page.screenshot({ path: 'screenshot_main.png', fullPage: true });

  console.log('Taking viewport screenshot...');
  await page.screenshot({ path: 'screenshot_hero.png', fullPage: false });

  await browser.close();
  console.log('Screenshots saved!');
})();
