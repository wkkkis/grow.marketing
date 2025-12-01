import React, { useCallback, useEffect, useState } from "react";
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

import { updateClient } from "@/redux/action/user";
import { isFormValid, validateField } from "@/utils/validation";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const EditClient = ({ open, setOpen }) => {
  //////////////////////////////////////// VARIABLES /////////////////////////////////////
  const { currentEmployee: currentClient, isFetching } = useSelector(
    (state) => state.user
  );
  const dispatch = useDispatch();
  const initialClientState = {
    firstName: "",
    lastName: "",
    username: "",
    phone: "",
    email: "",
    city: "",
    CNIC: "",
  };
  const requiredFields = ["firstName", "lastName", "username", "phone"];
  const allFields = [...requiredFields, "email", "city", "CNIC"];

  //////////////////////////////////////// STATES /////////////////////////////////////
  const [clientData, setClientData] = useState(initialClientState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  //////////////////////////////////////// USE EFFECTS /////////////////////////////////////
  useEffect(() => {
    if (currentClient) {
      setClientData({
        firstName: currentClient.firstName || "",
        lastName: currentClient.lastName || "",
        username: currentClient.username || "",
        phone: currentClient.phone || "",
        email: currentClient.email || "",
        city: currentClient.city || "",
        CNIC: currentClient.CNIC || "",
      });
    }
  }, [currentClient]);

  //////////////////////////////////////// FUNCTIONS /////////////////////////////////////

  // Validate a single field and update errors state
  const validateSingleField = useCallback((field, value) => {
    // Use clientEmail validation for email field (required for clients)
    const validationField = field === "email" ? "clientEmail" : field;
    const error = validateField(validationField, value);
    setErrors((prev) => ({
      ...prev,
      [field]: error,
    }));
    return error;
  }, []);

  // Check if form can be submitted
  const canSubmit = useCallback(() => {
    // Validate all required fields
    let hasErrors = false;
    requiredFields.forEach((field) => {
      const validationField = field === "email" ? "clientEmail" : field;
      const error = validateField(validationField, clientData[field]);
      if (error) hasErrors = true;
    });

    // Also check email if provided
    if (clientData.email) {
      const emailError = validateField("clientEmail", clientData.email);
      if (emailError) hasErrors = true;
    }

    return !hasErrors && !isFetching;
  }, [clientData, isFetching]);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = allFields.reduce(
      (acc, field) => ({ ...acc, [field]: true }),
      {}
    );
    setTouched(allTouched);

    // Validate all fields
    const formErrors = {};
    allFields.forEach((field) => {
      const validationField = field === "email" ? "clientEmail" : field;
      const error = validateField(validationField, clientData[field]);
      if (error) formErrors[field] = error;
    });
    setErrors(formErrors);

    if (!isFormValid(formErrors)) {
      return;
    }

    dispatch(
      updateClient(
        currentClient._id,
        { ...clientData, role: "client" },
        setOpen
      )
    );
    setErrors({});
    setTouched({});
  };

  const handleChange = (field, value) => {
    setClientData((prev) => ({ ...prev, [field]: value }));

    // Validate field in real-time if it has been touched
    if (touched[field]) {
      validateSingleField(field, value);
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateSingleField(field, clientData[field]);
  };

  const handleClose = () => {
    setOpen(false);
    setErrors({});
    setTouched({});
  };

  // Helper to check if field has error and is touched
  const hasError = (field) => touched[field] && errors[field];

  return (
    <Dialog
      scroll="paper"
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      fullWidth="sm"
      maxWidth="sm"
      aria-describedby="alert-dialog-slide-description"
    >
      <DialogTitle className="flex items-center justify-between">
        <div className="text-sky-400 font-primary">Edit Client</div>
        <div className="cursor-pointer" onClick={handleClose}>
          <PiXLight className="text-[25px]" />
        </div>
      </DialogTitle>
      <DialogContent>
        <div className="flex flex-col gap-2 p-3 text-gray-500 font-primary">
          <div className="text-xl flex justify-start items-center gap-2 font-normal">
            <PiNotepad size={23} />
            <span>Client Details</span>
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
                    value={clientData.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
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
                    value={clientData.lastName}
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
                    value={clientData.username}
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
                <td className="pb-4 text-lg">
                  Email <span className="text-red-500">*</span>
                </td>
                <td className="pb-4">
                  <TextField
                    size="small"
                    fullWidth
                    type="email"
                    value={clientData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    error={hasError("email")}
                    helperText={hasError("email") ? errors.email : ""}
                    placeholder="Enter email address"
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
                    value={clientData.phone}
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
              <tr>
                <td className="pb-4 text-lg">City</td>
                <td className="pb-4">
                  <TextField
                    size="small"
                    fullWidth
                    value={clientData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    onBlur={() => handleBlur("city")}
                    error={hasError("city")}
                    helperText={hasError("city") ? errors.city : ""}
                    placeholder="Optional"
                  />
                </td>
              </tr>
              <tr>
                <td className="pb-4 text-lg">CNIC</td>
                <td className="pb-4">
                  <TextField
                    size="small"
                    fullWidth
                    value={clientData.CNIC}
                    onChange={(e) => handleChange("CNIC", e.target.value)}
                    onBlur={() => handleBlur("CNIC")}
                    error={hasError("CNIC")}
                    helperText={hasError("CNIC") ? errors.CNIC : ""}
                    placeholder="Optional (e.g., 12345-1234567-1)"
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
          {isFetching ? "Updating..." : "Update"}
        </button>
      </DialogActions>
    </Dialog>
  );
};

export default EditClient;
