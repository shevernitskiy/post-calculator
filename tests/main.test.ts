import { afterEach, describe, expect, test } from "bun:test";

import { type PostCalcRequest, postCalculator } from "../src/main.ts";

const originalFetch = globalThis.fetch;

function mockFetch(handler: (...args: unknown[]) => Promise<Response>) {
  globalThis.fetch = ((...args: unknown[]) => handler(...args)) as typeof fetch;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("postCalculator", () => {
  test("builds query string and returns parsed json by default", async () => {
    let calledUrl = "";
    let calledArgs = 0;

    mockFetch(async (...args: unknown[]) => {
      calledUrl = String(args[0]);
      calledArgs = args.length;
      return new Response(JSON.stringify({ id: 27030, pay: 100 }), {
        headers: { "content-type": "application/json" },
      });
    });

    const result = await postCalculator({
      object: 27030,
      from: 115211,
      to: 620000,
      weight: 1000,
    });

    expect(calledUrl).toBe(
      "https://tariff.pochta.ru/v2/calculate/tariff/delivery?object=27030&from=115211&to=620000&weight=1000",
    );
    expect(calledArgs).toBe(1);
    expect(result).toEqual({ id: 27030, pay: 100 } as never);
  });

  test("returns json for explicit json and jsontext formats", async () => {
    mockFetch(async () => new Response(JSON.stringify({ id: 1 }), { headers: { "content-type": "application/json" } }));

    const jsonResult = await postCalculator({ object: 27030, from: 1, to: 2, weight: 3, format: "json" });
    const jsonTextResult = await postCalculator({ object: 27030, from: 1, to: 2, weight: 3, format: "jsontext" });

    expect(jsonResult).toEqual({ id: 1 } as never);
    expect(jsonTextResult).toEqual({ id: 1 } as never);
  });

  test("passes format as a bare query token", async () => {
    let calledUrl = "";

    mockFetch(async (input) => {
      calledUrl = String(input);
      return new Response("<html>ok</html>", { headers: { "content-type": "text/html" } });
    });

    await postCalculator({ object: 27030, from: 1, to: 2, weight: 3, format: "html" });

    expect(calledUrl).toBe(
      "https://tariff.pochta.ru/v2/calculate/tariff/delivery?object=27030&from=1&to=2&weight=3&html",
    );
  });

  test("returns text for non-json formats", async () => {
    mockFetch(async () => new Response("<html>ok</html>", { headers: { "content-type": "text/html" } }));

    const html = await postCalculator({ object: 27030, from: 1, to: 2, weight: 3, format: "html" });
    const htmlFull = await postCalculator({ object: 27030, from: 1, to: 2, weight: 3, format: "htmlfull" });
    const text = await postCalculator({ object: 27030, from: 1, to: 2, weight: 3, format: "text" });

    expect(html).toBe("<html>ok</html>");
    expect(htmlFull).toBe("<html>ok</html>");
    expect(text).toBe("<html>ok</html>");
  });

  test("serializes array and string parameters", async () => {
    let calledUrl = "";

    mockFetch(async (input) => {
      calledUrl = String(input);
      return new Response(JSON.stringify({ id: 1 }), { headers: { "content-type": "application/json" } });
    });

    const params: PostCalcRequest = {
      from: 115211,
      to: 620000,
      weight: 1000,
      size: "100x50x25",
      service: [1, 2],
    };

    await postCalculator(params);

    expect(calledUrl).toContain("size=100x50x25");
    expect(calledUrl).toContain("service=1,2");
  });
});
