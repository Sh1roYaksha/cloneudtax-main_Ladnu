"use client";

import { useState } from "react";
import Icon from "@/components/icon/icon";

/**
 * A collapsible block of the property record.
 * Everything starts open on larger screens. On a phone only the sections
 * marked `priority` start open, so the record is not one endless scroll.
 */
export function RecordSection({ title, priority = false, children }) {
  const [startOpen] = useState(
    () =>
      priority ||
      typeof window === "undefined" ||
      !window.matchMedia("(max-width: 720px)").matches
  );

  return (
    <details className="section" open={startOpen}>
      <summary>
        {title}
        <Icon name="chevron-down" size={18} />
      </summary>
      {children}
    </details>
  );
}

/**
 * Edit / Save / Cancel row shared by every record section.
 * Rendered inside the section's <form>, so "Save" is its submit button.
 *
 * The keys matter: without them React would turn the clicked "Edit" button
 * into the "Save" submit button mid-click, and the form would submit at once.
 */
export function SectionTools({ isEditing, onEdit, onCancel, children }) {
  return (
    <div className="section-tools no-print">
      {isEditing ? (
        <>
          <button key="save" type="submit" className="btn btn--sm">
            <Icon name="check" size={16} />
            Save
          </button>
          <button key="cancel" type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            Cancel
          </button>
          {children}
        </>
      ) : (
        <>
          <button key="edit" type="button" className="btn btn--quiet btn--sm" onClick={onEdit}>
            <Icon name="edit" size={16} />
            Edit
          </button>
          {children}
        </>
      )}
    </div>
  );
}
