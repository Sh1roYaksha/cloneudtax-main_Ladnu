"use client";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { findNextFloor } from "@/utils/helpers";
import { toast } from "react-toastify";
import Icon from "@/components/icon/icon";
import { RecordSection, SectionTools } from "@/components/recordSection/recordSection";

function FloorTable({
  title,
  headArray,
  nameArray,
  floorDetails,
  setFloorDetails,
}) {
  const { register, handleSubmit, reset, setValue } = useForm();

  const [tempArray, setTempArray] = useState([...floorDetails]);
  const [isInput, setIsInput] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (floorDetails && floorDetails.length > 0) {
      setTempArray([...floorDetails]);
    }
  }, [floorDetails]);

  const handleClick = () => {
    setIsInput(true);
    tempArray.forEach((rowValues, rowIndex) => {
      nameArray.forEach((value) => {
        setValue(`${value}${rowIndex}`, rowValues[value]);
      });
    });
  };

  const handleAddFloor = () => {
    const newFloor = {
      floor_number: findNextFloor(tempArray.map((f) => f.floor_number)),
      from_year: "",
      upto_year: "",
      floor_property_category: "",
      floor_property_type: "",
      floor_property_sub_type: "",
      floor_property_usage: "",
      carpet_area_in_sq_yd: "",
      construction_type: "",
    };
    const updated = [...tempArray, newFloor];
    setTempArray(updated);
    setIsAdding(true);
    setIsInput(true);
    nameArray.forEach((key) => setValue(`${key}${updated.length - 1}`, ""));
  };

  const handleRemoveFloor = () => {
    if (tempArray.length <= 1) {
      toast.error("A property needs at least one floor.");
      return;
    }
    const updated = [...tempArray.slice(0, -1)];
    setTempArray(updated);
    setFloorDetails(updated);
    toast.success("Floor removed.");
    setIsInput(false);
    setIsAdding(false);
    reset();
  };

  const handleCancel = () => {
    setIsInput(false);
    setIsAdding(false);
    setTempArray([...floorDetails]);
    reset();
  };

  const submit = (body) => {
    let updatedFloors = [...tempArray];
    for (let i = 0; i < updatedFloors.length; i++) {
      let updated = {};
      nameArray.forEach((key) => {
        updated[key] = body[`${key}${i}`] || updatedFloors[i][key] || "";
      });
      updatedFloors[i] = {
        ...updatedFloors[i],
        ...updated,
        floor_number: updatedFloors[i].floor_number,
      };
    }
    setFloorDetails(updatedFloors);
    toast.success(isAdding ? "Floor added." : "Floor details saved on this device.");
    setIsAdding(false);
    setIsInput(false);
    reset();
  };

  return (
    <RecordSection title={title}>
      <form onSubmit={handleSubmit(submit)}>
        <SectionTools isEditing={isInput} onEdit={handleClick} onCancel={handleCancel}>
          {isInput && (
            <>
              {!isAdding && (
                <button type="button" className="btn btn--quiet btn--sm" onClick={handleAddFloor}>
                  <Icon name="plus" size={16} />
                  Add floor
                </button>
              )}
              <button type="button" className="btn btn--quiet btn--sm" onClick={handleRemoveFloor}>
                <Icon name="minus" size={16} />
                Remove last
              </button>
            </>
          )}
        </SectionTools>
        {tempArray.length === 0 ? (
          <p className="section-body muted">No floor details are recorded for this property.</p>
        ) : (
          <div className="section-body section-body--flush table-scroll">
            <table className="data-table data-table--wrap stack-table">
              <thead>
                <tr>
                  {headArray.map((head) => (
                    <th key={head}>{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tempArray.map((item, i) => (
                  <tr key={i}>
                    {nameArray.map((name, j) => (
                      <td key={j} data-label={headArray[j]}>
                        {isInput ? (
                          <input
                            className="input input--sm"
                            type="text"
                            aria-label={headArray[j]}
                            disabled={String(item[name] ?? "").endsWith("Floor")}
                            {...register(`${name}${i}`)}
                            defaultValue={item[name]}
                          />
                        ) : (
                          item[name]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </form>
    </RecordSection>
  );
}

export default FloorTable;
