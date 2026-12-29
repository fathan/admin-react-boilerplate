interface CrudLinkProps {
  url: string | null;
  /** Default: alamatnya sendiri. */
  children?: string;
}

/** Tautan dari data. Hanya alamat web yang bisa diklik, supaya `javascript:...` dari isian orang lain tidak dijalankan. */
const CrudLink = ({ url, children }: CrudLinkProps) => {
  if (!url) return <>-</>;
  if (!/^(https?:\/\/|blob:|\/(?!\/))/i.test(url)) return <>{url}</>;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="break-all text-primary-600 underline dark:text-primary-400"
    >
      {children ?? url}
    </a>
  );
};

export default CrudLink;
