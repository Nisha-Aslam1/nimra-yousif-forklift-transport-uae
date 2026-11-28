import puppeteer from 'puppeteer-core';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const OUTPUT_DIR = path.resolve('client-videos/output');
const TEMP_DIR = path.resolve('client-videos/temp');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

const pages = [
  { name: 'Home Page', slug: 'home', path: '/', duration: 18 },
  { name: 'About Us', slug: 'about_us', path: '/about', duration: 14 },
  { name: 'Services', slug: 'services', path: '/services', duration: 14 },
  { name: 'Forklift Rental', slug: 'forklift_rental', path: '/forklift-rental', duration: 16 },
  { name: 'Mobile Crane Rental', slug: 'mobile_crane_rental', path: '/mobile-crane-rental', duration: 16 },
  { name: 'Repair Services', slug: 'repair_services', path: '/repair-services', duration: 14 },
  { name: 'Used Buy & Sell', slug: 'used_buy_sell', path: '/used-buy-sell', duration: 14 },
  { name: 'Fleet Catalogue', slug: 'fleet_catalogue', path: '/machinery', duration: 16 },
  { name: 'Booking Form', slug: 'booking_quote', path: '/book', duration: 14 },
  { name: 'Contact Us', slug: 'contact_us', path: '/contact', duration: 14 }
];

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--window-size=1280,800']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });

  const generatedFiles = [];

  for (const p of pages) {
    console.log(`Capturing ${p.name}...`);
    try {
      await page.goto(`${BASE_URL}${p.path}`, { waitUntil: 'networkidle0', timeout: 30000 });
      await new Promise((r) => setTimeout(r, 1500));
      await page.evaluate(() => window.scrollTo(0, 0));

      const screenshotPath = path.join(TEMP_DIR, `${p.slug}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });

      const videoPath = path.join(OUTPUT_DIR, `nimra_${p.slug}_scroll.mp4`);
      const dur = p.duration;
      const pauseTop = 1.5;
      const pauseBottom = 1.5;
      const scrollDur = Math.max(dur - pauseTop - pauseBottom, 1);
      const filter = `crop=1280:720:0:'if(lt(t,${pauseTop}),0,if(gt(t,${dur - pauseBottom}),in_h-out_h,(in_h-out_h)*(t-${pauseTop})/${scrollDur}))'`;

      execSync(`ffmpeg -y -loop 1 -i "${screenshotPath}" -vf "${filter}" -t ${dur} -c:v libx264 -preset fast -pix_fmt yuv420p -r 60 -movflags +faststart "${videoPath}"`, { stdio: 'pipe' });
      generatedFiles.push(videoPath);
      console.log(`Saved: ${videoPath}`);
    } catch (err) {
      console.error(`Error capturing ${p.name}:`, err);
    }
  }

  await browser.close();

  if (generatedFiles.length > 0) {
    const listFile = path.join(TEMP_DIR, 'concat_list.txt');
    fs.writeFileSync(listFile, generatedFiles.map((f) => `file '${f}'`).join('\n'));
    const masterVideo = path.join(OUTPUT_DIR, 'nimra_complete_website_tour.mp4');
    execSync(`ffmpeg -y -f concat -safe 0 -i "${listFile}" -c copy -movflags +faststart "${masterVideo}"`, { stdio: 'pipe' });
    console.log(`Saved master tour video: ${masterVideo}`);
  }
}

run().catch(console.error);
