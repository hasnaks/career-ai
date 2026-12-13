import { Box, Container, Divider, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import Logo from "./Logo";
import { tokens } from "../theme";

const PLATFORM = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Resume Analyzer", to: "/resume-upload" },
  { label: "Analysis Results", to: "/analysis" },
  { label: "Skill Gap Analyzer", to: "/skill-gap" },
];

const EXPLORE = [
  { label: "Career Recommendations", to: "/career-recommendations" },
  { label: "Learning Roadmap", to: "/learning-roadmap" },
  { label: "Features", to: "/#features" },
  { label: "How it works", to: "/#how-it-works" },
];

export default function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: `1px solid ${tokens.border}`, bgcolor: "#FFFFFF" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 6.5 } }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1.4fr 1fr 1fr" },
            gap: { xs: 4, sm: 5 },
          }}
        >
          <Box>
            <Logo />
            <Typography sx={{ mt: 2, maxWidth: 320, fontSize: 13.5, color: tokens.textMuted, lineHeight: 1.7 }}>
              AI career intelligence for students — resume feedback, skill gap clarity and a
              roadmap you can actually follow.
            </Typography>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#8A97B5", mb: 1.75 }}>
              Platform
            </Typography>
            <Stack spacing={1.1}>
              {PLATFORM.map((link) => (
                <Link
                  key={link.to}
                  component={RouterLink}
                  to={link.to}
                  underline="none"
                  sx={{ fontSize: 13.5, color: "#4B5875", "&:hover": { color: tokens.primary } }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Box>

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#8A97B5", mb: 1.75 }}>
              Explore
            </Typography>
            <Stack spacing={1.1}>
              {EXPLORE.map((link) => (
                <Link
                  key={link.label}
                  component={RouterLink}
                  to={link.to}
                  underline="none"
                  sx={{ fontSize: 13.5, color: "#4B5875", "&:hover": { color: tokens.primary } }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Box>
        </Box>

        <Divider sx={{ my: 4 }} />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={1}
        >
          <Typography sx={{ fontSize: 12.5, color: "#8A97B5" }}>
            © 2026 CareerAI. Built for students, designed for outcomes.
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: "#8A97B5" }}>
            Demo experience · Sample data until the API is connected
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
