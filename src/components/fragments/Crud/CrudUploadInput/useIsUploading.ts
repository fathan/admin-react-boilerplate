import { useIsMutating } from "@tanstack/react-query";

export const UPLOAD_KEY = ["upload"];

/** `true` selama ada file yang sedang diunggah. Untuk menahan tombol simpan. */
export const useIsUploading = () => useIsMutating({ mutationKey: UPLOAD_KEY }) > 0;
