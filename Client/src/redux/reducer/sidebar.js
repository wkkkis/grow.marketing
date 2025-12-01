import { createSlice } from "@reduxjs/toolkit";

const sidebarSlice = createSlice({
  name: "sidebar",
  initialState: {
    sidebarStatus: false,
  },
  reducers: {
    hideSidebar: (state) => {
      state.sidebarStatus = false;
    },
    showSidebar: (state) => {
      state.sidebarStatus = true;
    },
  },
});

export const { hideSidebar, showSidebar } = sidebarSlice.actions;
export default sidebarSlice.reducer;
