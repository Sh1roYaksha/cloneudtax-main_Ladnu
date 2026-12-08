import { useAuth } from "@/context/authContext";
export function generateConsecutiveYearPairs(numYears) {
  const currentYear = new Date().getFullYear();
  const yearPairs = [{ value: "", label: "Select" }];

  for (let i = numYears; i >= 0; i--) {
    const startYear = currentYear - i;
    const endYear = startYear + 1;
    const yearPair = `${startYear}-${endYear}`;
    yearPairs.push({ value: yearPair, label: yearPair });
  }

  return yearPairs;
}
export function convertUnderscoreToSpace(inputString) {
  if (!inputString || typeof inputString !== "string") {
    console.error("Invalid input. Please provide a valid string.");
    return null;
  }
  const words = inputString.split("_");
  const firstWord = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  const resultString = [firstWord, ...words.slice(1)].join(" ");

  return resultString;
}

export function getCurrentFinancialYear() {
  const today = new Date();
  const fiscalYearStartMonth = 3; // April
  const fiscalYearStartDate = new Date(
    today.getFullYear(),
    fiscalYearStartMonth,
    1
  );
  if (today < fiscalYearStartDate) {
    return today.getFullYear() - 1;
  } else {
    return today.getFullYear();
  }
}

export function filterKeysStartingWith(obj, prefix) {
  const filteredObject = {};
  const currentFinancialYear = getCurrentFinancialYear();
  let totalBalance = 0;
  for (const key in obj) {
    if (key.split("_")[1] <= getCurrentFinancialYear()) {
      if (key.startsWith(prefix)) {
        if (key.includes("balance")) {
          totalBalance = totalBalance + Math.round(Number(obj[key]));
          filteredObject[`${key.split("_")[1]}-${key.split("_")[2]}`] = {
            ...filteredObject[`${key.split("_")[1]}-${key.split("_")[2]}`],
            balance: totalBalance,
          };
        } else if (key.includes("debit")) {
          filteredObject[`${key.split("_")[1]}-${key.split("_")[2]}`] = {
            ...filteredObject[`${key.split("_")[1]}-${key.split("_")[2]}`],
            debit: obj[key],
          };
        } else if (key.includes("credit")) {
          filteredObject[`${key.split("_")[1]}-${key.split("_")[2]}`] = {
            ...filteredObject[`${key.split("_")[1]}-${key.split("_")[2]}`],
            credit: obj[key],
          };
        }
      }
    }
  }
  return filteredObject;
}
export const keyArr = [
  "penalty",
  "rebate_100_percent_reb_pen_only_for_full_payment",
  "rebate_10_percent_rebate_for_female",
  "area_sq_mt",
  "dlc_rate_per_sq_mt",
  "usage_category",
  "area_type",
  "area_sq_mt",
  "property_category",
  "property_type",
  "property_sub_type",
  "land_use_in_master_plan_2031",
  "land_use_change",
  "multi_story_commercial_complex",
  "ownership_type",
  "front_road_width_in_ft",
  "road_type",
  "sub_divided_plots",
  "property_name",
  "assigned_house_number",
  "adjacent_house_number",
  "society",
  "pin_code",
  "colony",
  "street_road_name",
  "ward",
  "sector",
  "address_line_2",
  "type_of_construction",
  "year_of_building_permission",
  "building_permission",
  "floor_count",
  "city_town_name",
  "state_name",
  "location_main_road",
  "address_landmark",
  "district_name",
  "building_construction_year",
  "approx_age_of_building",
  "relative_name",
  "relation_type",
  "gender",
  "owner_name",
  "type",
  "license_date",
  "trade_license",
  "name_of_shop_business",
  "business_type",
  "lease_deed_patta",
  "one_time_deposited",
  "free_hold_patta",
  "construction_type",
  "carpet_area_in_sq_yd",
  "property_usage",
  "floor_property_usage",
  "floor_property_sub_type",
  "floor_property_type",
  "floor_property_category",
  "upto_year",
  "from_year",
  "floor_number",
  "profession",
  "ownership_share",
  "owner_mobile_no",
  "sub_divided_plots",
  "plot_area_in_sqyd",
  "length_in_ft",
  "breadth_in_ft",
  "built_up_area_in_sqyd",
  "vacant_area_in_sqyd",
];

export function filterObjectByKey(obj, keyArray) {
  const filteredObject = {};

  for (const key in obj) {
    if (keyArray.includes(key)) {
      filteredObject[key] = obj[key];
    }
  }

  return filteredObject;
}

export function getFinancialYearStart(yearRange) {
  const [startYear, endYear] = yearRange.split("-").map(Number);

  const startDate = new Date(startYear, 3, 1);

  return startDate.toDateString();
}

export function mergeKeys(object) {
  const mergedObject = {};

  for (const key in object) {
    const keyName = key.replace(/\d+/g, "");
    if (mergedObject.hasOwnProperty(keyName)) {
      mergedObject[keyName] += `,${object[key].trim()}`;
    } else {
      mergedObject[keyName] = object[key].trim();
    }
  }

  return mergedObject;
}

export function findNextFloor(array) {
  const floorNumbers = generateFloorNumbers();

  const numericFloorNumbers = array
    .map((floor) => {
      const match = /\d+/.test(floor) ? floor.match(/\d+/) : null;
      return match ? parseInt(match[0]) : null;
    })
    .filter((number) => number !== null);

  const maxFloorNumber =
    numericFloorNumbers.length > 0 ? Math.max(...numericFloorNumbers) : 0;

  const nextFloorIndex = floorNumbers.findIndex((floor) => {
    const match = floor.match(/\d+/);
    const floorNumber = match ? parseInt(match[0]) : 0;
    return floorNumber > maxFloorNumber;
  });

  return nextFloorIndex !== -1
    ? floorNumbers[nextFloorIndex]
    : "No more floors available";
}

export function generateFloorNumbers() {
  const floorNumbers = ["Basement"];

  for (let i = 0; i < 100; i++) {
    if (i === 0) {
      floorNumbers.push("Ground Floor");
    } else {
      const ordinal = getOrdinal(i);
      floorNumbers.push(`${ordinal} Floor`);
    }
  }

  return floorNumbers;
}

function getOrdinal(number) {
  const j = number % 10;
  const k = number % 100;
  if (j === 1 && k !== 11) {
    return number + "st";
  }
  if (j === 2 && k !== 12) {
    return number + "nd";
  }
  if (j === 3 && k !== 13) {
    return number + "rd";
  }
  return number + "th";
}
