"use client";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Icon from "@/components/icon/icon";
import { RecordSection, SectionTools } from "@/components/recordSection/recordSection";

function OwnerTable({ title, headArray, valuesArray, nameArray }) {
  const { register, handleSubmit, setValue } = useForm();

  const [isInput, setIsInput] = useState(false);
  const [rows, setRows] = useState([]);

  const convertToRows = (data) => {
    if (!data || data.length === 0 || !data[0]) return [];
    const rowCount = data[0].length;
    return Array.from({ length: rowCount }, (_, rowIndex) =>
      data.map((col) => col?.[rowIndex]?.trim?.() || "")
    );
  };

  const fillForm = (rowData) => {
    rowData.forEach((row, i) => {
      row.forEach((value, j) => {
        setValue(`${nameArray[j]}_${i}`, value);
      });
    });
  };

  useEffect(() => {
    const rowData = convertToRows(valuesArray);
    setRows(rowData);
    fillForm(rowData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valuesArray, nameArray, setValue]);

  const handleAdd = () => {
    const newRow = nameArray.map(() => "");
    const updatedRows = [...rows, newRow];
    setRows(updatedRows);
    newRow.forEach((val, j) => {
      setValue(`${nameArray[j]}_${updatedRows.length - 1}`, val);
    });
  };

  const handleRemove = () => {
    if (rows.length <= 1) {
      toast.error("A property needs at least one owner.");
      return;
    }
    setRows(rows.slice(0, -1));
  };

  const handleCancel = () => {
    setIsInput(false);
    const rowData = convertToRows(valuesArray);
    setRows(rowData);
    fillForm(rowData);
  };

  const submit = (body) => {
    const updatedData = Array.from({ length: rows.length }, (_, rowIndex) =>
      nameArray.map((field) => body[`${field}_${rowIndex}`] || "")
    );
    setIsInput(false);
    setRows(updatedData);
  };

  return (
    <RecordSection title={title}>
      <form onSubmit={handleSubmit(submit)}>
        <SectionTools isEditing={isInput} onEdit={() => setIsInput(true)} onCancel={handleCancel}>
          {isInput && (
            <>
              <button type="button" className="btn btn--quiet btn--sm" onClick={handleAdd}>
                <Icon name="plus" size={16} />
                Add owner
              </button>
              <button type="button" className="btn btn--quiet btn--sm" onClick={handleRemove}>
                <Icon name="minus" size={16} />
                Remove last
              </button>
            </>
          )}
        </SectionTools>
        <div className="section-body section-body--flush table-scroll">
          <table className="data-table stack-table">
            <thead>
              <tr>
                {headArray.map((head) => (
                  <th key={head}>{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {row.map((val, j) => (
                    <td key={j} data-label={headArray[j]} className={val || isInput ? undefined : "cell-empty"}>
                      {isInput ? (
                        <input
                          className="input input--sm"
                          type="text"
                          aria-label={headArray[j]}
                          {...register(`${nameArray[j]}_${i}`)}
                        />
                      ) : (
                        val
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>
    </RecordSection>
  );
}

export default OwnerTable;
