"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
// import { signOut, useSession, update } from "next-auth/react";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

const uniq = (values) => [...new Set(values)];

export function AuthProvider({ children }) {
  //   const session = useSession();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showContactUsModal, setShowContactUsModal] = useState(false);
  // const [user, setUser] = useState({});
  const [searchKeyword, setSearchKeyword] = useState({
    page: 1,
    limit: 10,
    property_uid_service_no: "",
    owner_name: "",
    owner_mobile_no: "",
    assigned_house_number: "",
    ward: "",
    colony: "",
    property_category: "",
    address_landmark: "",
  });
  const [tableData, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [yearFilterValue, setYearFilterValue] = useState("");
  const [colonyFilterValue, setColonyFilterValue] = useState("");
  const [colonyOptions, setColonyOptions] = useState([]);
  const [yearOptions, setYearOptions] = useState([]);
  const [propertyGeojson, setPropertyGeojson] = useState(null);

  const fetchData = useCallback(async () => {
    let params = {
      year: yearFilterValue || "",
      colony_name: colonyFilterValue || "",
    };
    try {
      setIsLoading(true);
      // Loaded only for signed-in staff, so visitors do not download the
      // HTTP client with every page.
      const { apiGet } = await import("@/utils/axioInstance/http");
      const { data } = await apiGet(`/dlcrate`, params);
      if (data?.success) {
        const modifiedTableData = data.data.map(
          ({ url, sr_no, ...rest }) => rest
        );
        setTableData(modifiedTableData);
        const colonyArray = uniq(
          modifiedTableData.map(({ colony_name }) => colony_name)
        );
        const yearArray = uniq(modifiedTableData.map(({ year }) => year));

        const transformedArray = colonyArray.map((item) => ({
          value: item,
          label: item,
        }));
        const transformedYearArray = yearArray.map((item) => ({
          value: item,
          label: item,
        }));
        transformedYearArray.unshift({ value: "", label: "Select year" });
        transformedArray.unshift({ value: "", label: "Select colony" });
        if (yearFilterValue === "" && colonyFilterValue === "") {
          setColonyOptions(transformedArray);
          setYearOptions(transformedYearArray);
        }
      }
    } catch (error) {
      const { toast } = await import("react-toastify");
      toast.error("No DLC rates match that colony and year.");
      console.log("Error=>", error.message);
    } finally {
      setIsLoading(false);
    }
  }, [colonyFilterValue, yearFilterValue]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (isAuthenticated && isAuthenticated === true) {
        fetchData();
      }
    }
  }, [fetchData, isAuthenticated]);

  const logout = () => {
    // signOut("credentials");
    // signOut("google");
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    router.push("/login");
  };

  function removeNullOrUndefined(obj) {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        if (value === null || value === "" || value === undefined) {
          delete obj[key];
        }
      }
    }
    return obj;
  }

  const value = {
    isAuthenticated,
    setIsAuthenticated,
    logout,
    // user,
    // setUser,
    isLoading,
    searchKeyword,
    setSearchKeyword,
    showContactUsModal,
    setShowContactUsModal,
    removeNullOrUndefined,
    yearOptions,
    setYearOptions,
    colonyOptions,
    setColonyOptions,
    colonyFilterValue,
    setColonyFilterValue,
    yearFilterValue,
    setYearFilterValue,
    isLoading,
    setIsLoading,
    tableData,
    setTableData,
    fetchData,
    propertyGeojson,
    setPropertyGeojson,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
