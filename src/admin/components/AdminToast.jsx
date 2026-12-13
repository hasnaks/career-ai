import { Alert, Snackbar } from "@mui/material";
import { useCallback, useState } from "react";

/** Shared toast for admin actions. Returns `notify(message, severity)`. */
export default function useAdminToast() {
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });

  const notify = useCallback((message, severity = "success") => {
    setToast({ open: true, message, severity });
  }, []);

  const close = (_, reason) => {
    if (reason === "clickaway") return;
    setToast((current) => ({ ...current, open: false }));
  };

  const element = (
    <Snackbar
      open={toast.open}
      autoHideDuration={3200}
      onClose={close}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    >
      <Alert onClose={close} severity={toast.severity} variant="filled" sx={{ borderRadius: 2.5, fontSize: 13 }}>
        {toast.message}
      </Alert>
    </Snackbar>
  );

  return { notify, toastElement: element };
}
