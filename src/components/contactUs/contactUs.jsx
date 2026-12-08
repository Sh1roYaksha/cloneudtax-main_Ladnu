"use client";

import Icon from "@/components/icon/icon";
import { useAuth } from "@/context/authContext";
import municipality from "@/config/municipality";

export default function ContactUs() {
  const { setShowContactUsModal } = useAuth();
  const { office, address, phone, email } = municipality.contact;

  return (
    <section id="contact" className="contact-card" aria-labelledby="contact-title">
      <h2 id="contact-title">Ask the municipal office</h2>
      <p>
        The office can help with property records, tax payments and
        corrections to what the register shows.
      </p>
      <ul className="contact-lines">
        <li>
          <Icon name="pin" size={18} />
          <span>
            <strong>{office}</strong>
            <br />
            {address}
          </span>
        </li>
        {phone && (
          <li>
            <Icon name="phone" size={18} />
            <a href={`tel:${phone.replace(/\s+/g, "")}`}>{phone}</a>
          </li>
        )}
        {email && (
          <li>
            <Icon name="mail" size={18} />
            <a href={`mailto:${email}`}>{email}</a>
          </li>
        )}
      </ul>
      <button type="button" className="btn" onClick={() => setShowContactUsModal(true)}>
        Send an enquiry
      </button>
    </section>
  );
}
