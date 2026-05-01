import type { Conversation, Message, ContentBlock } from '@easyclip/shared';
import { BaseParser } from './base';

export class ChatGPTParser extends BaseParser {
  canParse(url: string): boolean {
    return url.includes('chatgpt.com/share/');
  }

  async parse(url: string): Promise<Conversation> {
    const page = await this.openPage(url);

    try {
      await page.waitForSelector('[data-message-author-role]', {
        timeout: 10000,
      });

      const title = await page.title();

      const messageElements = await page.$$('[data-message-author-role]');
      const messages: Message[] = [];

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
        source: 'chatgpt',
        shareUrl: url,
        title: title || 'ChatGPT Conversation',
        messages,
        parsedAt: new Date().toISOString(),
      };
    } catch (error) {
      await page.context().close();
      throw error;
    }
  }

  private async detectRole(element: any): Promise<'user' | 'assistant'> {
    const role = await element.getAttribute('data-message-author-role');
    if (role === 'user') return 'user';
    if (role === 'assistant') return 'assistant';
    return 'assistant';
  }

  private async extractContent(element: any): Promise<ContentBlock[]> {
    const blocks: ContentBlock[] = [];
    const codeBlocks = await element.$$('pre code');

    if (codeBlocks.length > 0) {
      for (const codeBlock of codeBlocks) {
        const code = await codeBlock.textContent();
        const language =
          (await codeBlock.getAttribute('class'))
            ?.replace('language-', '')
            .trim() || 'text';

        if (code) {
          blocks.push({ type: 'code', language, code: code.trim() });
        }
      }
    }

    const textContent = await element.textContent();
    if (textContent) {
      const cleanText = textContent.trim();
      if (cleanText && blocks.length === 0) {
        blocks.push({ type: 'text', text: cleanText });
      }
    }

    return blocks;
  }
}
