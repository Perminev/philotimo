(() => {
  const BLOCKED_EVENTS = [
    "copy",
    "cut",
    "selectstart",
    "contextmenu",
    "dragstart"
  ];

  const INLINE_ATTRS = [
    "oncopy",
    "oncut",
    "onpaste",
    "onselectstart",
    "oncontextmenu",
    "onmousedown",
    "ondragstart"
  ];

  for (const type of BLOCKED_EVENTS) {
    window.addEventListener(
      type,
      (event) => {
        event.stopImmediatePropagation();
      },
      { capture: true }
    );
  }

  window.addEventListener(
    "keydown",
    (event) => {
      const isMod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (isMod && (key === "c" || key === "a" || key === "x")) {
        event.stopImmediatePropagation();
      }
    },
    { capture: true }
  );

  function cleanElement(el) {
    if (!(el instanceof Element)) return;

    for (const attr of INLINE_ATTRS) {
      if (el.hasAttribute(attr)) {
        el.removeAttribute(attr);
      }
    }

    if (el instanceof HTMLElement && el.style.userSelect === "none") {
      el.style.setProperty("user-select", "text", "important");
    }

    if (el.shadowRoot) {
      injectShadowStyle(el.shadowRoot);
      scanTree(el.shadowRoot);
    }
  }

  function injectShadowStyle(shadowRoot) {
    if (shadowRoot.querySelector('style[data-unlock-copy="1"]')) return;
    const style = document.createElement("style");
    style.setAttribute("data-unlock-copy", "1");
    style.textContent = `
      *, *::before, *::after {
        -webkit-user-select: text !important;
        user-select: text !important;
      }
    `;
    shadowRoot.prepend(style);
  }

  function scanTree(root) {
    if (!root) return;
    if (root instanceof Element) {
      cleanElement(root);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    let node = walker.currentNode;
    while (node) {
      cleanElement(node);
      node = walker.nextNode();
    }
  }

  function init() {
    scanTree(document.documentElement);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes") {
          cleanElement(mutation.target);
        } else if (mutation.type === "childList") {
          for (const added of mutation.addedNodes) {
            scanTree(added);
          }
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [...INLINE_ATTRS, "style"]
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();