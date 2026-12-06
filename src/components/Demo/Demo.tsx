import Link from "next/link";
import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

export function DemoPage({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <main className="demo-page">
      <Link className="demo-back" href="/">← Demo catalog</Link>
      <h1>{title}</h1>
      {children}
    </main>
  );
}

export function Panel({ title, children }: PropsWithChildren<{ title: string }>) {
  return <section className="demo-panel"><h2>{title}</h2>{children}</section>;
}

export function DemoButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="demo-button" {...props} />;
}
