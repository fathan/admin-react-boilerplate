import { useEffect, useRef, useState } from "react";
import type { InternalAxiosRequestConfig } from "axios";

import { api } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { describeFormData, type FormDataEntry } from "./demoData";
import { FormDataTable } from "./FormDataTable";
import { JsonPreview } from "./JsonPreview";

export type RequestLogEntry = {
  id: number;
  time: string;
  method: string;
  /** Path setelah `VITE_API_URL`, lengkap dengan query string. */
  url: string;
  headers: Record<string, string>;
  body:
    | { type: "none" }
    | { type: "json"; value: unknown }
    | { type: "form-data"; entries: FormDataEntry[] };
};

type UseRequestLogOptions = {
  /** Hanya catat request yang cocok, misalnya `(config) => config.url?.startsWith("/cms/users")`. */
  match?: (config: InternalAxiosRequestConfig) => boolean;
  /** Jumlah request yang disimpan. Default: 5. */
  limit?: number;
};

const API_URL = import.meta.env.VITE_API_URL ?? "";

/** Token tidak ditampilkan utuh. */
const maskToken = (header: string) => {
  const token = header.replace(/^Bearer\s+/i, "");
  return token.length > 8 ? `Bearer ${token.slice(0, 4)}…${token.slice(-4)}` : "Bearer ••••";
};

const toBody = (data: unknown): RequestLogEntry["body"] => {
  if (data === undefined || data === null) return { type: "none" };
  if (data instanceof FormData) return { type: "form-data", entries: describeFormData(data) };

  if (typeof data === "string") {
    try {
      return { type: "json", value: JSON.parse(data) as unknown };
    } catch {
      return { type: "json", value: data };
    }
  }

  return { type: "json", value: data };
};

const toEntry = (config: InternalAxiosRequestConfig, id: number): RequestLogEntry => {
  const fullUrl = api.getUri(config);
  const body = toBody(config.data);
  const headers: Record<string, string> = { Accept: "application/json, text/plain, */*" };

  if (body.type === "json") headers["Content-Type"] = String(config.headers.get("Content-Type") ?? "application/json");
  if (body.type === "form-data") headers["Content-Type"] = "multipart/form-data; boundary=… (diisi otomatis oleh browser)";

  // Interceptor ini berjalan sebelum interceptor token di `services/api.ts`, jadi token dibaca dari store yang sama.
  const explicitAuth = config.headers.get("Authorization");
  const token = useAuthStore.getState().token;
  const authorization = explicitAuth ? String(explicitAuth) : token ? `Bearer ${token}` : "";
  if (authorization) headers["Authorization"] = maskToken(authorization);

  return {
    id,
    time: new Date().toLocaleTimeString("id-ID"),
    method: (config.method ?? "get").toUpperCase(),
    url: API_URL && fullUrl.startsWith(API_URL) ? fullUrl.slice(API_URL.length) : fullUrl,
    headers,
    body,
  };
};

/**
 * Catat request yang dikirim lewat instance `api`, supaya demo bisa menampilkan
 * method, URL, header, dan body yang benar-benar dikirim. Hanya untuk dokumentasi.
 */
export const useRequestLog = ({ match, limit = 5 }: UseRequestLogOptions = {}) => {
  const [entries, setEntries] = useState<RequestLogEntry[]>([]);
  const nextId = useRef(0);
  const matchRef = useRef(match);
  matchRef.current = match;

  useEffect(() => {
    const interceptorId = api.interceptors.request.use((config) => {
      if (!matchRef.current || matchRef.current(config)) {
        const entry = toEntry(config, ++nextId.current);
        setEntries((previous) => [entry, ...previous].slice(0, limit));
      }
      return config;
    });

    return () => api.interceptors.request.eject(interceptorId);
  }, [limit]);

  return { entries, clear: () => setEntries([]) };
};

const METHOD_CLASS: Record<string, string> = {
  GET: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  POST: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
  PUT: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300",
  PATCH: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300",
  DELETE: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
};

const RequestLine = ({ entry }: { entry: RequestLogEntry }) => (
  <div className="flex min-w-0 items-center gap-2 text-sm">
    <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${METHOD_CLASS[entry.method] ?? "bg-gray-100 dark:bg-white/10"}`}>
      {entry.method}
    </span>
    <code className="min-w-0 truncate" title={entry.url}>
      {entry.url}
    </code>
    <span className="ml-auto shrink-0 text-xs text-gray-500 dark:text-gray-400">{entry.time}</span>
  </div>
);

type RequestLogPanelProps = {
  entries: RequestLogEntry[];
  emptyText?: string;
};

/** Panel "request terakhir": method, URL, header, dan body. Request sebelumnya diringkas di bawahnya. */
export const RequestLogPanel = ({
  entries,
  emptyText = "Belum ada request. Jalankan demo di atas.",
}: RequestLogPanelProps) => {
  const [latest, ...older] = entries;

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-dashed p-3 dark:border-white/15">
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        Request yang dikirim (base URL: <code className="normal-case">{API_URL || "-"}</code>)
      </span>

      {!latest ? (
        <span className="text-sm text-gray-500 dark:text-gray-400">{emptyText}</span>
      ) : (
        <>
          <RequestLine entry={latest} />

          <div className="flex flex-col gap-0.5 text-xs">
            {Object.entries(latest.headers).map(([name, value]) => (
              <div key={name} className="flex gap-2">
                <code className="shrink-0 whitespace-nowrap text-gray-500 dark:text-gray-400">{name}:</code>
                <code className="break-all">{value}</code>
              </div>
            ))}
          </div>

          {latest.body.type === "json" && <JsonPreview label="Body (JSON)" value={latest.body.value} />}
          {latest.body.type === "form-data" && (
            <FormDataTable caption="Body (multipart/form-data)" entries={latest.body.entries} />
          )}
          {latest.body.type === "none" && <span className="text-xs text-gray-500 dark:text-gray-400">Tanpa body.</span>}

          {older.length > 0 && (
            <div className="flex flex-col gap-1 border-t pt-2 dark:border-white/10">
              <span className="text-xs text-gray-500 dark:text-gray-400">Sebelumnya</span>
              {older.map((entry) => (
                <RequestLine key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
