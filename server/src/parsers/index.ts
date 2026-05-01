import { BaseParser } from './base';
import { ChatGPTParser } from './chatgpt';
import { GeminiParser } from './gemini';

const parsers: BaseParser[] = [new ChatGPTParser(), new GeminiParser()];

export function getParser(url: string): BaseParser {
  const parser = parsers.find((p) => p.canParse(url));
  if (!parser) {
    throw new Error(`Unsupported URL: ${url}`);
  }
  return parser;
}

export { closeBrowser } from './base';
