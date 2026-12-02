import { devices, expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';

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

export async function tapWithTrustedEvent(control: Locator, testInfo: TestInfo) {
  // WebKit on Linux can report zero maxTouchPoints with emulation enabled.
  // Prove the browser acted on Playwright's touch input at the real control.
  await control.evaluate(element => {
    for (const type of ['touchstart', 'pointerdown', 'click']) {
      element.addEventListener(type, event => {
        if (!event.isTrusted) return;
        const pointerType = event instanceof PointerEvent ? event.pointerType : '';
        const eventType = pointerType ? `${event.type}:${pointerType}` : event.type;
        const seen = element.getAttribute('data-test-trusted-tap') ?? '';
        element.setAttribute('data-test-trusted-tap', `${seen} ${eventType}`.trim());
      }, { once: true, capture: true });
    }
  });
  await control.tap();
  const events = (await control.getAttribute('data-test-trusted-tap') ?? '').split(' ');
  expect(events.some(event => event === 'touchstart' || event === 'pointerdown:touch' || /^click(?::|$)/.test(event)),
    'Playwright touchscreen input must reach the actual control as a trusted event').toBe(true);
  await testInfo.attach('trusted-tap.json', { body: JSON.stringify(events), contentType: 'application/json' });
}
