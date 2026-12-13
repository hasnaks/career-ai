import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Info,
  Lock,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardCard from "../components/DashboardCard";
import ResumeUploader from "../components/ResumeUploader";
import LoadingSpinner from "../components/LoadingSpinner";
import { analyzeResumeFile } from "../services/careerService";
import { useCareer } from "../context/CareerContext";
import { tokens } from "../theme";

const CHECKS = [
  "Clear contact details and links",
  "Role-relevant technical skills",
  "Measurable project outcomes",
  "Readable structure for ATS parsing",
];

export default function ResumeUpload() {
  const navigate = useNavigate();
  const { saveAnalysis } = useCareer();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | analyzing | success
  const [progress, setProgress] = useState(null);
  const redirectTimer = useRef(null);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  const handleAnalyze = async () => {
    if (!file) {
      setError("Select a PDF resume before running the analysis.");
      return;
    }
    setError("");
    setStatus("analyzing");
    setProgress(0);
    try {
      const result = await analyzeResumeFile(file, setProgress);
      saveAnalysis(result);
      setStatus("success");
      redirectTimer.current = setTimeout(() => navigate("/analysis"), 900);
    } catch (analyzeError) {
      setStatus("idle");
      setProgress(null);
      setError(
        analyzeError?.message ||
          "We could not analyze this resume. Please try again in a moment."
      );
    }
  };

  const analyzing = status === "analyzing";

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Box>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: tokens.primary,
            mb: 1,
          }}
        >
          Step 1 · Resume
        </Typography>
        <Typography variant="h4" sx={{ fontSize: { xs: 24, sm: 28 }, mb: 1 }}>
          Analyze your resume
        </Typography>
        <Typography sx={{ fontSize: 14.5, color: tokens.textMuted, maxWidth: 620 }}>
          Upload the resume you use for internship and graduate applications. CareerAI reviews
          structure, skills and evidence — then maps it to your target roles.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.65fr) minmax(0, 1fr)" },
          alignItems: "start",
        }}
      >
        <DashboardCard
          title="Upload resume"
          subtitle="PDF format, one file per analysis"
          icon={<UploadCloud size={17} />}
        >
          {error && (
            <Alert
              severity="error"
              onClose={() => setError("")}
              sx={{ mb: 2.5, borderRadius: 2.5, fontSize: 13 }}
            >
              {error}
            </Alert>
          )}

          {status === "success" && (
            <Alert
              icon={<CheckCircle2 size={18} />}
              severity="success"
              sx={{ mb: 2.5, borderRadius: 2.5, fontSize: 13 }}
            >
              Resume analyzed. Opening your report…
            </Alert>
          )}

          <ResumeUploader
            file={file}
            onFileSelect={setFile}
            onError={setError}
            disabled={analyzing || status === "success"}
            progress={progress}
          />

          {analyzing ? (
            <LoadingSpinner label="Extracting skills and scoring your resume…" py={3} />
          ) : (
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{ mt: 3 }}
            >
              <Button
                variant="contained"
                size="large"
                onClick={handleAnalyze}
                disabled={!file || status === "success"}
                startIcon={<Sparkles size={17} />}
                endIcon={<ArrowRight size={16} />}
              >
                Analyze resume
              </Button>
              <Button
                variant="text"
                onClick={() => navigate("/analysis")}
                sx={{ color: tokens.textMuted }}
              >
                View sample report
              </Button>
            </Stack>
          )}
        </DashboardCard>

        <Stack spacing={3}>
          <DashboardCard title="What we look for" icon={<FileSearch size={17} />}>
            <List dense disablePadding>
              {CHECKS.map((item) => (
                <ListItem key={item} disableGutters sx={{ py: 0.6 }}>
                  <ListItemIcon sx={{ minWidth: 28, color: tokens.success }}>
                    <CheckCircle2 size={16} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item}
                    primaryTypographyProps={{ fontSize: 13.5, color: "#3E4C69" }}
                  />
                </ListItem>
              ))}
            </List>
            <Box
              sx={{
                mt: 2,
                pt: 2,
                borderTop: `1px solid ${tokens.border}`,
                display: "flex",
                gap: 1,
                alignItems: "flex-start",
              }}
            >
              <Lock size={14} color={tokens.textMuted} style={{ marginTop: 3, flexShrink: 0 }} />
              <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.6 }}>
                Your PDF is uploaded to the CareerAI server for text extraction. It is stored in
                your account and is not sent to any third-party AI service while AI is disabled.
              </Typography>
            </Box>
          </DashboardCard>

          <Box
            sx={{
              borderRadius: 4,
              p: 2.75,
              bgcolor: tokens.navy,
              color: "#fff",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <Info size={16} color="#A5B4FF" />
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#C7D2FE" }}>
                Good to know
              </Typography>
            </Stack>
            <Typography sx={{ fontSize: 13.5, lineHeight: 1.65, color: "#E2E8F8" }}>
              Results are indicative, not a hiring decision. Use them to prioritise what to improve
              before you apply.
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}
