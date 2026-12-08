"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useAuth } from "@/context/authContext";
import { keyArr } from "@/utils/helpers";
import { RecordSection, SectionTools } from "@/components/recordSection/recordSection";
import { hasValue } from "@/utils/format";

const categoryOptions = ["Residential", "Industrial", "Institutional", "Commercial", "Other"];

// Labelled values for one part of the record (property, address, building…).
function AlternatingColumnTable({
  title,
  headArray,
  valuesArray: initialValuesArray,
  nameArray,
}) {
  const [valuesArray, setValuesArray] = useState(initialValuesArray);
  const { register, handleSubmit, setValue } = useForm();
  const { colonyOptions } = useAuth();
  const [isInput, setIsInput] = useState(false);

  const handleClick = () => {
    setIsInput(true);
    nameArray.forEach((element, index) => {
      setValue(element, valuesArray?.[index]);
    });
  };

  const onSubmit = (data) => {
    const updatedArray = nameArray.map((name) => {
      const value = data[name];
      return typeof value === "object" && value?.value !== undefined
        ? value.value
        : value;
    });

    setValuesArray(updatedArray);
    toast.success("Changes saved on this device.");
    setIsInput(false);
  };

  const renderInput = (name, index, label) => {
    const choices =
      name === "property_category"
        ? categoryOptions
        : name === "colony" && colonyOptions?.length
        ? colonyOptions.map((option) => option.value).filter(Boolean)
        : null;

    if (choices) {
      const current = valuesArray?.[index];
      const options = hasValue(current) && !choices.includes(current) ? [current, ...choices] : choices;
      return (
        <select className="select input--sm" aria-label={label} {...register(name)} defaultValue={current}>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        className="input input--sm"
        type="text"
        aria-label={label}
        {...register(name)}
        defaultValue={valuesArray?.[index]}
        disabled={!keyArr.includes(name)}
      />
    );
  };

  return (
    <RecordSection title={title}>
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
                {isInput ? (
                  <dd>{renderInput(nameArray[index], index, head)}</dd>
                ) : hasValue(valuesArray?.[index]) && !Number.isNaN(valuesArray[index]) ? (
                  <dd>{valuesArray[index]}</dd>
                ) : (
                  <dd />
                )}
              </div>
            ))}
          </dl>
        </div>
      </form>
    </RecordSection>
  );
}

export default AlternatingColumnTable;
