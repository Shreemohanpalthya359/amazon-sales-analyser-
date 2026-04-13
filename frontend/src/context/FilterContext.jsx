import React, { createContext, useContext, useState, useEffect } from "react";
import { getCategories } from "../services/api";

const FilterContext = createContext({});

export const useFilters = () => useContext(FilterContext);

export const FilterProvider = ({ children }) => {
  const [filters, setFilters] = useState({
    start_date: "2022-03-31",
    end_date: "2022-06-29",
    category: "",
    stateLocation: "",
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  const updateFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () =>
    setFilters({ start_date: "2022-03-31", end_date: "2022-06-29", category: "", stateLocation: "" });

  return (
    <FilterContext.Provider value={{ filters, updateFilter, resetFilters, categories }}>
      {children}
    </FilterContext.Provider>
  );
};
