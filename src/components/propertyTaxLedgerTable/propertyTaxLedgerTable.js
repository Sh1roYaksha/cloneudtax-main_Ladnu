"use client";
import { useRef, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import ReactToPrint from "react-to-print";
import Icon from "@/components/icon/icon";
import { RecordSection, SectionTools } from "@/components/recordSection/recordSection";

// Year rows have six cells; the penalty, rebate and closing rows have five,
// with the label spanning the year and date columns.
const SUMMARY_ROWS = 6;

const PropertyTaxLedgerTable = ({
  title,
  headArray,
  valuesArray,
  nameArray,
}) => {
  const { register, handleSubmit, setValue } = useForm();
  const [isInput, setIsInput] = useState(false);
  const [localValues, setLocalValues] = useState([]);
  let printRef = useRef(null);

  useEffect(() => {
    const cloned = valuesArray.map((row) => [...row]);
    setLocalValues(cloned);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(valuesArray)]);

  const handleClick = () => {
    setIsInput(true);
    nameArray.forEach((row, rowIndex) => {
      row.forEach((name, cellIndex) => {
        if (name && name !== "yy") {
          setValue(name, localValues[rowIndex][cellIndex]);
        }
      });
    });
  };

  const recalculateBalances = (formValues) => {
    const newValues = [...localValues];

    let previousBalance = 0;

    for (let i = 0; i < newValues.length; i++) {
      const row = [...newValues[i]];
      const isEditable = i < valuesArray.length - SUMMARY_ROWS; // year rows

      let debit = 0;
      let credit = 0;

      if (isEditable) {
        const debitName = nameArray[i][3];
        const creditName = nameArray[i][4];
        debit = parseFloat(formValues[debitName] || 0);
        credit = parseFloat(formValues[creditName] || 0);

        row[3] = debit.toFixed(2);
        row[4] = credit.toFixed(2);
        row[5] = (previousBalance + credit - debit).toFixed(2);

        previousBalance = parseFloat(row[5]);
      } else {
        const label = row[0].toLowerCase();
        if (label.includes("penalty")) {
          const debitName = nameArray[i][2];
          debit = parseFloat(formValues[debitName] || 0);
          row[2] = debit.toFixed(2);
          row[4] = previousBalance.toFixed(2);
          previousBalance = previousBalance + debit;
          row[4] = previousBalance.toFixed(2);
        } else if (label.includes("rebate")) {
          const creditName = nameArray[i][3];
          credit = parseFloat(formValues[creditName] || 0);
          row[3] = credit.toFixed(2);
          previousBalance = previousBalance + credit;
          row[4] = previousBalance.toFixed(2);
        } else if (label.includes("closing")) {
          row[4] = previousBalance.toFixed(2);
        }
      }

      newValues[i] = row;
    }

    return newValues;
  };

  const submit = (formValues) => {
    const updated = recalculateBalances(formValues);
    setLocalValues(updated);
    setIsInput(false);
  };

  const firstSummaryRow = valuesArray.length - SUMMARY_ROWS;

  return (
    <RecordSection title={title}>
      <form onSubmit={handleSubmit(submit)}>
        <SectionTools
          isEditing={isInput}
          onEdit={handleClick}
          onCancel={() => setIsInput(false)}
        >
          {!isInput && (
            <ReactToPrint
              trigger={() => (
                <button type="button" className="btn btn--quiet btn--sm">
                  <Icon name="print" size={16} />
                  Print ledger
                </button>
              )}
              content={() => printRef.current}
            />
          )}
        </SectionTools>

        <div className="section-body section-body--flush table-scroll">
          <table ref={printRef} className="data-table ledger-table">
            <thead>
              <tr>
                {headArray.map((header, index) => (
                  <th key={header} className={index > 2 ? "is-number" : undefined}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {localValues.map((row, rowIndex) => {
                const isSummaryRow = rowIndex >= firstSummaryRow;
                return (
                  <tr
                    key={rowIndex}
                    className={rowIndex === localValues.length - 1 ? "is-total" : undefined}
                  >
                    {row.map((cell, cellIndex) => {
                      const isEditable =
                        (!isSummaryRow && (cellIndex === 3 || cellIndex === 4)) ||
                        (rowIndex === firstSummaryRow && cellIndex === 2) ||
                        (rowIndex > firstSummaryRow &&
                          rowIndex < valuesArray.length - 1 &&
                          cellIndex === 3);
                      const inputName = nameArray?.[rowIndex]?.[cellIndex];
                      // Summary rows skip the date column, so their cells sit one column later.
                      const column = isSummaryRow && cellIndex > 0 ? cellIndex + 1 : cellIndex;
                      const isLabel = isSummaryRow && cellIndex === 0;

                      return (
                        <td
                          key={cellIndex}
                          colSpan={isLabel ? 2 : 1}
                          data-label={isLabel ? undefined : headArray[column]}
                          className={isLabel ? "is-label" : column > 2 ? "is-number" : undefined}
                        >
                          {isInput && inputName !== "yy" && isEditable ? (
                            <input
                              className="input input--sm"
                              type="number"
                              step="any"
                              aria-label={headArray[column]}
                              {...register(inputName)}
                              defaultValue={cell}
                            />
                          ) : (
                            cell
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </form>
    </RecordSection>
  );
};

export default PropertyTaxLedgerTable;
