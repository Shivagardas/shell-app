# Nexus application shell

Configuration-driven Angular shell for hosting native widgets, Webpack Module
Federation applications, sandboxed iframes, and Power BI reports.

## Live demo

[Open the GitHub Pages demo](https://shivagardas.github.io/shell-app/)

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:4200`. All menu, layout, widget, MFE, iframe, and Power BI
placeholder data is included in the repository; no backend is required for the
demo.

## Configuration flow

The shell uses three normalized record sets:

```ts
interface MenuConfig {
  id: string;
  parentId?: string;
}

interface LayoutConfig {
  id: string;
  menuId: string;
  widgetIds: string[];
  presentation: { columns: 1 | 2 | 3; gap: number };
}

interface WidgetConfig {
  id: string;
  type: 'native' | 'mfe' | 'iframe' | 'power-bi';
}
```

`ConfigApiService` currently simulates four backend calls:

- `GET /MenuItems`
- `GET /Widgets`
- `GET /Layouts`
- `GET /UserSettings`

`CpbConfigService` loads them in parallel into `BehaviorSubject`s. It derives the
nested navigation tree, route registry, and active page by joining:

```text
MenuConfig.id <- LayoutConfig.menuId
LayoutConfig.widgetIds[] -> WidgetConfig.id
```

Changing any config subject automatically rebuilds the dependent navigation and
page streams.

## Dynamic routes

All configured destinations use two reusable Angular route definitions:

```text
/menu/:menuId
/menu/:parentHeader/:menuId
```

The flat menu hierarchy generates the concrete URL. `WidgetResolver` loads the
configuration once, resolves `menuId` to its layout and widgets, and only then
activates the lazy content-provider page. Unknown IDs redirect to
`/menu/overview`.

Examples:

```text
/menu/overview
/menu/analytics/executive-report
/menu/operations/order-center
```

Widget types:

- `native`: a component owned by the shell
- `iframe`: a URL plus optional `sandbox` and `allow` policies
- `power-bi`: `embedUrl`, `reportId`, and an API-issued `accessToken`
- `mfe`: `remoteEntry`, `remoteName`, `exposedModule`, and `componentName`

## Module Federation contract

The MFE remote must expose a component class from the configured module:

```json
{
  "remoteEntry": "https://orders.example.com/remoteEntry.js",
  "remoteName": "orders",
  "exposedModule": "./OrdersModule",
  "moduleName": "OrdersModule",
  "componentName": "OrdersComponent",
  "inputs": {
    "region": "north-america"
  }
}
```

The shell initializes Webpack's default share scope, loads the remote container,
creates the exported Angular component, and applies configured inputs.

## Project structure

```text
src/app/
  config/              # menu, widget, and layout mock API records
  content-providers/   # shell page orchestration
  layout/              # responsive shell chrome
  menu/                # nested navigation
  service/             # API adapter and central config store
  widgets/             # native, MFE, iframe, and Power BI renderers
```

## Verification

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```
