import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const swPath = path.join(rootDir, "service-worker.js");
const appJsPath = path.join(rootDir, "app.js");
const srcAppJsPath = path.join(rootDir, "src/app.js");

describe("service worker and offline functionality", () => {
  it("creates service-worker.js in the root directory", () => {
    expect(fs.existsSync(swPath)).toBe(true);
  });

  it("specifies cache name and essential assets (HTML, CSS, JS, icons)", () => {
    const content = fs.readFileSync(swPath, "utf-8");
    expect(content).toMatch(/CACHE_NAME\s*=/);
    expect(content).toMatch(/\.html/);
    expect(content).toMatch(/\.css/);
    expect(content).toMatch(/\.js|\.jsx/);
    expect(content).toMatch(/\.svg|\.png|\.webp|icon/);
  });

  it("handles install, activate, and fetch events in service worker", () => {
    const content = fs.readFileSync(swPath, "utf-8");
    expect(content).toContain("addEventListener('install'");
    expect(content).toContain("addEventListener('activate'");
    expect(content).toContain("addEventListener('fetch'");
    expect(content).toContain("caches.open");
    expect(content).toContain("addAll");
    expect(content).toContain("caches.delete");
    expect(content).toContain("caches.match");
    expect(content).toContain("respondWith");
  });

  it("creates app.js and registers the service worker", () => {
    expect(fs.existsSync(appJsPath)).toBe(true);
    expect(fs.existsSync(srcAppJsPath)).toBe(true);

    const rootAppContent = fs.readFileSync(appJsPath, "utf-8");
    const srcAppContent = fs.readFileSync(srcAppJsPath, "utf-8");

    expect(rootAppContent).toContain("serviceWorker");
    expect(rootAppContent).toContain("register('/service-worker.js')");
    expect(srcAppContent).toContain("serviceWorker");
    expect(srcAppContent).toContain("register('/service-worker.js')");
  });
});

describe("service worker runtime events", () => {
  let listeners;
  let mockCaches;
  let mockCache;

  beforeEach(() => {
    listeners = {};
    mockCache = {
      addAll: vi.fn().mockResolvedValue(undefined),
      put: vi.fn().mockResolvedValue(undefined),
      match: vi.fn(),
    };
    mockCaches = {
      open: vi.fn().mockResolvedValue(mockCache),
      keys: vi.fn().mockResolvedValue(["old-cache-v0", "iso-week-number-cache-v2", "iso-week-number-cache-v3"]),
      delete: vi.fn().mockResolvedValue(true),
      match: vi.fn(),
    };

    globalThis.self = {
      location: {
        origin: "https://viikkonro.fi",
      },
      addEventListener: (event, handler) => {
        listeners[event] = handler;
      },
      skipWaiting: vi.fn().mockResolvedValue(undefined),
      clients: {
        claim: vi.fn().mockResolvedValue(undefined),
      },
    };
    globalThis.caches = mockCaches;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("pre-caches assets on install and skips waiting", async () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    expect(listeners.install).toBeDefined();

    let waitPromise;
    const installEvent = {
      waitUntil: vi.fn((promise) => {
        waitPromise = promise;
      }),
    };

    listeners.install(installEvent);
    await waitPromise;

    expect(mockCaches.open).toHaveBeenCalled();
    expect(mockCache.addAll).toHaveBeenCalled();
    const cachedUrls = mockCache.addAll.mock.calls[0][0];
    expect(cachedUrls).toContain("/");
    expect(cachedUrls).toContain("/index.html");
  });

  it("deletes old caches and claims clients on activate", async () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    expect(listeners.activate).toBeDefined();

    let waitPromise;
    const activateEvent = {
      waitUntil: vi.fn((promise) => {
        waitPromise = promise;
      }),
    };

    listeners.activate(activateEvent);
    await waitPromise;

    expect(mockCaches.keys).toHaveBeenCalled();
    expect(mockCaches.delete).toHaveBeenCalledWith("old-cache-v0");
    expect(mockCaches.delete).toHaveBeenCalledWith("iso-week-number-cache-v2");
    expect(mockCaches.delete).not.toHaveBeenCalledWith("iso-week-number-cache-v3");
  });

  it("serves documents from the network first and refreshes the cached copy", async () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    expect(listeners.fetch).toBeDefined();

    // A document must never be answered from cache while the network is up:
    // every page embeds the current week number and today's date.
    const staleCachedResponse = { status: 200, body: "stale-week-45" };
    mockCaches.match.mockResolvedValue(staleCachedResponse);

    const freshResponse = {
      status: 200,
      type: "basic",
      clone: vi.fn().mockReturnValue({ status: 200, body: "fresh-week-48" }),
    };
    globalThis.fetch = vi.fn().mockResolvedValueOnce(freshResponse);

    let respondPromise;
    const fetchEvent = {
      request: { url: "https://viikkonro.fi/", method: "GET" },
      respondWith: vi.fn((promise) => {
        respondPromise = promise;
      }),
    };

    listeners.fetch(fetchEvent);
    const result = await respondPromise;

    expect(globalThis.fetch).toHaveBeenCalledWith(fetchEvent.request);
    expect(result).toBe(freshResponse);
    expect(result).not.toBe(staleCachedResponse);
    expect(mockCache.put).toHaveBeenCalled();
  });

  it("treats extensionless prerendered routes as documents", async () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    mockCaches.match.mockResolvedValue({ status: 200, body: "stale" });
    const freshResponse = {
      status: 200,
      type: "basic",
      clone: vi.fn().mockReturnValue({ status: 200 }),
    };
    globalThis.fetch = vi.fn().mockResolvedValue(freshResponse);

    for (const url of [
      "https://viikkonro.fi/viikko-48-2026",
      "https://viikkonro.fi/nimipaivat/tanaan",
      "https://viikkonro.fi/index.html",
    ]) {
      let respondPromise;
      const fetchEvent = {
        request: { url, method: "GET" },
        respondWith: vi.fn((promise) => {
          respondPromise = promise;
        }),
      };
      listeners.fetch(fetchEvent);
      expect(await respondPromise).toBe(freshResponse);
    }
  });

  it("serves hashed build assets from cache without hitting the network", async () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    const cachedAsset = { status: 200, body: "hashed-bundle" };
    mockCaches.match.mockResolvedValue(cachedAsset);
    globalThis.fetch = vi.fn();

    let respondPromise;
    const fetchEvent = {
      request: { url: "https://viikkonro.fi/assets/react-YIniwMeJ.js", method: "GET" },
      respondWith: vi.fn((promise) => {
        respondPromise = promise;
      }),
    };

    listeners.fetch(fetchEvent);
    expect(await respondPromise).toBe(cachedAsset);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("fetches an uncached document from the network", async () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    mockCaches.match.mockResolvedValue(null);
    const mockNetworkResponse = {
      status: 200,
      type: "basic",
      clone: vi.fn().mockReturnValue({ status: 200 }),
    };
    globalThis.fetch = vi.fn().mockResolvedValueOnce(mockNetworkResponse);

    let respondPromise;
    const fetchEvent = {
      request: { url: "https://viikkonro.fi/about", method: "GET" },
      respondWith: vi.fn((promise) => {
        respondPromise = promise;
      }),
    };

    listeners.fetch(fetchEvent);
    const result = await respondPromise;
    expect(globalThis.fetch).toHaveBeenCalledWith(fetchEvent.request);
    expect(result).toBe(mockNetworkResponse);
  });

  it("bypasses API and cross-origin requests", () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    const apiEvent = {
      request: { url: "https://viikkonro.fi/api/billing/catalog", method: "GET" },
      respondWith: vi.fn(),
    };
    listeners.fetch(apiEvent);
    expect(apiEvent.respondWith).not.toHaveBeenCalled();

    const crossOriginEvent = {
      request: { url: "https://www.clarity.ms/tag/xyz", method: "GET" },
      respondWith: vi.fn(),
    };
    listeners.fetch(crossOriginEvent);
    expect(crossOriginEvent.respondWith).not.toHaveBeenCalled();
  });

  it("falls back to root cached page on offline navigation errors", async () => {
    const swContent = fs.readFileSync(swPath, "utf-8");
    const runSw = new Function("self", "caches", swContent);
    runSw(globalThis.self, globalThis.caches);

    mockCaches.match.mockImplementation((req) => {
      if (req === "/" || req?.url === "https://viikkonro.fi/") {
        return Promise.resolve({ status: 200, body: "offline-shell" });
      }
      return Promise.resolve(null);
    });

    globalThis.fetch = vi.fn().mockRejectedValueOnce(new Error("Network down"));

    let respondPromise;
    const fetchEvent = {
      request: {
        url: "https://viikkonro.fi/mika-on-viikkonumero",
        method: "GET",
        mode: "navigate",
        headers: {
          get: (name) => (name.toLowerCase() === "accept" ? "text/html" : null),
        },
      },
      respondWith: vi.fn((promise) => {
        respondPromise = promise;
      }),
    };

    listeners.fetch(fetchEvent);
    const result = await respondPromise;
    expect(result).toEqual({ status: 200, body: "offline-shell" });
  });
});
