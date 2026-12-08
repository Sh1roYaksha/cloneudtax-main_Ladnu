"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ToastHost() {
  return <ToastContainer position="bottom-right" autoClose={4000} hideProgressBar />;
}
