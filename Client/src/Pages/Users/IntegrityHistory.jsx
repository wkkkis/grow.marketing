import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  PiXLight,
  PiShieldCheck,
  PiClockCountdown,
  PiHash,
} from "react-icons/pi";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Slide,
  CircularProgress,
} from "@mui/material";

import * as api from "@/redux/api";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const IntegrityHistory = ({ open, setOpen, client }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hashHistory, setHashHistory] = useState([]);

  useEffect(() => {
    if (open && client?._id) {
      fetchHashHistory();
    }
  }, [open, client?._id]);

  const fetchHashHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.getClientHashes(client._id);
      setHashHistory(data.hashes || []);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to fetch hash history";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setHashHistory([]);
    setError(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const copyToClipboard = (hash) => {
    navigator.clipboard.writeText(hash);
    toast.success("Hash copied to clipboard");
  };

  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      aria-describedby="integrity-history-dialog"
    >
      <DialogTitle className="flex items-center justify-between border-b pb-3">
        <div className="flex items-center gap-2">
          <PiShieldCheck className="text-[28px] text-green-600" />
          <span className="text-xl font-semibold text-gray-800">
            Integrity Hash History
          </span>
        </div>
        <div
          className="cursor-pointer hover:bg-gray-100 p-1 rounded"
          onClick={handleClose}
        >
          <PiXLight className="text-[25px]" />
        </div>
      </DialogTitle>
      <DialogContent className="mt-4">
        {/* Client Info */}
        {client && (
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <div className="text-sm text-gray-500 mb-1">Client</div>
            <div className="font-medium text-gray-800">
              {client.firstName} {client.lastName} ({client.username})
            </div>
            <div className="text-sm text-gray-500 mt-1">ID: {client._id}</div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <CircularProgress size={40} className="text-blue-500" />
            <p className="mt-4 text-gray-500">Loading hash history...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600 font-medium">
              Error loading hash history
            </p>
            <p className="text-red-500 text-sm mt-1">{error}</p>
            <button
              onClick={fetchHashHistory}
              className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && hashHistory.length === 0 && (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <PiHash className="text-[48px] text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">
              No integrity hashes found
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Hashes are created when client records are created or updated.
            </p>
          </div>
        )}

        {/* Hash History List */}
        {!loading && !error && hashHistory.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
              <span>Total Records: {hashHistory.length}</span>
              <span className="flex items-center gap-1">
                <PiClockCountdown className="text-base" />
                Sorted by sequence
              </span>
            </div>

            {hashHistory.map((record, index) => (
              <div
                key={record.sequence}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition bg-white"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                      #{record.sequence}
                    </span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        record.operation === "create"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {record.operation?.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {formatDate(record.createdAt)}
                  </span>
                </div>

                <div className="mt-2">
                  <div className="text-xs text-gray-400 mb-1">SHA-256 Hash</div>
                  <div
                    className="font-mono text-sm bg-gray-50 p-2 rounded cursor-pointer hover:bg-gray-100 transition break-all"
                    onClick={() => copyToClipboard(record.hash)}
                    title="Click to copy full hash"
                  >
                    {record.hash}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Footer */}
        <div className="mt-6 pt-4 border-t text-sm text-gray-400">
          <p className="flex items-center gap-1">
            <PiShieldCheck className="text-green-500" />
            Each hash represents a cryptographic snapshot of the client data at
            that point in time.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IntegrityHistory;
