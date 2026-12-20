# 🇷🇺 RussianPost calculator API client

[![npm](https://img.shields.io/npm/v/@shevernitskiy/post-calculator?logo=npm&style=flat&labelColor=000)](https://www.npmjs.com/package/@shevernitskiy/post-calculator)
[![JSR](https://jsr.io/badges/@shevernitskiy/post-calculator)](https://jsr.io/@shevernitskiy/post-calculator)
![bun](https://img.shields.io/badge/bun-1.5-black?style=flat&logo=bun&logoColor=white)
![dependencies](https://img.shields.io/badge/dependencies-0-green?style=flat&labelColor=000)
![types](https://img.shields.io/badge/types-TypeScript-blue?style=flat&labelColor=000)
[![license](https://img.shields.io/github/license/shevernitskiy/post-calculator?style=flat&labelColor=000)](https://github.com/shevernitskiy/post-calculator/blob/main/LICENSE)

A thin, fully-typed client for the **RussianPost Calculator API**.

Zero runtime dependencies and no Node-specific APIs - works in Bun, Node 22+, Deno and browsers. The JSR package
ships TypeScript source, so Bun, Deno and bundlers consume it as-is; the npm package ships compiled ESM with type
declarations.

- Fully typed request (`PostCalcRequest`) and response (`PostCalcResponse`) based on the official calculator
  reference;
- Typed nested structures: items, tariffs, delivery terms, post offices, countries and requisites;
- Automatic return type narrowing: `format: "html"` returns `string`, JSON formats return `PostCalcResponse`;
- One `fetch` call, no extra runtime dependencies or lazy imports.

---

## 📦 Installation

### Bun

```sh
bun add @shevernitskiy/post-calculator
```

### npm

```sh
npm install @shevernitskiy/post-calculator
```

### JSR (Bun / Deno / any JSR-compatible runtime)

```sh
bunx jsr add @shevernitskiy/post-calculator
deno add jsr:@shevernitskiy/post-calculator
```

```ts
import { postCalculator } from "@shevernitskiy/post-calculator";
```

> [!NOTE]
> The JSR package is published as TypeScript source, without a build step: Bun, Deno and TypeScript bundlers import
> it directly. The npm package is compiled to ESM with `.d.ts` declarations and works in plain Node 22+ and browsers.

---

## 🚀 Usage

Call the `postCalculator` function with the required parameters (typed as well).

```ts
import { postCalculator } from "@shevernitskiy/post-calculator";

const result = await postCalculator({
  object: 27030,
  from: 115211,
  to: 620000,
  weight: 1000,
});

// result will be typeof PostCalcResponse (typed json)
```

HTML and text formats return `string`:

```ts
import { postCalculator } from "@shevernitskiy/post-calculator";

const html = await postCalculator({
  format: "html",
  object: 27030,
  from: 115211,
  to: 620000,
  weight: 1000,
});

// html will be typeof string
```

---

## 🧩 API

```ts
postCalculator<T extends PostCalcRequest>(params: T): Promise<ReturnType<T>>
```

| `format`                         | Response           |
| -------------------------------- | ------------------ |
| not set, `"json"`, `"jsontext"`  | `PostCalcResponse` |
| `"html"`, `"htmlfull"`, `"text"` | `string`           |

The request is sent to `https://tariff.pochta.ru/v2/calculate/tariff/delivery`. The `format` parameter is passed as
a bare query token (`&html`), which is the format expected by the RussianPost API.

All public types are exported from the package root:

```ts
import type {
  AlternativeName,
  CalculationStep,
  CountryInfo,
  CountryRequisites,
  DeliveryTerm,
  DirectoryValue,
  ErrorMessage,
  Item,
  Pack,
  PostCalcRequest,
  PostCalcResponse,
  PostOffice,
  ReturnType,
  Size,
  TariffValue,
} from "@shevernitskiy/post-calculator";
```

---

## 🛠️ Development

```sh
bun install
bun test
bun run typecheck
bun run format
bun run build:npm
```

Tests mock `fetch`, so no connection to the RussianPost API is made.

Release is triggered manually through the `Release` GitHub Actions workflow: it bumps the version, publishes to
JSR, builds the npm package with `bun build --library`, publishes it to npm and creates a GitHub release.

---

## 📄 License

MIT - see the [LICENSE](./LICENSE) file.
