/** Pesan setelah form demo dikirim. Wadahnya selalu ada supaya dibacakan screen reader. */
export const SavedMessage = ({ name }: { name?: string }) => (
  <p role="status" className="text-sm text-green-700 empty:hidden dark:text-green-400">
    {name && `Data ${name} tersimpan (simulasi).`}
  </p>
);
