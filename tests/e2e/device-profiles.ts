import { devices, expect, test, type Page, type TestInfo } from '@playwright/test';

export const desktopViewport = { width: 1280, height: 800 };
export const desktopDisplay = {
  viewport: desktopViewport, screen: desktopViewport, deviceScaleFactor: 2,
  hasTouch: false, isMobile: false,
};

export const primaryDeviceProfiles = {
  chromium: { ...devices['Desktop Chrome'], ...desktopDisplay },
  'webkit-desktop': { ...devices['Desktop Safari'], ...desktopDisplay },
};

export const primaryDeviceSpecs = [
  'global-header-visibility.spec.ts',
  'vercel-changed-route-smoke.spec.ts',
];

const getProfile = (testInfo: TestInfo) => {
  const profile = primaryDeviceProfiles[testInfo.project.name as keyof typeof primaryDeviceProfiles];
  if (!profile) throw new Error('A primary device project is required');
  return profile;
};

export const primaryDeviceTest = test.extend({
  viewport: async ({}, use, testInfo) => use(getProfile(testInfo).viewport),
  screen: async ({}, use, testInfo) => use(getProfile(testInfo).screen),
});

export async function recordPrimaryDevice(page: Page, testInfo: TestInfo) {
  const browser = page.context().browser();
  const profile = getProfile(testInfo);
  if (!browser) throw new Error('A Playwright browser is required');
  expect(browser.browserType().name()).toBe(profile.defaultBrowserType);
  expect(page.viewportSize()).toEqual(profile.viewport);

  const actual = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: devicePixelRatio,
    maxTouchPoints: navigator.maxTouchPoints,
  }));
  expect(actual).toMatchObject({ ...profile.viewport, pixelRatio: profile.deviceScaleFactor });
  expect(testInfo.project.use.hasTouch).toBe(profile.hasTouch);
  expect(testInfo.project.use.isMobile).toBe(profile.isMobile);
  await testInfo.attach('primary-device.json', {
    body: JSON.stringify({
      simulated: true,
      project: testInfo.project.name,
      browser: browser.browserType().name(),
      version: browser.version(),
      mobile: profile.isMobile,
      touchEmulation: profile.hasTouch,
      ...actual,
    }),
    contentType: 'application/json',
  });
}
