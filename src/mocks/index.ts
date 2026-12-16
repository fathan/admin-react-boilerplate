import { getResponse } from "msw";

import { api } from "@/services/api";
import { handlers } from "./handlers";

/**
 * Jawab semua request `api` dari `handlers`, langsung di dalam halaman.
 *
 * Sengaja tidak memakai service worker MSW: service worker butuh HTTPS atau localhost,
 * sehingga tidak jalan saat dev server dibuka dari HP lewat IP lokal. Akibatnya,
 * request tiruan tidak muncul di tab Network.
 */
export const startMockApi = () => {
  api.defaults.adapter = "fetch";
  api.defaults.env = {
    ...api.defaults.env,
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init);
      return (await getResponse(handlers, request)) ?? fetch(request);
    },
  };

  console.info("[mock] API tiruan aktif. Daftar akun: src/mocks/accounts.ts");
};
