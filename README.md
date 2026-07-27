# Nexus application shell

Configuration-driven Angular shell for hosting native widgets, Webpack Module
Federation applications, sandboxed iframes, and Power BI reports.

## Live demo

[Open the GitHub Pages demo](https://shivagardas.github.io/shell-app/)

The **Component lab** section demonstrates reusable modules across common
enterprise domains:

| Route | Industry pattern | Delivery |
| --- | --- | --- |
| `/menu/component-lab/ui-patterns` | Forms, dropdowns, tables, and image catalogs | Webpack MFE previews + sanitized HTML |
| `/menu/component-lab/healthcare` | Patient worklist and care KPIs | Webpack Module Federation preview + native |
| `/menu/component-lab/banking` | Searchable transaction investigation table | Webpack Module Federation preview |
| `/menu/component-lab/hospitality` | Responsive image and content catalog | Native reusable component |
| `/menu/component-lab/media` | OTT feature and content rails | Native reusable component |
| `/menu/component-lab/embed-lab` | Claims portal and analytics report | iframe + Power BI |
| `/menu/admin` | Register, validate, preview, and publish an exposed component | Runtime MFE registry |

The shell automatically loads Webpack remotes when they are available and uses
the configured local demo view as an offline fallback.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:4200`. This starts both the shell and the included
Webpack remote:

```text
shell-app       http://localhost:4200
enterprise-mfe  http://localhost:4201
```

All menu, layout, widget, iframe, and Power BI placeholder data is included in
the repository; no backend is required for the demo.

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

## Admin registry demo

Open `/menu/admin` to demonstrate the client-facing onboarding workflow:

1. Select an exposed component preset or enter another export.
2. Register its `remoteEntry`, exposed module, component, inputs, and target page.
3. Validate the JSON contract and load a live preview through the shared loader.
4. Publish the widget into an existing layout and open the resulting page.

The demo updates the in-memory mock API records through
`CpbConfigService.registerWidget`. A production admin API would persist the same
record, after which any compatible shell could consume it without importing the
feature or adding a route.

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
- `iframe`: a URL rendered with the shell's fixed security policy
- `power-bi`: `embedUrl`, `reportId`, and an API-issued `accessToken`
- `mfe`: `remoteEntry`, `remoteName`, `exposedModule`, and `componentName`
- `html`: sanitized, non-executable content from an approved content API

## Renderer registry

`WidgetHostComponent` is intentionally renderer-agnostic. It asks
`WidgetRendererRegistryService` for the component registered for the widget
`type`, creates that component dynamically, and passes the complete widget
record through its `config` input.

Built-in registrations:

```text
native    -> NativeWidgetComponent
mfe       -> MfeWidgetComponent
iframe    -> IframeWidgetComponent
power-bi  -> PowerBiWidgetComponent
html      -> HtmlWidgetComponent
```

New content types only require a config model, a renderer component with a
`config` input, and one registry entry. The host template does not change.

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

Remote records may also provide a `demoView`. It renders a representative local
preview while a demo remote is offline; production environments can omit it.

## Included Webpack remote

`projects/enterprise-mfe` is a complete Angular remote application and component
catalog. Its Webpack configuration exposes one module:

```js
exposes: {
  './EnterpriseWidgetsModule':
    './projects/enterprise-mfe/src/app/enterprise-widgets.module.ts'
}
```

That module exports:

```text
FilterFormComponent
DynamicTableComponent
ContentCatalogComponent
```

The shell selects an export through `componentName` and supplies the configured
`inputs`. For example, `DynamicTableComponent` renders banking transactions or
a healthcare patient worklist from different `columns` and `rows`; the remote
component code does not change.

The remote can also run independently at `http://localhost:4201`, where it acts
as a visual catalog for teams developing reusable components.

## Embed security

The iframe renderer keeps `sandbox` and `allow` static in its template because
Angular requires security-sensitive iframe attributes to be fixed before the
URL is assigned. Organizations can define stricter renderer variants for
trusted partner classes, but menu APIs should never be allowed to loosen the
shell's iframe policy at runtime.

## Project structure

```text
src/app/
  admin/               # runtime MFE registration and preview experience
  config/              # menu, widget, and layout mock API records
  content-providers/   # shell page orchestration
  layout/              # responsive shell chrome
  menu/                # nested navigation
  service/             # API adapter and central config store
  widgets/             # native, MFE, iframe, and Power BI renderers
projects/enterprise-mfe/
  src/app/              # exposed form, table, and content components
  webpack.config.js     # EnterpriseWidgetsModule exposure
```

## Verification

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```
