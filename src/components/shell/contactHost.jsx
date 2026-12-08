"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/authContext";

// The contact form is only downloaded the first time someone opens it.
const ContactUsModal = dynamic(() => import("../contactUsModal/contactUsModal"), {
  ssr: false,
});

export default function ContactHost() {
  const { showContactUsModal } = useAuth();
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (showContactUsModal) setRequested(true);
  }, [showContactUsModal]);

  return requested ? <ContactUsModal /> : null;
}
