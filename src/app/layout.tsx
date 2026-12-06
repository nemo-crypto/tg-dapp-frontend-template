import type { PropsWithChildren } from "react";
import type { Metadata } from "next";
import { Root } from "@/components/Root/Root";
import "normalize.css/normalize.css";
import "./_assets/globals.css";
import ToastClientContainer from "@/components/Feedback/Toast/ToastClientContainer";

export const metadata: Metadata = {
  title: "Telegram Mini App template",
  description: "Telegram Mini App template",
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <body className=" bg-[#E9E9E9]">
        <Root>
          <ToastClientContainer />
          {children}
        </Root>
      </body>
    </html>
  );
}
