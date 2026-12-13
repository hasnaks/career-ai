import { useRef, useState } from "react";
import { Box, Button, IconButton, LinearProgress, Stack, Tooltip, Typography } from "@mui/material";
import { FileText, RotateCcw, UploadCloud, X } from "lucide-react";
import { tokens } from "../theme";
import { formatFileSize } from "../utils/matching";

const MAX_BYTES = 10 * 1024 * 1024;

function validateFile(file) {
  if (!file) return "Please choose a file.";
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "Only PDF files are supported. Please upload a .pdf resume.";
  if (file.size > MAX_BYTES) return "That file is larger than 10 MB. Please upload a smaller PDF.";
  if (file.size === 0) return "That file appears to be empty.";
  return null;
}

export default function ResumeUploader({
  file,
  onFileSelect,
  onError,
  disabled = false,
  progress = null,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");

  const accept = (selected) => {
    const error = validateFile(selected);
    if (error) {
      setLocalError(error);
      onError?.(error);
      return;
    }
    setLocalError("");
    onError?.("");
    onFileSelect(selected);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) accept(dropped);
  };

  const handleChange = (event) => {
    const selected = event.target.files?.[0];
    if (selected) accept(selected);
    event.target.value = "";
  };

  const clear = () => {
    setLocalError("");
    onError?.("");
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <Box>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={handleChange}
        aria-label="Choose a PDF resume"
      />

      {!file ? (
        <Box
          className={`dropzone${dragging ? " is-dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Drag and drop a PDF resume, or press Enter to browse files"
          sx={{
            px: 3,
            py: { xs: 4.5, sm: 6 },
            textAlign: "center",
            opacity: disabled ? 0.65 : 1,
            pointerEvents: disabled ? "none" : "auto",
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: 58,
              height: 58,
              borderRadius: "16px",
              mx: "auto",
              mb: 2,
              display: "grid",
              placeItems: "center",
              bgcolor: "#fff",
              border: `1px solid ${tokens.border}`,
              boxShadow: "0 8px 20px -16px rgba(15,27,51,0.4)",
              color: tokens.primary,
            }}
          >
            <UploadCloud size={26} strokeWidth={1.8} />
          </Box>
          <Typography variant="h6" sx={{ fontSize: 17, mb: 0.75 }}>
            Drag &amp; drop your resume
          </Typography>
          <Typography variant="body2" sx={{ color: tokens.textMuted, mb: 2.5 }}>
            PDF only · up to 10 MB · your file stays in this session
          </Typography>
          <Button
            variant="outlined"
            onClick={(event) => {
              event.stopPropagation();
              inputRef.current?.click();
            }}
            startIcon={<UploadCloud size={16} />}
            sx={{ bgcolor: "#fff" }}
          >
            Browse files
          </Button>
        </Box>
      ) : (
        <Box className="dropzone has-file" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack direction="row" spacing={1.75} alignItems="center">
            <Box
              aria-hidden
              sx={{
                width: 46,
                height: 46,
                borderRadius: "12px",
                bgcolor: tokens.primarySoft,
                color: tokens.primary,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <FileText size={22} />
            </Box>
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={file.name}
              >
                {file.name}
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
                {formatFileSize(file.size)} · PDF document
              </Typography>
            </Box>
            {!disabled && (
              <Tooltip title="Remove file">
                <IconButton onClick={clear} aria-label="Remove selected file" size="small">
                  <X size={17} />
                </IconButton>
              </Tooltip>
            )}
          </Stack>

          {progress != null && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress variant="determinate" value={progress} />
              <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.75 }}>
                <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
                  {progress < 100 ? "Uploading and parsing resume…" : "Analysis ready"}
                </Typography>
                <Typography sx={{ fontSize: 12, fontWeight: 600, color: tokens.primary }}>
                  {progress}%
                </Typography>
              </Stack>
            </Box>
          )}

          {!disabled && progress == null && (
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button
                size="small"
                variant="text"
                onClick={() => inputRef.current?.click()}
                startIcon={<UploadCloud size={15} />}
              >
                Replace file
              </Button>
              <Button size="small" variant="text" onClick={clear} startIcon={<RotateCcw size={14} />} sx={{ color: tokens.textMuted }}>
                Clear
              </Button>
            </Stack>
          )}
        </Box>
      )}

      {localError && (
        <Typography role="alert" sx={{ mt: 1.5, fontSize: 12.5, color: tokens.danger }}>
          {localError}
        </Typography>
      )}
    </Box>
  );
}
