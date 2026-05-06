import { afterEach, describe, expect, test, vi } from "vitest";

import { fetchXSourceItems } from "@/lib/sources/x-source-items";

describe("fetchXSourceItems", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("returns normalized source items from the X recent search API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            data: [
              {
                id: "191234567890",
                text: "GPT-5 已向更多开发者开放",
                created_at: "2026-05-05T08:30:00.000Z",
                author_id: "42"
              }
            ],
            includes: {
              users: [
                {
                  id: "42",
                  name: "Sam Altman",
                  username: "sama"
                }
              ]
            }
          }),
          { status: 200 }
        )
      )
    );

    const items = await fetchXSourceItems({
      bearerToken: "token",
      queries: [
        {
          query: "from:sama GPT-5 -is:retweet",
          eventKeyPrefix: "gpt5-x",
          entities: ["OpenAI", "GPT-5"],
          topics: ["模型", "开发者生态"]
        }
      ]
    });

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      source_platform: "x",
      source_name: "Sam Altman",
      title: "GPT-5 已向更多开发者开放",
      entities: ["OpenAI", "GPT-5"],
      topics: ["模型", "开发者生态"]
    });
  });

  test("returns an empty list when no bearer token is configured", async () => {
    const items = await fetchXSourceItems({
      bearerToken: "",
      queries: []
    });

    expect(items).toEqual([]);
  });
});
