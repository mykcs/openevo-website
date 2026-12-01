import { devices, expect, type Page, type TestInfo } from '@playwright/test';

const desktop = { width: 1440, height: 900 };
const tablet = { width: 1376, height: 1032 };
const phone = { width: 440, height: 956 };

export const primaryDeviceProfiles = {
  chromium: { ...devices['Desktop Chrome'], viewport: desktop, screen: desktop },
  'webkit-ipad': {
    ...devices['iPad Pro 11 landscape'],
    viewport: tablet, screen: tablet, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
  },
  'webkit-iphone': {
    ...devices['iPhone 16 Pro Max'],
    viewport: phone, screen: phone, deviceScaleFactor: 3, hasTouch: true, isMobile: true,
  },
};

export const primaryDeviceSpecs = [
  'global-header-visibility.spec.ts',
  'vercel-changed-route-smoke.spec.ts',
];

export async function recordPrimaryDevice(page: Page, testInfo: TestInfo) {
  const browser = page.context().browser();
  const profile = primaryDeviceProfiles[testInfo.project.name as keyof typeof primaryDeviceProfiles];
  if (!profile || !browser) throw new Error('A primary device project is required');
  expect(browser.browserType().name()).toBe(profile.defaultBrowserType);
  expect(page.viewportSize()).toEqual(profile.viewport);

  const actual = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: devicePixelRatio,
    touch: navigator.maxTouchPoints > 0,
  }));
  expect(actual).toEqual({
    ...profile.viewport,
    pixelRatio: profile.deviceScaleFactor,
    touch: profile.hasTouch,
  });
  await testInfo.attach('primary-device.json', {
    body: JSON.stringify({
      project: testInfo.project.name,
      browser: browser.browserType().name(),
      version: browser.version(),
      mobile: profile.isMobile,
      ...actual,
    }),
    contentType: 'application/json',
  });
}
