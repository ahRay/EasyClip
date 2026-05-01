import type { Conversation, Message, ContentBlock } from '@easyclip/shared';
import { BaseParser } from './base';

export class GeminiParser extends BaseParser {
  canParse(url: string): boolean {
    return (
      url.includes('gemini.google.com/share/') ||
      url.includes('g.co/gemini/share/')
    );
  }

  async parse(url: string): Promise<Conversation> {
    const page = await this.openPage(url);

    try {
      await page.waitForSelector('[data-test-id]', { timeout: 10000 });

      const title = await page.title();

      const messages: Message[] = [];
      const messageElements = await page.$$('[data-test-id*="message"]');

      for (const element of messageElements) {
        const role = await this.detectRole(element);
        const content = await this.extractContent(element);

        if (content.length > 0) {
          messages.push({
            id: this.generateId(),
            role,
            content,
          });
        }
      }

      await page.context().close();

      return {
        id: this.generateId(),
        source: 'gemini',
        shareUrl: url,
        title: title || 'Gemini Conversation',
        messages,
        parsedAt: new Date().toISOString(),
      };
    } catch (error) {
      await page.context().close();
      throw error;
    }
  }

  private async detectRole(element: any): Promise<'user' | 'assistant'> {
    const testId = await element.getAttribute('data-test-id');
    if (testId?.includes('user')) return 'user';
    if (testId?.includes('model') || testId?.includes('assistant'))
      return 'assistant';

    return 'assistant';
  }

  private async extractContent(element: any): Promise<ContentBlock[]> {
    const blocks: ContentBlock[] = [];
    const textContent = await element.textContent();

    if (textContent) {
      blocks.push({ type: 'text', text: textContent.trim() });
    }

    return blocks;
  }
}
