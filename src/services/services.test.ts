import type { InternalAxiosRequestConfig } from "axios";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "./api";
import { createCrudService } from "./crud.service";
import { formComplexService } from "./form-complex.service";
import { userService } from "./user.service";

const originalAdapter = api.defaults.adapter;
const reply = { success: true, message: "OK", data: { id: 1 } };
let request: InternalAxiosRequestConfig;

const sent = () => ({
  method: request.method,
  url: request.url,
  params: request.params,
  body: typeof request.data === "string" ? JSON.parse(request.data) : request.data,
});

beforeEach(() => {
  api.defaults.adapter = async (config) => {
    request = config;
    return { data: reply, status: 200, statusText: "OK", headers: {}, config };
  };
});

afterAll(() => {
  api.defaults.adapter = originalAdapter;
});

describe("createCrudService", () => {
  const posts = createCrudService<{ id: number }, { title: string }>("/cms/posts");

  it("collects every page when all rows are needed", async () => {
    const get = vi.spyOn(api, "get").mockImplementation((_, config) => {
      const { page } = config?.params as { page: number };
      return Promise.resolve({ data: { data: { data: [{ id: page }], meta: { last_page: 3 } } } });
    });

    expect(await posts.all()).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
    expect(get).toHaveBeenCalledTimes(3);
    get.mockRestore();
  });

  it("calls the matching endpoint and returns the response body", async () => {
    expect(await posts.list({ page: 2, per_page: 10 })).toEqual(reply);
    expect(sent()).toMatchObject({ method: "get", url: "/cms/posts", params: { page: 2, per_page: 10 } });

    await posts.detail("7");
    expect(sent()).toMatchObject({ method: "get", url: "/cms/posts/7" });

    await posts.create({ title: "Halo" });
    expect(sent()).toMatchObject({ method: "post", url: "/cms/posts", body: { title: "Halo" } });

    await posts.update("7", { title: "Baru" });
    expect(sent()).toMatchObject({ method: "put", url: "/cms/posts/7", body: { title: "Baru" } });

    await posts.remove("7");
    expect(sent()).toMatchObject({ method: "delete", url: "/cms/posts/7" });
  });

  it("keeps working when a method is passed on its own, as React Query does", async () => {
    const mutationFn = posts.create;

    await mutationFn({ title: "Halo" });

    expect(sent()).toMatchObject({ method: "post", url: "/cms/posts" });
  });
});

describe("form data requests", () => {
  it("sends users as multipart form data", async () => {
    await userService.createFormData({ name: "Budi", email: "budi@example.com", password: "x", role: "editor" });

    expect(request.url).toBe("/cms/users");
    expect(request.data).toBeInstanceOf(FormData);
    expect(request.data.get("name")).toBe("Budi");
  });

  it("sends every tab of the complex form with its files", async () => {
    const document = new File(["a"], "ktp.pdf", { type: "application/pdf" });

    await formComplexService.submit({
      personal: { fullName: "Budi", email: "", phone: "", birthDate: "", gender: "" },
      address: { address: "", province: "", city: "Bandung", postalCode: "" },
      preferences: { interests: ["a", "b"], newsletter: true, theme: "", notes: "", rating: 4 },
      attachments: { avatar: [], documents: [document] },
    });

    expect(request.url).toBe("/cms/form-complex");
    expect(request.data.get("city")).toBe("Bandung");
    expect(request.data.getAll("interests[]")).toEqual(["a", "b"]);
    expect(request.data.get("documents[]").name).toBe("ktp.pdf");
  });
});
