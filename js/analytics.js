// Provider-neutral analytics interface.
// Provider integrations can register themselves without coupling the website
// to a specific analytics vendor. No data is sent unless analytics is enabled
// and a matching provider has been registered.
(() => {
  "use strict";

  const providers = new Map();
  let activeProvider = null;
  let initialized = false;

  // Read configuration safely and fall back to a disabled configuration.
  const getConfig = () => window.SwanteeAnalyticsConfig || {
    enabled: false,
    provider: "",
    options: {}
  };

  // Register an analytics provider adapter.
  // Expected adapter methods: initialize(options), trackPageView(), trackEvent(name, properties).
  const registerProvider = (name, adapter) => {
    if (typeof name !== "string" || !name.trim() || !adapter || typeof adapter !== "object") {
      return false;
    }

    providers.set(name, adapter);
    return true;
  };

  // Initialize only the configured provider, and only when explicitly enabled.
  const initialize = () => {
    if (initialized) return;
    initialized = true;

    const config = getConfig();
    if (config.enabled !== true || !config.provider) return;

    const adapter = providers.get(config.provider);
    if (!adapter) return;

    activeProvider = adapter;

    // Provider initialization errors must never prevent the website from working.
    try {
      if (typeof activeProvider.initialize === "function") {
        activeProvider.initialize(config.options || {});
      }
    } catch (error) {
      activeProvider = null;
    }
  };

  // Request a page-view event through the active provider, if available.
  const trackPageView = () => {
    if (!activeProvider || typeof activeProvider.trackPageView !== "function") return;
    try {
      activeProvider.trackPageView();
    } catch (error) {
      // Analytics failures are intentionally isolated from website functionality.
    }
  };

  // Request a custom event through the active provider, if available.
  const trackEvent = (name, properties = {}) => {
    if (!activeProvider || typeof activeProvider.trackEvent !== "function") return;
    try {
      activeProvider.trackEvent(name, properties);
    } catch (error) {
      // Analytics failures are intentionally isolated from website functionality.
    }
  };

  // Expose a small, stable API for website code and future provider adapters.
  window.SwanteeAnalytics = Object.freeze({
    registerProvider,
    initialize,
    trackPageView,
    trackEvent
  });
})();
