"use client";

import dynamic from "next/dynamic";

// Toast messages are rare, so their code and styles load after the page is
// interactive instead of with it. Toasts raised before then are queued.
const ToastHost = dynamic(() => import("./toastHost"), { ssr: false });

export default function Toasts() {
  return <ToastHost />;
}
