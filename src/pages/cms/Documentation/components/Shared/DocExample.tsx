import { ReactNode } from "react";
import { Card } from "@chakra-ui/react";

import { DocCode } from "./DocCode";

type DocExampleProps = {
  title: string;
  description: ReactNode;
  /** Contoh kode yang ditampilkan di bawah demo */
  code: string;
  /** Bahasa Prism untuk `code`. Default: `"tsx"`. */
  language?: string;
  children: ReactNode;
};

/** Satu bagian contoh di halaman dokumentasi: judul, deskripsi, demo langsung, lalu kode */
export const DocExample = ({ title, description, code, language, children }: DocExampleProps) => (
  <Card.Root>
    <Card.Header>
      <Card.Title>{title}</Card.Title>
      <Card.Description>{description}</Card.Description>
    </Card.Header>
    <Card.Body>
      <div className="grid grid-cols-1 gap-6">
        {/* Tombol tetap selebar isinya, tidak ikut melar selebar kartu */}
        <div className="flex flex-col gap-4 [&>.chakra-button]:self-start">{children}</div>
        <DocCode code={code} language={language} />
      </div>
    </Card.Body>
  </Card.Root>
);
