# Nexus · Angular micro-frontend shell

**[Shiva Gardas · Engineering portfolio](https://shivagardas.github.io/shell-app/portfolio/)** &nbsp; / &nbsp; [Run Nexus](https://shivagardas.github.io/shell-app/) &nbsp; / &nbsp; [Test and deployment history](https://github.com/Shivagardas/shell-app/actions/workflows/deploy-pages.yml)

I built Nexus to explore a platform question. How can teams add features to a shared application without changing the host for every new page? This personal project uses Angular 19, TypeScript and Webpack Module Federation. All examples use sample data.

## Take a two-minute tour

1. Open the [runtime gallery](https://shivagardas.github.io/shell-app/menu/component-lab/runtime-gallery). Compare a federated Angular table, a browser mount function and a custom element on the same page.
2. Press **Ctrl+K** or **⌘K**, type **admin** and press **Enter**. Preview a component in the registry, then publish it to a page. Reload to reset your changes.
3. Follow the table from its [configuration](src/app/config/widgets.config.ts) through the [remote loader](src/app/core/services/remote-module-loader.service.ts) to the [Angular rendering boundary](src/app/widgets/mfe/mfe-widget.component.ts).

The [loader tests](src/app/core/services/remote-module-loader.service.spec.ts) cover concurrent requests, retries and separate remote entry points. The [Playwright suite](e2e/) exercises the complete shell and the portfolio.

## Design decisions

| Decision | Trade-off |
| --- | --- |
| Resolve widgets from typed records at runtime | New records can reuse a renderer. A new integration contract still needs a renderer and tests. |
| Share a single initialization promise per remote entry | Concurrent widgets avoid duplicate setup. A rejected handshake is removed from the cache so the next request can retry. |
| Keep the registry in memory | Reviewers can experiment without an account. Changes disappear on reload. |

The published demo packages the host and remote together. Its mount example uses a framework-neutral JavaScript function, and the Power BI example is a placeholder. A production deployment needs a trusted registry, authorization, audit logging and a backend for embed credentials.

## Why this architecture

This project demonstrates a reusable application shell for organizations that
have multiple product teams, applications, and release schedules. A feature
team deploys an Angular micro-frontend independently and exposes a module or
component. The shell discovers it from API configuration and renders it without
adding a feature-specific import or route.

The shell supports these integration patterns.

- Angular components and NgModules exposed through Webpack Module Federation
- React, Vue, Lit, Angular, or JavaScript applications packaged as Web Components
- React or other framework bundles exposing `mount(container, props)` and cleanup
- Independently hosted applications isolated in sandboxed iframes
- Power BI reports using an API-issued embed configuration
- Trusted informational HTML returned by a content API
- Native shell widgets for experiences owned by the platform team

After the shell and configuration contract are established, onboarding another
compatible MFE is primarily a registration task rather than a shell release.

The design separates two responsibilities.

- A reusable UI SDK supplies tables, forms, filters, pagination, charts, billing
  summaries, content catalogs, and shared design tokens to feature teams.
- The shell composes independently deployed applications that use those blocks.
  It does not duplicate their feature code.

Each application record includes its runtime contract, owning team, semantic
version, discovery tags, inputs, destination page, and lifecycle status. The
demo control plane follows `draft -> validated -> published`, with published
applications able to be disabled without deleting their registration.

```mermaid
flowchart LR
  Team["Feature team"] -->|deploys| Remote["MFE remoteEntry.js"]
  Admin["Admin registry"] -->|persists| API["Menu + Layout + Widget APIs"]
  API --> Shell["Nexus shell"]
  Remote -->|runtime module| Shell
  Shell --> Page["Composed client page"]
```

## Live demo

[Open the application](https://shivagardas.github.io/shell-app/) or go directly
to the [MFE admin registry](https://shivagardas.github.io/shell-app/menu/admin).
The included remote also runs as a standalone
[component catalog](https://shivagardas.github.io/shell-app/mfe/).

The **Component lab** section demonstrates reusable modules across common
enterprise domains.

| Route | Industry pattern | Delivery |
| --- | --- | --- |
| `/menu/component-lab/ui-patterns` | Forms, tables, charts, billing, catalogs, and release status | Individual/module Webpack exports + Web Component + HTML |
| `/menu/component-lab/runtime-gallery` | Parent-shell composition of all runtime contracts | Webpack + mount + Web Component + iframe + Power BI + HTML |
| `/menu/component-lab/healthcare` | Patient worklist and care KPIs | Webpack Module Federation preview + native |
| `/menu/component-lab/banking` | Searchable transaction investigation table | Webpack Module Federation preview |
| `/menu/component-lab/hospitality` | Responsive image and content catalog | Native reusable component |
| `/menu/component-lab/media` | OTT feature and content rails | Native reusable component |
| `/menu/component-lab/embed-lab` | Claims portal and analytics report | iframe + Power BI |
| `/menu/admin` | Register, validate, preview, and publish an exposed component | Runtime MFE registry |

The shell automatically loads Webpack remotes when they are available and uses
the configured local demo view as an offline fallback.

## Five-minute walkthrough

1. Run `npm install` and `npm start`.
2. Open `http://localhost:4200/menu/admin`.
3. Choose a table, filter form, content catalog, insight chart, or billing summary.
4. Keep the included `enterpriseUi` remote values and edit the JSON inputs.
5. Select **Validate & preview** to load the real remote export.
6. Review the generated application manifest.
7. Choose a destination and select **Publish application**.
8. Disable, re-enable, edit, or delete the record from the registry.

This demo writes to the in-memory configuration store. Refreshing the browser
restores the repository defaults. In production, validation and publish actions
would call the organization's application-registry, layout, authorization, and
audit APIs.

## Application lifecycle

The admin workspace models the following lifecycle.

```text
Register contract -> Validate remote -> Preview -> Publish -> Disable/enable -> Edit/archive
```

Only records with `status: "published"` are composed into pages. A disabled
application remains registered and assigned to its menu but is omitted from the
resolved page until it is enabled again. This models a production kill switch
without pretending the in-memory demo is a durable backend.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:4200` for the shell or `http://localhost:4200/portfolio/index.html` for the portfolio. The start script serves both applications.

```text
shell-app       http://localhost:4200
enterprise-mfe  http://localhost:4201
```

All menu, layout, widget, iframe, and Power BI placeholder data is included in
the repository. The demo runs without a backend.

Before the first browser test, run `npx playwright install chromium`. The unit tests also require Chrome.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm start` | Run the shell and included MFE together |
| `npm run start:shell` | Run only the shell on port 4200 |
| `npm run start:mfe` | Run only the example remote on port 4201 |
| `npm run build` | Build both Angular applications |
| `npm run build:pages` | Build and package the GitHub Pages demo |
| `npm test -- --watch=false --browsers=ChromeHeadless` | Run shell tests once |
| `npm run e2e` | Run the Playwright browser suite |
| `npm run e2e:ui` | Open Playwright's interactive test runner |
| `npm run verify` | Run unit tests, E2E tests, and the Pages build |

## Add your own MFE

### 1. Expose the Angular module

Add the module to the remote application's Module Federation configuration:

```js
const {
  shareAll,
  withModuleFederationPlugin,
} = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'orders',
  filename: 'remoteEntry.js',
  exposes: {
    './OrdersModule': './src/app/orders/orders.module.ts',
  },
  shared: {
    ...shareAll({
      singleton: true,
      strictVersion: true,
      requiredVersion: 'auto',
    }),
  },
});
```

Export every component that the shell may select dynamically:

```ts
@NgModule({
  imports: [OrdersTableComponent, OrderSearchComponent],
  exports: [OrdersTableComponent, OrderSearchComponent],
})
export class OrdersModule {}

export { OrdersTableComponent } from './orders-table.component';
export { OrderSearchComponent } from './order-search.component';
```

Components can be standalone or exported by an NgModule. Public inputs form the
runtime contract, so prefer typed, domain-neutral inputs such as `columns`,
`rows`, `filters`, `currency`, or `collectionId`.

The included remote demonstrates both supported exposure styles:

```js
exposes: {
  './EnterpriseWidgetsModule': './src/app/enterprise-widgets.module.ts',
  './DynamicTable': './src/app/dynamic-table.component.ts',
  './InsightChart': './src/app/insight-chart.component.ts'
}
```

Use an aggregate module when related components share one release contract.
Use an individual exposure when the shell should download and version a
component independently.

### 2. Deploy the remote

Deploy the MFE and make `remoteEntry.js` and its lazy chunks reachable from the
shell origin. Static hosting such as Azure Static Web Apps, S3/CloudFront,
Cloudflare Pages, Netlify, or GitHub Pages can serve these files. Configure
CORS, HTTPS, and immutable versioned URLs such as
`https://cdn.example.com/orders/2.4.1/remoteEntry.js`.

### 3. Register a widget

Create the widget through `/menu/admin` or return the same shape from
`GET /Widgets`:

```json
{
  "id": "orders-table",
  "title": "Order management",
  "description": "Operational order search and review.",
  "type": "mfe",
  "remoteEntry": "https://orders.example.com/remoteEntry.js",
  "remoteName": "orders",
  "exposedModule": "./OrdersModule",
  "moduleName": "OrdersModule",
  "componentName": "OrdersTableComponent",
  "inputs": {
    "region": "north-america",
    "currency": "USD"
  },
  "height": 560
}
```

`componentName` selects one export from the exposed module, while `inputs`
makes that component reusable across pages, brands, and business domains.

### 4. Attach it to a page

The API joins three records:

```json
{
  "menu": {
    "id": "order-center",
    "parentId": "operations",
    "label": "Order center"
  },
  "layout": {
    "id": "orders-layout",
    "menuId": "order-center",
    "widgetIds": ["orders-table"],
    "presentation": { "columns": 1, "gap": 18 }
  }
}
```

No new Angular route is required. The generic menu route resolves the menu ID,
joins its layout and widget records, and delegates rendering to the registered
widget renderer.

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
  type: 'native' | 'mfe' | 'mount' | 'web-component' | 'iframe' | 'power-bi' | 'html';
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

## Admin configuration console

Open `/menu/admin` to manage the shell's live configuration:

1. Add, edit, preview, move, or delete MFE, Web Component, iframe, Power BI, HTML, and native applications.
2. Register a Webpack `remoteEntry`, exposed module, component, and JSON inputs.
3. Create top-level or child menus together with their page layout.
4. Edit navigation labels, parent relationships, ordering, and layout columns.
5. Delete pages with cascading cleanup for child layouts and orphaned widgets.

The demo updates the in-memory mock API records through
`CpbConfigService`. A production admin API would persist the same normalized
records, after which any compatible shell could consume them without importing
the feature or adding a route.

For a production implementation, add server-side validation for:

- Allowed remote origins and HTTPS URLs
- Unique widget IDs and valid destination layouts
- Known exposed modules and component exports
- JSON input schemas and payload size limits
- Role-based publish permissions and an audit history
- Version, health, rollback, and ownership metadata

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
- `mount`: compiled script URL, global mount contract, and JSON properties
- `web-component`: JavaScript module URL, custom element tag, and JSON properties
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
mount     -> MountWidgetComponent
web-component -> WebComponentWidgetComponent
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

The loader caches remote containers by URL and initializes each container once.
Angular, RxJS, and Zone.js are shared as strict singleton dependencies in the
included example, preventing duplicate framework runtimes.

## Included Webpack remote

`projects/enterprise-mfe` is a complete Angular remote application and component
catalog. Its Webpack configuration exposes an aggregate module and each major
component independently:

```js
exposes: {
  './EnterpriseWidgetsModule':
    './projects/enterprise-mfe/src/app/enterprise-widgets.module.ts',
  './DynamicTable': './projects/enterprise-mfe/src/app/dynamic-table/dynamic-table.component.ts',
  './FilterForm': './projects/enterprise-mfe/src/app/filter-form/filter-form.component.ts',
  './ContentCatalog': './projects/enterprise-mfe/src/app/content-catalog/content-catalog.component.ts',
  './InsightChart': './projects/enterprise-mfe/src/app/insight-chart/insight-chart.component.ts',
  './BillingSummary': './projects/enterprise-mfe/src/app/billing-summary/billing-summary.component.ts'
}
```

That module exports:

```text
FilterFormComponent
DynamicTableComponent
ContentCatalogComponent
InsightChartComponent
BillingSummaryComponent
```

The shell selects an export through `componentName` and supplies the configured
`inputs`. For example, `DynamicTableComponent` renders banking transactions or
a healthcare patient worklist from different `columns` and `rows`; the remote
component code does not change.

## Framework-neutral applications

Use the `web-component` renderer when a feature is produced by React, Vue, Lit,
Angular, or plain JavaScript but should integrate more closely than an iframe.
The shell loads the JavaScript module, waits for its custom element registration,
creates the element, and applies API-defined properties:

```json
{
  "id": "release-board",
  "type": "web-component",
  "scriptUrl": "https://cdn.example.com/release-board/1.3.0/index.js",
  "tagName": "enterprise-release-board",
  "properties": {
    "environment": "Production",
    "heading": "Release control"
  }
}
```

Web Components provide a small framework-neutral contract and optional Shadow
DOM style isolation. Use an iframe instead when the application requires a
separate security boundary, browsing context, or independent authentication.

## React mount contract

A React remote can remain independent from Angular by publishing a small global
lifecycle adapter:

```ts
window.enterpriseOperations = {
  mount(container, props) {
    const root = createRoot(container);
    root.render(<OperationsApp {...props} />);
    return () => root.unmount();
  }
};
```

Register the compiled script through Admin:

```json
{
  "id": "operations-center",
  "type": "mount",
  "scriptUrl": "https://cdn.example.com/operations/3.2.0/index.js",
  "globalName": "enterpriseOperations",
  "properties": {
    "region": "north-america"
  }
}
```

The shell loads the script once, provides an isolated mount container, passes
runtime properties, and calls the returned cleanup function during navigation.
The included dependency-free demo implements this exact contract; a production
React build can replace its internals without changing the shell.

The remote can also run independently at `http://localhost:4201`, where it acts
as a visual catalog for teams developing reusable components.

## Production checklist

- Host the shell and all remotes over HTTPS.
- Share compatible Angular framework packages as singletons.
- Use versioned remote URLs or a controlled cache-invalidation strategy.
- Validate configuration records before they reach the browser.
- Restrict remotes to an approved origin registry.
- Add loading, error, timeout, telemetry, and rollback policies.
- Fetch Power BI tokens from a backend; never commit access tokens.
- Keep iframe sandbox permissions owned by shell code.
- Test remote and shell version compatibility in CI.
- Define ownership and support metadata for every registered widget.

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
  widgets/             # native, MFE, Web Component, iframe, and Power BI renderers
projects/enterprise-mfe/
  src/app/              # exposed forms, tables, charts, billing, and content
  webpack.config.js     # individual and aggregate component exposures
```

## Verification

```bash
npm run verify
```

The GitHub Pages workflow runs unit tests and the complete Playwright suite
before building or deploying. Failed E2E runs upload a Playwright report as a
workflow artifact. The suite covers shell navigation, every Component Lab
renderer, visible MFE placement, iframe and Power BI states, and admin menu and
widget CRUD.

## Current demo limitations

- The admin registry is in memory and resets after a browser refresh.
- Authentication and MSAL are intentionally outside the current demo.
- The Power BI widgets use a safe no-token placeholder state.
- The GitHub Pages build packages the included MFE with the shell; a production
  system would normally deploy remotes through independent pipelines.
