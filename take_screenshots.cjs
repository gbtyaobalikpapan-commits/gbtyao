const puppeteer = require('puppeteer');
const AdmZip = require('adm-zip');
const fs = require('fs');
const path = require('path');

const PORT = 5174;
const BASE_URL = `http://localhost:${PORT}`;

const pages = [
  { path: '/', name: '1_Beranda_Desktop', width: 1920, height: 1080 },
  { path: '/', name: '1_Beranda_Mobile', width: 375, height: 812 },
  { path: '/portal', name: '2_Portal_Admin_Desktop', width: 1920, height: 1080 },
  { path: '/portal', name: '2_Portal_Admin_Mobile', width: 375, height: 812 },
  { path: '/database', name: '3_Database_Jemaat_Desktop', width: 1920, height: 1080 },
  { path: '/database', name: '3_Database_Jemaat_Mobile', width: 375, height: 812 },
  { path: '/kas', name: '4_Kas_Gereja_Desktop', width: 1920, height: 1080 },
  { path: '/kas', name: '4_Kas_Gereja_Mobile', width: 375, height: 812 },
];

(async () => {
  const screenshotsDir = path.join(__dirname, 'screenshots_temp');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir);
  }

  console.log('Membuka browser...');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  for (const item of pages) {
    console.log(`Mengambil screenshot: ${item.name}...`);
    await page.setViewport({ width: item.width, height: item.height });
    await page.goto(`${BASE_URL}${item.path}`, { waitUntil: 'networkidle0' });
    
    // Tunggu sebentar untuk memastikan animasi selesai
    await new Promise(resolve => setTimeout(resolve, 2000));

    await page.screenshot({ 
      path: path.join(screenshotsDir, `${item.name}.png`),
      fullPage: true 
    });
  }

  await browser.close();
  console.log('Semua screenshot berhasil diambil.');

  console.log('Membuat file ZIP...');
  const zip = new AdmZip();
  zip.addLocalFolder(screenshotsDir);
  
  const zipPath = path.join(__dirname, 'Screenshots_GBT_YAO.zip');
  zip.writeZip(zipPath);
  
  console.log(`File ZIP berhasil dibuat di: ${zipPath}`);

  // Hapus folder temporary
  fs.rmSync(screenshotsDir, { recursive: true, force: true });
  console.log('Selesai!');
})();
