import { combineReducers, configureStore } from "@reduxjs/toolkit";

import notificationReducer from "./reducer/notification";
import transcriptReducer from "./reducer/transcript";
import deductionReducer from "./reducer/deduction";
import inventoryReducer from "./reducer/inventory";
import approvalReducer from "./reducer/approval";
import cashbookReducer from "./reducer/cashbook";
import followUpReducer from "./reducer/followUp";
import projectReducer from "./reducer/project";
import societyReducer from "./reducer/society";
import voucherReducer from "./reducer/voucher";
import sidebarReducer from "./reducer/sidebar";
import refundReducer from "./reducer/refund";
import uploadReducer from "./reducer/upload";
import eventReducer from "./reducer/event";
import leadReducer from "./reducer/lead";
import saleReducer from "./reducer/sale";
import taskReducer from "./reducer/task";
import userReducer from "./reducer/user";

const rootReducer = combineReducers({
  sidebar: sidebarReducer,
  upload: uploadReducer,
  approval: approvalReducer,
  event: eventReducer,
  notification: notificationReducer,
  user: userReducer,
  task: taskReducer,
  sale: saleReducer,
  lead: leadReducer,
  followUp: followUpReducer,
  refund: refundReducer,
  society: societyReducer,
  project: projectReducer,
  inventory: inventoryReducer,
  cashbook: cashbookReducer,
  voucher: voucherReducer,
  deduction: deductionReducer,
  transcript: transcriptReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});
