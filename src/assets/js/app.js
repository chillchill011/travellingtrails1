// Entry point. Reading and navigation start at once; motion.js (and with it WebGL) is fetched afterwards, and only if wanted.
import { add, calm, late, mount, root, unmount } from "./core.js";
import { features, shell } from "./ui.js";
import { streetMap } from "./street-map.js";
import { navigate, router } from "./router.js";

add(...features, streetMap); shell((u) => navigate(u)); mount(); router();
let moving = false;
const motion = () => { root.classList.toggle("still", calm.matches); if (calm.matches || moving) return; moving = true; import("./motion.js").then((m) => late(...m.features)).catch(() => root.classList.add("still")); };
motion();
calm.addEventListener("change", () => (moving ? location.reload() : (unmount(), mount(), motion())));
