export const config = {
  port: parseInt(process.env.PORT || '3002', 10),
  playwright: {
    headless: process.env.PLAYWRIGHT_HEADLESS !== 'false',
    timeout: parseInt(process.env.PLAYWRIGHT_TIMEOUT || '30000', 10),
  },
};
