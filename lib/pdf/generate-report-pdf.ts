import chromium from "@sparticuz/chromium-min";
import puppeteer from "puppeteer-core";
import { env } from "@/lib/env";

async function getExecutablePath() {
  if (env.PUPPETEER_EXECUTABLE_PATH) {
    return env.PUPPETEER_EXECUTABLE_PATH;
  }

  return chromium.executablePath();
}

export async function generatePdfBuffer(html: string) {
  const executablePath = await getExecutablePath();

  const browser = await puppeteer.launch({
    args: chromium.args,
    defaultViewport: { width: 1440, height: 1024 },
    executablePath,
    headless: true
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.emulateMediaType("screen");

    return Buffer.from(
      await page.pdf({
        format: "A4",
        printBackground: true,
        displayHeaderFooter: false,
        margin: { top: "18mm", right: "14mm", bottom: "18mm", left: "14mm" }
      })
    );
  } finally {
    await browser.close();
  }
}
