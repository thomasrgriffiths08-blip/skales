/* The switch and the picker on the front page, on a Mac, an iPhone or an iPad: the real Glisse controls (the Apple UI skill),
   with Preact doing React's job so the file stays small. assets/path.js loads it once a trade is picked; every other machine,
   and this one until it arrives, uses the plain ones in assets/path.css. To build assets/controls.js, in an empty folder:
     npm i glisse@1.0.2 preact esbuild
     cp <repo>/tools/controls/controls.jsx .
     npx esbuild controls.jsx --bundle --minify --format=iife --jsx=automatic --legal-comments=none --alias:react=preact/compat \
       --alias:react-dom=preact/compat --alias:react-dom/client=preact/compat/client --alias:react/jsx-runtime=preact/jsx-runtime \
       --define:process.env.NODE_ENV='"production"' --banner:js='/* Glisse 1.0.2 (c) Kelvin Zhang, and Preact (c) Jason Miller. Both MIT: assets/controls-licence.txt *\/' --outfile=controls.js */
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Switch, SegmentedControl } from "glisse";

const ROOTS = new WeakMap(), KIND = { Switch, SegmentedControl };
/* draw(el, 'Switch', props): draws the control in el, or changes it if it is already there */
const draw = (el, kind, props) => { let r = ROOTS.get(el); if (!r) { el.textContent = ""; ROOTS.set(el, r = createRoot(el)); } const C = KIND[kind]; flushSync(() => r.render(<C {...props} />)); };
window.SkControls = { draw };
