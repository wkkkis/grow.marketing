import React, { useEffect } from "react";
import { useDispatch } from "react-redux";

import EventCalendar from "./EventCalendar/EventCalendar";
import IncomeAndExpense from "./IncomeAndExpense";
import PaymentStats from "./PaymentStats";
import LeadsStat from "./LeadsStat";

import { getNotifications } from "@/redux/action/notification";

function DashBoard() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getNotifications());
  }, []);

  return (
    <div className="w-full h-auto">
      <PaymentStats />
      <div className="p-4 bg-white my-4 rounded-md">
        <EventCalendar />
      </div>
      <div className="mt-5">
        <IncomeAndExpense />
      </div>

      <div className="mt-5 py-10 bg-white rounded-md">
        <LeadsStat />
      </div>
    </div>
  );
}

export default DashBoard;
