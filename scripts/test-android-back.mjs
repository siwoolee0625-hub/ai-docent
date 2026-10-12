import fs from "node:fs";
import vm from "node:vm";

const code = fs.readFileSync(
  new URL("../android/app/src/main/assets/android-back.js", import.meta.url),
  "utf8",
);
const context = {};
vm.createContext(context);
vm.runInContext(code, context);
const { create } = context.AiDocentAndroidBack;

function harness(start) {
  const location = {
    pathname: start.split("?")[0],
    search: start.includes("?") ? `?${start.split("?")[1]}` : "",
  };
  const entries = [location.pathname];
  const listeners = [];
  const calls = { backs: 0, homes: 0 };
  let close = false;
  const history = {
    pushState(_state, _title, url) {
      const next = String(url);
      location.pathname = next.split("?")[0];
      location.search = next.includes("?") ? `?${next.split("?")[1]}` : "";
      entries.push(location.pathname);
    },
    replaceState(_state, _title, url) {
      const next = String(url);
      location.pathname = next.split("?")[0];
      location.search = next.includes("?") ? `?${next.split("?")[1]}` : "";
      entries[entries.length - 1] = location.pathname;
    },
    back() {
      calls.backs += 1;
      if (entries.length > 1) {
        entries.pop();
      }
      location.pathname = entries[entries.length - 1];
      location.search = "";
      for (const listener of listeners) {
        listener();
      }
    },
  };
  const controller = create({
    history,
    location,
    addPopstate(listener) {
      listeners.push(listener);
    },
    schedule(callback) {
      callback();
    },
    closeOverlay() {
      return close;
    },
    goHome() {
      calls.homes += 1;
      history.pushState({}, "", "/home");
    },
  });
  return {
    history,
    location,
    calls,
    handle: () => controller.handle(),
    setOverlay(open) {
      close = open;
    },
  };
}

const failures = [];

function check(name, ok) {
  if (!ok) {
    failures.push(name);
  }
}

{
  const page = harness("/home");
  page.history.pushState({}, "", "/explore");
  page.history.pushState({}, "", "/artwork/1");
  check("artwork back returns to explore", page.handle() === "back" && page.location.pathname === "/explore");
}

{
  const page = harness("/explore");
  page.history.pushState({}, "", "/artist/1");
  check("artist back uses previous history", page.handle() === "back" && page.location.pathname === "/explore");
}

{
  const page = harness("/home");
  page.history.pushState({}, "", "/exhibitions");
  page.history.pushState({}, "", "/exhibitions/show");
  check(
    "exhibition detail back returns to exhibitions",
    page.handle() === "back" && page.location.pathname === "/exhibitions",
  );
}

{
  const page = harness("/home");
  page.history.pushState({}, "", "/collections");
  page.history.pushState({}, "", "/artwork/9");
  check(
    "collection artwork back returns to collections",
    page.handle() === "back" && page.location.pathname === "/collections",
  );
}

{
  const page = harness("/home");
  page.history.pushState({}, "", "/scan?new=1");
  page.history.pushState({}, "", "/artwork/4");
  check("scan result back returns to scan", page.handle() === "back" && page.location.pathname === "/scan");
}

{
  const page = harness("/explore");
  check("explore without history goes home", page.handle() === "home" && page.calls.homes === 1 && page.location.pathname === "/home");
  check("home after that exits", page.handle() === "exit" && page.calls.backs === 0);
}

{
  const page = harness("/home");
  check("home without history exits", page.handle() === "exit" && page.calls.backs === 0);
}

{
  const page = harness("/home");
  page.history.pushState({}, "", "/explore");
  check("explore back returns home", page.handle() === "back" && page.location.pathname === "/home");
  check("second back exits", page.handle() === "exit");
}

{
  const page = harness("/home");
  page.history.pushState({}, "", "/explore");
  page.history.pushState({}, "", "/home");
  check(
    "home tab does not return to explore",
    page.handle() === "exit" && page.location.pathname === "/home" && page.calls.backs === 0,
  );
}

{
  const page = harness("/home");
  page.history.pushState({}, "", "/explore");
  page.history.pushState({}, "", "/exhibitions");
  check(
    "tab switch goes home instead of the previous tab",
    page.handle() === "home" && page.calls.backs === 0 && page.location.pathname === "/home",
  );
  check("back from that home exits", page.handle() === "exit");
}

{
  const page = harness("/explore");
  page.setOverlay(true);
  check("open overlay closes before navigation", page.handle() === "modal" && page.location.pathname === "/explore");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("android back policy checks passed");
