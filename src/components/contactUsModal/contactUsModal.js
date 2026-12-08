"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Icon from "@/components/icon/icon";
import { useAuth } from "@/context/authContext";
import { apiPost } from "@/utils/axioInstance/http";

const queryTypes = [
  "General Inquiry",
  "Property record correction",
  "Tax payment",
  "Objection",
  "No Dues Certificate",
];

// A native <dialog>: focus trapping, Escape to close and the backdrop come
// from the browser, so no modal library is needed.
function ContactUsModal() {
  const { showContactUsModal, setShowContactUsModal } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const dialogRef = useRef(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      propertyUid: "",
      contactNo: "",
      email: "",
      queryType: queryTypes[0],
      remarks: "",
    },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (showContactUsModal && !dialog.open) dialog.showModal();
    if (!showContactUsModal && dialog.open) dialog.close();
  }, [showContactUsModal]);

  const close = () => {
    reset();
    setShowContactUsModal(false);
  };

  const submit = async (body) => {
    const formData = new FormData();
    formData.append("first_name", body?.firstName || "");
    formData.append("last_name", body?.lastName || "");
    formData.append("property_uuid", body?.propertyUid);
    formData.append("contact_no", body?.contactNo);
    formData.append("query_type", body?.queryType || "General Inquiry");
    formData.append("email", body?.email || "");
    formData.append("remarks", body?.remarks || "");
    formData.append("attachment", body?.attachment?.[0] || null);
    try {
      setIsLoading(true);

      const response = await apiPost("/contact/", formData, "multipart/form-data");
      if (response?.data) {
        toast.success("Enquiry sent to the municipal office.");
        reset();
        setShowContactUsModal(false);
      }
    } catch (error) {
      // The form stays filled in so nothing typed is lost.
      toast.error(
        error?.response?.data?.detail ||
          "The enquiry could not be sent. Check your connection and try again."
      );
      console.log("error>>", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="contact-dialog-title"
      onClose={close}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="dialog-head">
        <div>
          <h2 id="contact-dialog-title">Send an enquiry</h2>
          <p>The municipal office replies on the number or email you give here.</p>
        </div>
        <button type="button" className="icon-btn" onClick={close} aria-label="Close">
          <Icon name="close" />
        </button>
      </div>

      <form className="dialog-body" onSubmit={handleSubmit(submit)} noValidate>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="firstName">First name</label>
            <input className="input" id="firstName" autoComplete="given-name" {...register("firstName")} />
          </div>
          <div className="field">
            <label htmlFor="lastName">Last name</label>
            <input className="input" id="lastName" autoComplete="family-name" {...register("lastName")} />
          </div>
          <div className="field">
            <label htmlFor="propertyUid">Property UID</label>
            <input
              className="input"
              id="propertyUid"
              aria-invalid={Boolean(errors.propertyUid)}
              {...register("propertyUid", { required: "Enter the Property UID the enquiry is about." })}
            />
            {errors.propertyUid && <p className="field-error">{errors.propertyUid.message}</p>}
          </div>
          <div className="field">
            <label htmlFor="contactNo">Mobile number</label>
            <input
              className="input"
              id="contactNo"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.contactNo)}
              {...register("contactNo", { required: "Enter a number the office can reach you on." })}
            />
            {errors.contactNo && <p className="field-error">{errors.contactNo.message}</p>}
          </div>
          <div className="field">
            <label htmlFor="queryType">What is it about?</label>
            <select className="select" id="queryType" {...register("queryType")}>
              {queryTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="contactEmail">Email (optional)</label>
            <input className="input" id="contactEmail" type="email" autoComplete="email" {...register("email")} />
          </div>
          <div className="field field--wide">
            <label htmlFor="remarks">Details</label>
            <textarea className="input" id="remarks" rows={3} {...register("remarks")} />
          </div>
          <div className="field field--wide">
            <label htmlFor="attachment">Attachment (optional)</label>
            <input className="input" id="attachment" type="file" {...register("attachment")} />
          </div>
        </div>

        <div className="dialog-actions">
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="btn" disabled={isLoading}>
            {isLoading ? "Sending…" : "Send enquiry"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default ContactUsModal;
