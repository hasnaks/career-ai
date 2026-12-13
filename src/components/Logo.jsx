import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { tokens } from "../theme";

export default function Logo({ to = "/", compact = false, light = false }) {
  return (
    <Box
      component={RouterLink}
      to={to}
      aria-label="CareerAI home"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.25,
        borderRadius: 2,
        flexShrink: 0,
      }}
    >
      <Box
        aria-hidden
        sx={{
          width: 34,
          height: 34,
          borderRadius: "10px",
          background: "linear-gradient(140deg, #2447F0 0%, #4A63F6 60%, #7A5AF8 100%)",
          display: "grid",
          placeItems: "center",
          boxShadow: "0 6px 14px -8px rgba(36,71,240,0.7)",
        }}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M6 19V9.5L12 6l6 3.5V19"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="14" r="2.2" fill="#C9BCFF" />
        </svg>
      </Box>
      {!compact && (
        <Typography
          component="span"
          sx={{
            fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
            fontWeight: 800,
            fontSize: 19,
            letterSpacing: "-0.03em",
            color: light ? "#FFFFFF" : tokens.ink,
          }}
        >
          Career<span style={{ color: light ? "#A5B4FF" : tokens.primary }}>AI</span>
        </Typography>
      )}
    </Box>
  );
}
