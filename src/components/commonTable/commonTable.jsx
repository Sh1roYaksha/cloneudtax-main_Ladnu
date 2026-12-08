"use client";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { RecordSection, SectionTools } from "@/components/recordSection/recordSection";
import { formatRupees } from "@/utils/format";

// A single row of labelled values (tax due summary, tax calculation).
function UserTable({ title, headArray, valuesArray, nameArray }) {
  const { register, handleSubmit, setValue, watch } = useForm();

  const [isInput, setIsInput] = useState(false);
  const [localValues, setLocalValues] = useState(valuesArray);
  const isDueSummary = title === "Tax due Summary";

  // Sync initial values into form on edit click
  const handleClick = () => {
    setIsInput(true);
    nameArray.forEach((key, i) => {
      setValue(key, localValues[i]);
    });
  };

  // Watch for input changes to recompute total
  const watchedFields = watch(nameArray);

  useEffect(() => {
    if (!isInput) return;

    const parsed = watchedFields.map((val) => parseFloat(val) || 0);

    // Add first 3, subtract next 2
    const total = parsed[0] + parsed[1] + parsed[2] - parsed[3] - parsed[4];

    const roundedTotal = total.toFixed(2);

    const updatedValues = [...watchedFields];
    if (isDueSummary) {
      setValue(nameArray[nameArray.length - 1], roundedTotal);
      updatedValues[updatedValues.length - 1] = roundedTotal;
    }

    setLocalValues(updatedValues);
  }, [watchedFields, isInput, nameArray, setValue, isDueSummary]);

  const onSubmit = (data) => {
    const updated = nameArray.map((name) => data[name]);
    setLocalValues(updated);
    setIsInput(false);
  };

  return (
    <RecordSection title={title} priority>
      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionTools
          isEditing={isInput}
          onEdit={handleClick}
          onCancel={() => setIsInput(false)}
        />
        <div className="section-body">
          <dl className="kv-grid">
            {headArray.map((head, index) => (
              <div className="kv" key={head}>
                <dt>{head}</dt>
                <dd className="num">
                  {isInput ? (
                    <input
                      type="text"
                      className="input input--sm"
                      aria-label={head}
                      {...register(nameArray[index])}
                      disabled={index === nameArray.length - 1} // last value = total, not editable
                    />
                  ) : isDueSummary ? (
                    formatRupees(localValues[index])
                  ) : (
                    localValues[index]
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </form>
    </RecordSection>
  );
}

export default UserTable;
