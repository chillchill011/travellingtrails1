// Entry point.
import { add, calm, mount, root, unmount } from "./core.js";
import { features, shell } from "./ui.js";
import { navigate, router } from "./router.js";

add(...features); shell((u) => navigate(u)); mount(); router();
calm.addEventListener("change", () => { root.classList.toggle("still", calm.matches); unmount(); mount(); });
