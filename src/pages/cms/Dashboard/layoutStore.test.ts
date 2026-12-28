import { beforeEach, describe, expect, it } from "vitest";

import { METRIC_KEYS } from "./data";
import { SECTION_KEYS, useDashboardLayout } from "./layoutStore";

const STORAGE_KEY = "dashboard-layout";

const reloadWith = (state: object) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version: 0 }));
  return useDashboardLayout.persist.rehydrate();
};

describe("dashboard layout", () => {
  beforeEach(() => useDashboardLayout.getState().reset());

  it("restores the order and the hidden widgets after a reload", async () => {
    const { setOrder, setHidden } = useDashboardLayout.getState();
    setOrder({ metrics: ["comments", "visitors", "page_views", "new_users"] });
    setHidden("quick_actions", true);
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!).state;

    useDashboardLayout.getState().reset();
    await reloadWith(saved);

    expect(useDashboardLayout.getState()).toMatchObject({
      metrics: ["comments", "visitors", "page_views", "new_users"],
      hidden: ["quick_actions"],
    });
  });

  it("drops removed widgets and adds new ones", async () => {
    await reloadWith({ metrics: ["comments", "gone", "visitors"], sections: null, hidden: ["gone", "comments"] });

    expect(useDashboardLayout.getState()).toMatchObject({
      metrics: ["comments", "visitors", "page_views", "new_users"],
      sections: [...SECTION_KEYS],
      hidden: ["comments"],
    });
  });

  it("resets everything", () => {
    useDashboardLayout.getState().setHidden("visitors", true);
    useDashboardLayout.getState().reset();

    expect(useDashboardLayout.getState()).toMatchObject({ metrics: [...METRIC_KEYS], hidden: [] });
  });
});
