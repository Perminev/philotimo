(function () {
  "use strict";

  try {
    Object.defineProperties(document, {
      hidden: {
        get: () => false,
        enumerable: true,
        configurable: true
      },
      visibilityState: {
        get: () => "visible",
        enumerable: true,
        configurable: true
      }
    });
  } catch (e) {
    console.error("Ошибка при переопределении свойств visibilityState:", e);
  }

  const originalAddEventListener = EventTarget.prototype.addEventListener;
  const blockedEvents = [
    "visibilitychange",
    "blur",
    "focus",
    "mouseleave",
    "pagehide"
  ];

  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (typeof type === "string" && blockedEvents.includes(type.toLowerCase())) {
      return;
    }
    return originalAddEventListener.call(this, type, listener, options);
  };

  const nullifyProperty = (obj, prop) => {
    try {
      Object.defineProperty(obj, prop, {
        get: () => null,
        set: () => {},
        configurable: true
      });
    } catch (e) {}
  };

  blockedEvents.forEach((evt) => {
    nullifyProperty(window, "on" + evt);
    nullifyProperty(document, "on" + evt);
  });

  const stopEvent = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  };

  blockedEvents.forEach((eventName) => {
    window.addEventListener(eventName, stopEvent, true);
    document.addEventListener(eventName, stopEvent, true);
  });

  try {
    Document.prototype.hasFocus = () => true;
  } catch (e) {}
})();