import { Stack } from "@chakra-ui/react";
import { Link } from "react-router-dom";

import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

/* ================= DATA ================= */

const CHECKLIST = [
  "Tipe entity dan payload di src/types/<resource>.types.ts",
  "Service di src/services/<resource>.service.ts (createCrudService + endpoint tambahan)",
  "Query key di src/hooks/api/<resource>/keys.ts",
  "Hook GET di queries.ts dan hook POST/PUT/DELETE di mutations.ts",
  "Ekspor semuanya dari src/hooks/api/<resource>/index.ts",
  "(Opsional) Handler API tiruan di src/mocks/handlers.ts, sebelum handler catch-all",
  "Halaman memakai hook, bukan service atau axios langsung",
  "Tiga keadaan ditangani: loading, error, dan data kosong",
];

/** Langkah kecil dengan penjelasan singkat. */
const Notes = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/* ================= HALAMAN ================= */

const DocIntegrationApiNewResource = () => (
  <Stack gap={6}>
    <DocExample
      title="Cara cepat: buat otomatis"
      description="Satu perintah membuat semua yang dijelaskan di halaman ini, ditambah halaman, route, menu, dan test."
      language="bash"
      code="npm run make:module products"
    >
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Cara lengkapnya ada di{" "}
        <Link
          to="/documentations/module-generator"
          className="font-medium text-digital-blue-600 underline dark:text-digital-blue-300"
        >
          Module Generator
        </Link>
        . Ikuti langkah manual di bawah jika butuh endpoint khusus, mis. upload file.
      </p>
    </DocExample>

    <DocExample
      title="Langkah 1: Tipe data"
      description={
        <>
          Contoh di halaman ini membuat integrasi untuk resource <strong>posts</strong> (artikel) dengan endpoint{" "}
          <code>/cms/posts</code>. Mulai dari tipe: bentuk data dari server, payload create, dan payload update. Ikuti
          nama field dari backend (snake_case).
        </>
      }
      code={`// src/types/post.types.ts

// ─── Entity: bentuk data dari server ──────────────────────────────────────────
export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  status: "draft" | "published";
  cover_url: string | null;
  published_at: string | null;
  created_at: string;
}

// ─── Payload: yang dikirim ke server ──────────────────────────────────────────
export interface CreatePostPayload {
  title: string;
  content: string;
  status: Post["status"];
  /** Opsional. Jika ada, request dikirim sebagai FormData. */
  cover?: File;
}

export type UpdatePostPayload = Partial<CreatePostPayload>;`}
    >
      <Notes
        items={[
          "Entity (Post) = response. Payload = request. Keduanya sering berbeda: id, slug, dan created_at dibuat server.",
          "UpdatePostPayload memakai Partial supaya update sebagian bisa dikirim.",
        ]}
      />
    </DocExample>

    <DocExample
      title="Langkah 2: Service"
      description={
        <>
          <code>createCrudService</code> sudah menyediakan <code>list</code>, <code>detail</code>, <code>create</code>,{" "}
          <code>update</code>, dan <code>remove</code>. Tambahkan atau timpa method di sampingnya bila perlu, mis.
          karena ada file atau endpoint khusus.
        </>
      }
      code={`// src/services/post.service.ts
import type { ApiResponse } from "@/types/api.types";
import type { CreatePostPayload, Post, UpdatePostPayload } from "@/types/post.types";
import { api, postFormData } from "./api";
import { createCrudService } from "./crud.service";

const PATH = "/cms/posts";

export const postService = {
  // GET /cms/posts, GET /cms/posts/:id, POST /cms/posts, PUT /cms/posts/:id, DELETE /cms/posts/:id
  ...createCrudService<Post, CreatePostPayload, UpdatePostPayload>(PATH),

  // Timpa create & update karena ada file cover → FormData
  create: async (payload: CreatePostPayload) => {
    const { data } = await postFormData<ApiResponse<Post>>(PATH, { ...payload });
    return data;
  },

  update: async (id: string, payload: UpdatePostPayload) => {
    const { data } = await postFormData<ApiResponse<Post>>(\`\${PATH}/\${id}\`, {
      ...payload,
      _method: "PUT",
    });
    return data;
  },

  // Endpoint tambahan: POST /cms/posts/:id/publish
  publish: async (id: string) => {
    const { data } = await api.post<ApiResponse<Post>>(\`\${PATH}/\${id}/publish\`);
    return data;
  },
};`}
    >
      <Notes
        items={[
          "Path ditulis relatif terhadap VITE_API_URL, tanpa domain.",
          "Selalu kembalikan data (body response), bukan objek response axios.",
          "Tanpa file? Hapus override create/update; versi JSON dari createCrudService sudah cukup.",
        ]}
      />
    </DocExample>

    <DocExample
      title="Langkah 3: Query keys"
      description="Satu objek kunci per resource. Semua hook dan invalidate memakai kunci dari sini, jadi tidak ada string yang ditulis ulang."
      code={`// src/hooks/api/posts/keys.ts
import type { ServerSideParams } from "@/types/datatable.types";

export const postKeys = {
  all: ["posts"] as const,
  lists: () => [...postKeys.all, "list"] as const,
  list: (params: ServerSideParams) => [...postKeys.lists(), params] as const,
  details: () => [...postKeys.all, "detail"] as const,
  detail: (id: string) => [...postKeys.details(), id] as const,
};`}
    >
      <Notes items={["Awali dengan nama resource yang unik, supaya tidak bentrok dengan resource lain."]} />
    </DocExample>

    <DocExample
      title="Langkah 4: Hook query (GET)"
      description="Hook list dan detail. Opsi cache ditulis sekali di sini, bukan di setiap halaman."
      code={`// src/hooks/api/posts/queries.ts
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { postService } from "@/services/post.service";
import { toListParams } from "@/types/api.types";
import type { ServerSideParams } from "@/types/datatable.types";
import { postKeys } from "./keys";

export function usePosts(params: ServerSideParams) {
  return useQuery({
    queryKey: postKeys.list(params),
    queryFn: () => postService.list(toListParams(params)),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });
}

export function usePostDetail(id: string) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => postService.detail(id),
    enabled: !!id,
  });
}`}
    >
      <Notes items={["Untuk data dropdown yang jarang berubah, naikkan staleTime, mis. 5 * 60_000."]} />
    </DocExample>

    <DocExample
      title="Langkah 5: Hook mutation (POST, PUT, DELETE)"
      description="Toast dan refresh cache dipusatkan di satu helper, sama seperti hooks/api/users."
      code={`// src/hooks/api/posts/mutations.ts
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";

import { toaster } from "@/components/ui/toaster";
import { postService } from "@/services/post.service";
import type { CreatePostPayload, UpdatePostPayload } from "@/types/post.types";
import { getErrorMessage } from "@/utils/error.utils";
import { postKeys } from "./keys";

const usePostMutationOptions = (successMessage: string, queryKey: QueryKey = postKeys.all) => {
  const queryClient = useQueryClient();

  return {
    onSuccess: () => {
      toaster.create({ title: successMessage, type: "success" });
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (error: unknown) => {
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },
  };
};

export function useCreatePost() {
  return useMutation({
    mutationFn: (payload: CreatePostPayload) => postService.create(payload),
    ...usePostMutationOptions("Post created"),
  });
}

export function useUpdatePost() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePostPayload }) =>
      postService.update(id, payload),
    ...usePostMutationOptions("Post updated"),
  });
}

export function useDeletePost() {
  return useMutation({
    mutationFn: (id: string) => postService.remove(id),
    ...usePostMutationOptions("Post deleted", postKeys.lists()),
  });
}

export function usePublishPost() {
  return useMutation({
    mutationFn: (id: string) => postService.publish(id),
    ...usePostMutationOptions("Post published"),
  });
}

// src/hooks/api/posts/index.ts
export * from "./keys";
export * from "./queries";
export * from "./mutations";`}
    >
      <Notes
        items={[
          "mutationFn hanya menerima satu argumen. Lebih dari satu nilai? Bungkus dalam objek: { id, payload }.",
          "Delete hanya me-refresh list, karena detail data yang sudah dihapus akan 404.",
        ]}
      />
    </DocExample>

    <DocExample
      title="Langkah 6 (opsional): API tiruan"
      description={
        <>
          Supaya frontend bisa dikerjakan sebelum backend siap, tambahkan handler di <code>src/mocks/handlers.ts</code>.
          Letakkan sebelum handler catch-all <code>{"http.all(`${API_URL}/*`)"}</code>, karena handler dicocokkan dari
          atas.
        </>
      }
      code={`// src/mocks/handlers.ts (di dalam array handlers, sebelum http.all)
let mockPosts: Post[] = [
  { id: 1, title: "Halo dunia", slug: "halo-dunia", content: "...", status: "published",
    cover_url: null, published_at: "2026-01-10", created_at: "2026-01-10" },
];

http.get(\`\${API_URL}/cms/posts\`, withSession(({ request }) => {
  const params = new URL(request.url).searchParams;
  const page = Number(params.get("page") ?? 1);
  const perPage = Number(params.get("per_page") ?? 10);
  const start = (page - 1) * perPage;
  const data = mockPosts.slice(start, start + perPage);

  return success<PaginatedData<Post>>({
    data,
    meta: { current_page: page, from: start + 1, last_page: Math.ceil(mockPosts.length / perPage) || 1,
            per_page: perPage, to: start + data.length, total: mockPosts.length },
    links: { first: "", last: "", prev: null, next: null },
  });
})),

http.get(\`\${API_URL}/cms/posts/:id\`, withSession(({ params }) => {
  const post = mockPosts.find((item) => item.id === Number(params["id"]));
  return post ? success(post) : failure(404, "Post not found.");
})),

http.post(\`\${API_URL}/cms/posts\`, withSession(async ({ request }) => {
  const body = Object.fromEntries(await request.formData()); // dikirim sebagai FormData
  const post: Post = { id: Date.now(), title: String(body["title"]), slug: "", content: String(body["content"]),
    status: body["status"] as Post["status"], cover_url: null, published_at: null,
    created_at: new Date().toISOString() };
  mockPosts = [post, ...mockPosts];
  return success(post, "Post created", 201);
})),`}
    >
      <Notes
        items={[
          "Aktif jika VITE_API_MOCK=true di .env.development. Data hilang saat halaman di-refresh.",
          "Tanpa handler, endpoint baru dibalas 501 oleh catch-all, sehingga mudah ketahuan mana yang belum dibuat.",
        ]}
      />
    </DocExample>

    <DocExample
      title="Langkah 7: Pakai di halaman"
      description="Halaman hanya mengimpor hook. List memakai AppDataTable server-side, form memakai mutate dengan callback halaman."
      code={`// pages/cms/Posts/List/index.tsx
import { usePosts, useDeletePost, usePublishPost } from "@/hooks/api/posts";

const [params, setParams] = useState<ServerSideParams>({ page: 1, pageSize: 10, search: "", sorting: [] });
const { data, error, isFetching, refetch } = usePosts(params);
const { mutate: publish } = usePublishPost();

<AppDataTable<Post>
  serverSide searchable sortable pagination
  rowKey="id"
  columns={columns}
  data={data?.data.data ?? []}
  totalRows={data?.data.meta.total ?? 0}
  loading={isFetching}
  error={error}
  onRetry={() => void refetch()}
  onParamsChange={setParams}
  rowActions={[
    { label: "Publish", isHidden: (post) => post.status === "published", onClick: (post) => publish(String(post.id)) },
    { label: "Edit", onClick: (post) => navigate(\`/posts/update/\${post.id}\`) },
  ]}
/>

// pages/cms/Posts/Create/index.tsx
const { mutate, isPending } = useCreatePost();
const onSubmit = (values: PostFormValues) =>
  mutate(values, {
    onSuccess: () => navigate("/posts/list"),
    onError: (error) => setServerErrors(error, setError),
  });

// pages/cms/Posts/Update/index.tsx
const { id = "" } = useParams();
const { data, isLoading, error, refetch } = usePostDetail(id);
const { mutate, isPending } = useUpdatePost();

if (isLoading) return <BaseLoaderSpiner centered />;
if (!data) return <UIErrorState error={error} onRetry={() => void refetch()} />;

<PostForm
  post={data.data}
  isSubmitting={isPending}
  onSubmit={(payload) => mutate({ id, payload }, { onSuccess: () => navigate("/posts/list") })}
/>`}
    >
      <Notes
        items={[
          "Contoh lengkap setiap pola ada di halaman List, Detail, Create, Update, dan Delete.",
          "Komponen form sebaiknya dipakai bersama oleh Create dan Update, seperti UserForm di pages/cms/Users.",
        ]}
      />
    </DocExample>

    <DocExample
      title="Checklist"
      description="Periksa sebelum menganggap integrasi resource baru selesai."
      code={`src/
├── types/post.types.ts
├── services/post.service.ts
├── hooks/api/posts/
│   ├── keys.ts
│   ├── queries.ts
│   ├── mutations.ts
│   └── index.ts
├── mocks/handlers.ts          # opsional
└── pages/cms/Posts/
    ├── List/index.tsx
    ├── Create/index.tsx
    └── Update/index.tsx`}
      language="bash"
    >
      <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
        {CHECKLIST.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden className="text-green-600 dark:text-green-400">
              ✓
            </span>
            {item}
          </li>
        ))}
      </ul>
    </DocExample>
  </Stack>
);

export default DocIntegrationApiNewResource;
