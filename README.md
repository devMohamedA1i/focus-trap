# ui-focus-trap

Accessible keyboard focus-trap and roving-tabindex controller for modals and toolbars, framework-agnostic over a minimal focusable interface. Built with TypeScript for design systems, layouts, charts, and UI interaction, it runs locally in the browser and its test suite is fully testable offline.

## Problem

Modals must keep Tab focus inside until dismissed, and toolbars need single-tab-stop arrow navigation. This controller implements both without touching the DOM directly.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { FocusTrap } from 'ui-focus-trap';

const trap = new FocusTrap(() => dialog.querySelectorAll('[data-focusable]'));
trap.activate();
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Focusable items are any `{id, disabled?, hidden?, focus()}` objects — real DOM elements adapt trivially. Tab wraps last→first and Shift+Tab first→last; Escape delegates to the host. RovingTabindex supports orientation-filtered arrows with optional wrapping.

## Usage

```ts
import { RovingTabindex } from 'ui-focus-trap';

const roving = new RovingTabindex(['a', 'b']);
roving.handleKey('ArrowDown');
```

## License

Apache-2.0. See [LICENSE](LICENSE).
