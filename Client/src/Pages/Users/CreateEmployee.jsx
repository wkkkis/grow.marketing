import React, { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PiNotepad, PiXLight } from "react-icons/pi";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Slide,
  TextField,
} from "@mui/material";

import { createEmployee } from "@/redux/action/user";
import { isFormValid, validateField, validateForm } from "@/utils/validation";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const CreateEmployee = ({ open, setOpen, scroll }) => {
  //////////////////////////////////////// VARIABLES /////////////////////////////////////
  const { isFetching } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const initialEmployeeState = {
    firstName: "",
    lastName: "",
    username: "",
    password: "",
    phone: "",
    email: "",
  };
  const requiredFields = [
    "firstName",
    "lastName",
    "username",
    "password",
    "phone",
  ];
  const allFields = [...requiredFields, "email"];

  //////////////////////////////////////// STATES /////////////////////////////////////
  const [employeeData, setEmployeeData] = useState(initialEmployeeState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  //////////////////////////////////////// FUNCTIONS /////////////////////////////////////

  // Validate a single field and update errors state
  const validateSingleField = useCallback((field, value) => {
    const error = validateField(field, value);
    setErrors((prev) => ({
      ...prev,
      [field]: error,
    }));
    return error;
  }, []);

  // Check if form can be submitted
  const canSubmit = useCallback(() => {
    const formErrors = validateForm(employeeData, allFields);
    return isFormValid(formErrors) && !isFetching;
  }, [employeeData, isFetching]);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = allFields.reduce(
      (acc, field) => ({ ...acc, [field]: true }),
      {}
    );
    setTouched(allTouched);

    // Validate all fields
    const formErrors = validateForm(employeeData, allFields);
    setErrors(formErrors);

    if (!isFormValid(formErrors)) {
      return;
    }

    dispatch(createEmployee(employeeData, setOpen));
    setEmployeeData(initialEmployeeState);
    setErrors({});
    setTouched({});
  };

  const handleChange = (field, value) => {
    setEmployeeData((prev) => ({ ...prev, [field]: value }));

    // Validate field in real-time if it has been touched
    if (touched[field]) {
      validateSingleField(field, value);
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateSingleField(field, employeeData[field]);
  };

  const handleClose = () => {
    setOpen(false);
    setEmployeeData(initialEmployeeState);
    setErrors({});
    setTouched({});
  };

  // Helper to check if field has error and is touched
  const hasError = (field) => touched[field] && errors[field];

  return (
    <div>
      <Dialog
        scroll={scroll}
        open={open}
        TransitionComponent={Transition}
        keepMounted
        onClose={handleClose}
        fullWidth="sm"
        maxWidth="sm"
        aria-describedby="alert-dialog-slide-description"
      >
        <DialogTitle className="flex items-center justify-between">
          <div className="text-sky-400 font-primary">Add New Employee</div>
          <div className="cursor-pointer" onClick={handleClose}>
            <PiXLight className="text-[25px]" />
          </div>
        </DialogTitle>
        <DialogContent>
          <div className="flex flex-col gap-2 p-3 text-gray-500 font-primary">
            <div className="text-xl flex justify-start items-center gap-2 font-normal">
              <PiNotepad size={23} />
              <span>Employee Details</span>
            </div>
            <Divider />
            <table className="mt-4">
              <tbody>
                <tr>
                  <td className="pb-4 text-lg">
                    First Name <span className="text-red-500">*</span>
                  </td>
                  <td className="pb-4">
                    <TextField
                      size="small"
                      fullWidth
                      value={employeeData.firstName}
                      onChange={(e) =>
                        handleChange("firstName", e.target.value)
                      }
                      onBlur={() => handleBlur("firstName")}
                      error={hasError("firstName")}
                      helperText={hasError("firstName") ? errors.firstName : ""}
                      placeholder="Enter first name"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="pb-4 text-lg">
                    Last Name <span className="text-red-500">*</span>
                  </td>
                  <td className="pb-4">
                    <TextField
                      size="small"
                      fullWidth
                      value={employeeData.lastName}
                      onChange={(e) => handleChange("lastName", e.target.value)}
                      onBlur={() => handleBlur("lastName")}
                      error={hasError("lastName")}
                      helperText={hasError("lastName") ? errors.lastName : ""}
                      placeholder="Enter last name"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="pb-4 text-lg">
                    Username <span className="text-red-500">*</span>
                  </td>
                  <td className="pb-4">
                    <TextField
                      size="small"
                      fullWidth
                      value={employeeData.username}
                      onChange={(e) => handleChange("username", e.target.value)}
                      onBlur={() => handleBlur("username")}
                      error={hasError("username")}
                      helperText={
                        hasError("username")
                          ? errors.username
                          : "Letters, numbers, underscores only"
                      }
                      placeholder="Enter username"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="pb-4 text-lg">Email</td>
                  <td className="pb-4">
                    <TextField
                      size="small"
                      fullWidth
                      type="email"
                      placeholder="Optional"
                      value={employeeData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      onBlur={() => handleBlur("email")}
                      error={hasError("email")}
                      helperText={hasError("email") ? errors.email : ""}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="flex items-start pt-2 text-lg">
                    Password <span className="text-red-500">*</span>
                  </td>
                  <td className="pb-4">
                    <TextField
                      type="password"
                      value={employeeData.password}
                      onChange={(e) => handleChange("password", e.target.value)}
                      onBlur={() => handleBlur("password")}
                      size="small"
                      fullWidth
                      error={hasError("password")}
                      helperText={
                        hasError("password")
                          ? errors.password
                          : "Min 8 chars, uppercase, lowercase, number"
                      }
                      placeholder="Enter password"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="flex items-start pt-2 text-lg">
                    Phone <span className="text-red-500">*</span>
                  </td>
                  <td className="pb-4">
                    <TextField
                      type="tel"
                      size="small"
                      value={employeeData.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      onBlur={() => handleBlur("phone")}
                      fullWidth
                      error={hasError("phone")}
                      helperText={
                        hasError("phone") ? errors.phone : "10-15 digits"
                      }
                      placeholder="Enter phone number"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </DialogContent>
        <DialogActions>
          <button
            onClick={handleClose}
            variant="contained"
            type="reset"
            className="bg-[#d7d7d7] px-4 py-2 rounded-lg text-gray-500 mt-4 hover:text-white hover:bg-[#6c757d] border-[2px] border-[#efeeee] hover:border-[#d7d7d7] font-thin transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit()}
            variant="contained"
            className={`px-4 py-2 rounded-lg text-white mt-4 font-thin transition-all ${
              canSubmit()
                ? "bg-primary-red hover:bg-red-400 cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {isFetching ? "Submitting..." : "Submit"}
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default CreateEmployee;
