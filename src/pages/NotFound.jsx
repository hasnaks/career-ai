import { Box, Button, Container, Typography } from "@mui/material";
import { ArrowLeft, Compass } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";
import Logo from "../components/Logo";
import { tokens } from "../theme";

export default function NotFound() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#FBFCFE", display: "flex", flexDirection: "column" }}>
      <Container maxWidth="lg" sx={{ py: 2.5 }}>
        <Logo />
      </Container>
      <Container
        maxWidth="sm"
        sx={{ flexGrow: 1, display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Box
            aria-hidden
            sx={{
              width: 56,
              height: 56,
              borderRadius: "16px",
              bgcolor: tokens.primarySoft,
              color: tokens.primary,
              display: "grid",
              placeItems: "center",
              mx: "auto",
              mb: 3,
            }}
          >
            <Compass size={26} />
          </Box>
          <Typography variant="h3" sx={{ fontSize: { xs: 26, sm: 32 }, mb: 1 }}>
            This page is off the roadmap
          </Typography>
          <Typography sx={{ fontSize: 14, color: tokens.textMuted, mb: 3.5 }}>
            The link may be outdated. Head back to your dashboard to keep working on your plan.
          </Typography>
          <Button
            component={RouterLink}
            to="/dashboard"
            variant="contained"
            startIcon={<ArrowLeft size={16} />}
          >
            Back to dashboard
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
