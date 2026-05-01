import { chromium, type Browser, type Page } from 'playwright';
import type { Conversation, Message, ContentBlock } from '@easyclip/shared';
import { config } from '../config';

let browserInstance: Browser | null = null;

export async function getBrowser(): Promise<Browser> {
  if (!browserInstance || !browserInstance.isConnected()) {
    browserInstance = await chromium.launch({
      headless: config.playwright.headless,
    });
  }
  return browserInstance;
}

export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
}

export abstract class BaseParser {
  abstract canParse(url: string): boolean;
  abstract parse(url: string): Promise<Conversation>;

  protected async openPage(url: string): Promise<Page> {
    const browser = await getBrowser();
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    });
    const page = await context.newPage();
    await page.goto(url, {
      waitUntil: 'networkidle',
      timeout: config.playwright.timeout,
    });
    return page;
  }

  protected generateId(): string {
    return Math.random().toString(36).substring(2, 10);
  }

  protected parseTextContent(element: string): ContentBlock[] {
    return [{ type: 'text' as const, text: element.trim() }];
  }
}
