/**
 * Android system Back for the Capacitor shell.
 * Injected by MainActivity only. The production website does not load this file,
 * so browser Back stays on normal history.
 */
(function (root) {
  if (root.__aiDocentAndroidBackScript) {
    return;
  }
  root.__aiDocentAndroidBackScript = true;

  var TOP_TABS = {
    "/explore": true,
    "/exhibitions": true,
    "/collections": true,
    "/scan": true,
  };

  function pathname(value) {
    var path = String(value || "/");
    var query = path.indexOf("?");
    if (query >= 0) {
      path = path.slice(0, query);
    }
    var hash = path.indexOf("#");
    if (hash >= 0) {
      path = path.slice(0, hash);
    }
    if (path.length > 1 && path.charAt(path.length - 1) === "/") {
      path = path.slice(0, -1);
    }
    return path || "/";
  }

  function isHome(path) {
    return path === "/" || path === "/home";
  }

  function isTopTab(path) {
    return isHome(path) || Object.prototype.hasOwnProperty.call(TOP_TABS, path);
  }

  function dispatchEscape(doc) {
    var view = doc.defaultView;
    var event;
    try {
      event = new KeyboardEvent("keydown", {
        key: "Escape",
        code: "Escape",
        bubbles: true,
        cancelable: true,
      });
    } catch (error) {
      return;
    }
    doc.dispatchEvent(event);
    if (view) {
      view.dispatchEvent(event);
    }
  }

  function closeOverlay(doc) {
    if (!doc) {
      return false;
    }
    var dialog = doc.querySelector('[role="dialog"][aria-modal="true"]');
    if (dialog) {
      var scope = dialog.parentElement || doc;
      var dismiss = scope.querySelector('button[aria-label="닫기"]');
      if (dismiss && typeof dismiss.click === "function") {
        dismiss.click();
        return true;
      }
      dispatchEscape(doc);
      return true;
    }
    if (doc.querySelector('[role="menu"]')) {
      dispatchEscape(doc);
      return true;
    }
    return false;
  }

  function goHome(win) {
    var doc = win.document;
    var link =
      (doc && doc.querySelector('nav[aria-label="주요 메뉴"] a[href="/home"]')) ||
      (doc && doc.querySelector('a[href="/home"]'));
    if (link && typeof link.click === "function") {
      link.click();
      return;
    }
    win.location.assign("/home");
  }

  function createAndroidBackController(deps) {
    var history = deps.history;
    var location = deps.location;
    var stack = [pathname(location.pathname + (location.search || ""))];
    var armed = false;

    function currentPath() {
      return pathname(location.pathname + (location.search || ""));
    }

    function remember() {
      stack[stack.length - 1] = currentPath();
    }

    var nativePush = history.pushState.bind(history);
    var nativeReplace = history.replaceState.bind(history);

    history.pushState = function () {
      var result = nativePush.apply(history, arguments);
      stack.push(currentPath());
      return result;
    };

    history.replaceState = function () {
      var result = nativeReplace.apply(history, arguments);
      remember();
      return result;
    };

    deps.addPopstate(function () {
      if (stack.length > 1) {
        stack.pop();
      }
      remember();
      armed = false;
    });

    function releaseSoon() {
      deps.schedule(function () {
        armed = false;
      }, 400);
    }

    function handle() {
      if (armed) {
        return "ignore";
      }
      if (deps.closeOverlay()) {
        return "modal";
      }

      var path = currentPath();
      var previous = stack.length > 1 ? stack[stack.length - 2] : null;

      if (!isTopTab(path)) {
        if (stack.length > 1) {
          armed = true;
          history.back();
          releaseSoon();
          return "back";
        }
        deps.goHome();
        return "home";
      }

      if (isHome(path)) {
        return "exit";
      }

      if (previous && !isTopTab(previous)) {
        armed = true;
        history.back();
        releaseSoon();
        return "back";
      }

      if (previous && isHome(previous)) {
        armed = true;
        history.back();
        releaseSoon();
        return "back";
      }

      deps.goHome();
      return "home";
    }

    return {
      handle: handle,
      stack: stack,
    };
  }

  root.AiDocentAndroidBack = {
    create: createAndroidBackController,
    install: function (win) {
      if (!win || win.__aiDocentAndroidBackInstalled) {
        return;
      }
      win.__aiDocentAndroidBackInstalled = true;
      var controller = createAndroidBackController({
        history: win.history,
        location: win.location,
        addPopstate: function (listener) {
          win.addEventListener("popstate", listener);
        },
        schedule: function (callback, delay) {
          win.setTimeout(callback, delay);
        },
        closeOverlay: function () {
          return closeOverlay(win.document);
        },
        goHome: function () {
          goHome(win);
        },
      });
      root.AiDocentAndroidBack.handle = function () {
        return controller.handle();
      };
    },
  };

  if (typeof window !== "undefined" && window.history && window.location) {
    root.AiDocentAndroidBack.install(window);
  }
})(typeof window !== "undefined" ? window : globalThis);
