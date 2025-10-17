// src/api/schoolApi.js
import axios from "axios";
import { baseApi } from "../../environment";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000/api/school";

export const deleteSchool = async (token) => {
  try {
    const res = await axios.delete(`${baseApi}/school/delete`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (err) {
    console.error("Delete School Error:", err);
    throw err.response ? err.response.data : err;
  }
};
