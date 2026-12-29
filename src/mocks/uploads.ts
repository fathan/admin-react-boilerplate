import { http } from "msw";

import { API_URL, failure, success, withSession } from "./helpers";

/** Alamatnya hanya berlaku sampai halaman di-refresh, sama seperti data tiruan lainnya. */
export const uploadHandlers = [
  http.post(
    `${API_URL}/cms/uploads`,
    withSession(async ({ request }) => {
      const file = (await request.formData()).get("file");
      if (!(file instanceof File)) return failure(422, "The file field is required.");
      return success({ url: URL.createObjectURL(file) }, "File uploaded", 201);
    })
  ),
];
