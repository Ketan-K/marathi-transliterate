import test from "node:test";
import assert from "node:assert/strict";

function createMockDOM(viewport = { width: 1200, height: 800 }) {
  const popupNodes = [];
  const doc = {
    activeElement: null,
    body: {
      appendChild(node) {
        node.parentNode = doc.body;
        popupNodes.push(node);
      },
      removeChild(node) {
        const idx = popupNodes.indexOf(node);
        if (idx >= 0) popupNodes.splice(idx, 1);
        node.parentNode = null;
      }
    },
    createElement(tag) {
      const node = {
        tag,
        style: {},
        className: "",
        textContent: "",
        children: [],
        parentNode: null,
        offsetHeight: 120,
        listeners: {},
        appendChild(child) {
          child.parentNode = node;
          node.children.push(child);
        },
        replaceChildren(...items) {
          node.children = [...items];
        },
        addEventListener(type, fn) {
          (node.listeners[type] ??= []).push(fn);
        },
        removeEventListener(type, fn) {
          if (!node.listeners[type]) return;
          node.listeners[type] = node.listeners[type].filter((item) => item !== fn);
        }
      };
      return node;
    }
  };

  class MockInput {}
  class MockTextArea {}
  class MockEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.bubbles = Boolean(init.bubbles);
    }
  }

  function createField(kind = "textarea", initial = "") {
    const proto = kind === "input" ? MockInput.prototype : MockTextArea.prototype;
    const el = Object.create(proto);
    let value = initial;
    const listeners = {};
    el.selectionStart = initial.length;
    el.selectionEnd = initial.length;
    Object.defineProperty(el, "value", {
      configurable: true,
      get() {
        return value;
      },
      set(next) {
        value = String(next);
        // Real browser behavior: programmatic value assignment jumps caret to end
        el.selectionStart = value.length;
        el.selectionEnd = value.length;
      }
    });
    el.addEventListener = (type, fn) => {
      (listeners[type] ??= []).push(fn);
    };
    el.removeEventListener = (type, fn) => {
      if (!listeners[type]) return;
      listeners[type] = listeners[type].filter((item) => item !== fn);
    };
    el.dispatchEvent = (event) => {
      for (const fn of [...(listeners[event.type] ?? [])]) {
        fn(event);
      }
    };
    el.getBoundingClientRect = () => ({ left: 280, top: 20, bottom: 60 });
    el.setSelectionRange = (start, end) => {
      el.selectionStart = start;
      el.selectionEnd = end;
    };
    return el;
  }

  return { doc, MockInput, MockTextArea, MockEvent, createField, popupNodes, viewport };
}

function withMockDOM(fn, viewport) {
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const prevInput = globalThis.HTMLInputElement;
  const prevTextarea = globalThis.HTMLTextAreaElement;
  const prevEvent = globalThis.Event;

  const mock = createMockDOM(viewport);
  globalThis.document = mock.doc;
  globalThis.window = { innerWidth: mock.viewport.width, innerHeight: mock.viewport.height };
  globalThis.HTMLInputElement = mock.MockInput;
  globalThis.HTMLTextAreaElement = mock.MockTextArea;
  globalThis.Event = mock.MockEvent;

  return Promise.resolve()
    .then(() => fn(mock))
    .finally(() => {
      globalThis.document = prevDoc;
      globalThis.window = prevWin;
      globalThis.HTMLInputElement = prevInput;
      globalThis.HTMLTextAreaElement = prevTextarea;
      globalThis.Event = prevEvent;
    });
}

function typeInto(el, text) {
  const start = el.selectionStart;
  const end = el.selectionEnd;
  const next = el.value.slice(0, start) + text + el.value.slice(end);
  el.value = next;
  el.setSelectionRange(start + text.length, start + text.length);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

function pressKey(el, key, extra = {}) {
  const event = {
    type: "keydown",
    key,
    code: key === " " ? "Space" : key,
    metaKey: false,
    ctrlKey: false,
    isComposing: false,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    ...extra
  };
  el.dispatchEvent(event);
  return event;
}

test("attachDevanagari keeps caret after trailing space and avoids popup re-entry bugs", async () => {
  const { attachDevanagari } = await import("../src/dom.js");

  await withMockDOM(({ doc, createField, popupNodes }) => {
    const el = createField("textarea", "");
    doc.activeElement = el;

    // Observe caret as seen synchronously by external input listeners
    const observedInputEvents = [];
    el.addEventListener("input", () => {
      observedInputEvents.push({
        value: el.value,
        selectionStart: el.selectionStart,
        selectionEnd: el.selectionEnd
      });
    });

    const events = [];
    const handler = attachDevanagari(el, {
      defaultEnabled: true,
      onTransliterate: (payload) => events.push(payload)
    });

    // 1. Type "sakhar" + Space -> "साखर " with caret at 5 (after the space)
    typeInto(el, "sakhar");
    assert.equal(popupNodes[0].style.display, "flex");

    const space1 = pressKey(el, " ");
    assert.equal(space1.defaultPrevented, true);
    assert.equal(el.value, "साखर ");
    assert.equal(el.selectionStart, 5);
    assert.equal(el.selectionEnd, 5);
    assert.equal(popupNodes[0].style.display, "none");
    assert.equal(popupNodes[0].children.length, 0);
    assert.deepEqual(observedInputEvents.at(-1), {
      value: "साखर ",
      selectionStart: 5,
      selectionEnd: 5
    });
    assert.deepEqual(events.at(-1), { original: "sakhar", transliterated: "साखर" });

    // 2. Continue typing "kanda" + Space -> "साखर कांदा " with caret at 11
    typeInto(el, "kanda");
    assert.equal(el.value, "साखर kanda");
    pressKey(el, " ");
    assert.equal(el.value, "साखर कांदा ");
    assert.equal(el.selectionStart, 11);
    assert.equal(el.selectionEnd, 11);

    // 3. Mid-text insert before "कांदा": "साखर aniकांदा" + Space -> "साखर आणि कांदा", caret at 9
    el.value = "साखर कांदा";
    el.setSelectionRange(5, 5);
    typeInto(el, "ani");
    assert.equal(el.value, "साखर aniकांदा");
    pressKey(el, " ");
    assert.equal(el.value, "साखर आणि कांदा");
    assert.equal(el.selectionStart, 9);
    assert.equal(el.selectionEnd, 9);
    assert.equal(popupNodes[0].style.display, "none");

    // 4. Mid-text word followed by an existing space: no double space, caret stays at 5, no popup reopen
    el.value = "sakhar kanda";
    el.setSelectionRange(6, 6);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    pressKey(el, " ");
    assert.equal(el.value, "साखर kanda");
    assert.equal(el.selectionStart, 5);
    assert.equal(el.selectionEnd, 5);
    assert.equal(popupNodes[0].style.display, "none");
    assert.equal(popupNodes[0].children.length, 0);

    // 5. Enter converts without trailing space and keeps caret at end of converted word
    el.value = "साखर ";
    el.setSelectionRange(5, 5);
    typeInto(el, "kanda");
    pressKey(el, "Enter");
    assert.equal(el.value, "साखर कांदा");
    assert.equal(el.selectionStart, 10);
    assert.equal(el.selectionEnd, 10);

    // 6. Tab converts with trailing space
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "tel");
    pressKey(el, "Tab");
    assert.equal(el.value, "तेल ");
    assert.equal(el.selectionStart, 4);

    handler.detach();
    assert.equal(popupNodes.length, 0);
  });
});

test("attachDevanagari handles Backspace undo, digit selection, arrows, Escape, and Ctrl/Cmd+M", async () => {
  const { attachDevanagari } = await import("../src/dom.js");

  await withMockDOM(({ doc, createField, popupNodes }) => {
    const el = createField("input", "");
    doc.activeElement = el;
    const toggles = [];
    const handler = attachDevanagari(el, {
      defaultEnabled: true,
      enableShortcut: true,
      onToggle: (state) => toggles.push(state)
    });

    // Backspace undo right after Space
    typeInto(el, "sakhar");
    pressKey(el, " ");
    assert.equal(el.value, "साखर ");
    assert.equal(el.selectionStart, 5);
    pressKey(el, "Backspace");
    assert.equal(el.value, "sakhar");
    assert.equal(el.selectionStart, 6);
    assert.equal(el.selectionEnd, 6);

    // Backspace undo right after Enter (at endPos)
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "kanda");
    pressKey(el, "Enter");
    assert.equal(el.value, "कांदा");
    pressKey(el, "Backspace");
    assert.equal(el.value, "kanda");
    assert.equal(el.selectionStart, 5);

    // ArrowDown / ArrowUp selection
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "sakhar");
    pressKey(el, "ArrowDown");
    pressKey(el, " ");
    assert.equal(el.value, "सखर ");
    assert.equal(el.selectionStart, 4);

    // ArrowUp wraps to last candidate ("sakhar")
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "sakhar");
    pressKey(el, "ArrowUp");
    pressKey(el, " ");
    assert.equal(el.value, "sakhar ");
    assert.equal(el.selectionStart, 7);

    // Digit key chooses candidate #2 directly
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "sakhar");
    pressKey(el, "2");
    assert.equal(el.value, "सखर ");
    assert.equal(el.selectionStart, 4);

    // Mouse mousedown on suggestion item selects it
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "sakhar");
    let mousePrevented = false;
    popupNodes[0].children[0].listeners.mousedown[0]({
      preventDefault() {
        mousePrevented = true;
      }
    });
    assert.equal(mousePrevented, true);
    assert.equal(el.value, "साखर ");
    assert.equal(el.selectionStart, 5);

    // Escape dismisses popup without replacing text
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "sakhar");
    pressKey(el, "Escape");
    assert.equal(el.value, "sakhar");
    assert.equal(popupNodes[0].style.display, "none");

    // Ctrl+M and Cmd+M toggle enabled state
    pressKey(el, "m", { ctrlKey: true });
    assert.equal(handler.isEnabled(), false);
    pressKey(el, "m", { metaKey: true });
    assert.equal(handler.isEnabled(), true);
    assert.deepEqual(toggles, [false, true]);

    // OS IME composition events are ignored
    el.value = "";
    el.setSelectionRange(0, 0);
    typeInto(el, "sakhar");
    const composing = pressKey(el, " ", { isComposing: true });
    assert.equal(composing.defaultPrevented, false);

    // Non-matching Backspace does not undo unrelated text
    el.value = "साखर इतर";
    el.setSelectionRange(el.value.length, el.value.length);
    const unrelatedBs = pressKey(el, "Backspace");
    assert.equal(unrelatedBs.defaultPrevented, false);

    handler.detach();
    assert.equal(popupNodes.length, 0);
  });
});

test("attachDevanagari clamps popup on narrow mobile viewports and handles missing targets safely", async () => {
  const { attachDevanagari } = await import("../src/dom.js");

  await withMockDOM(
    ({ doc, createField, popupNodes }) => {
      // Missing selector returns safe no-op handle
      doc.querySelector = () => null;
      const noop = attachDevanagari("#does-not-exist");
      assert.equal(noop.isEnabled(), false);
      assert.equal(noop.toggle(), false);
      noop.detach();

      // Mobile viewport (320px): popup left stays clamped >= 8px and <= 144px
      const el = createField("textarea", "");
      doc.activeElement = el;
      const handler = attachDevanagari(el, { defaultEnabled: true });
      typeInto(el, "sakhar");
      const leftPx = parseInt(popupNodes[0].style.left, 10);
      assert.ok(leftPx >= 8 && leftPx <= 144, `Expected clamped leftPx in [8, 144], got ${leftPx}`);
      handler.detach();

      // showSuggestions: false creates no popup node
      const silentEl = createField("textarea", "");
      const silent = attachDevanagari(silentEl, { showSuggestions: false });
      typeInto(silentEl, "sakhar");
      assert.equal(popupNodes.length, 0);
      silent.detach();
    },
    { width: 320, height: 640 }
  );
});
