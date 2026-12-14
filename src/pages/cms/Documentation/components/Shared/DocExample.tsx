import { ReactNode } from "react";
import { Card } from "@chakra-ui/react";

type DocExampleProps = {
  title: string;
  description: ReactNode;
  /** Contoh kode yang ditampilkan di sisi kanan */
  code: string;
  children: ReactNode;
};

/** Satu bagian contoh di halaman dokumentasi: judul, deskripsi, demo langsung, lalu kode */
export const DocExample = ({ title, description, code, children }: DocExampleProps) => (
  <Card.Root>
    <Card.Header>
      <Card.Title>{title}</Card.Title>
      <Card.Description>{description}</Card.Description>
    </Card.Header>
    <Card.Body>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4">{children}</div>
        <pre className="overflow-x-auto rounded-lg bg-gray-100 p-4 text-xs leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    </Card.Body>
  </Card.Root>
);
