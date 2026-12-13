import { Box, Typography } from "@mui/material";
import { tokens } from "../theme";

export default function EmptyState({ icon, title, description, action, compact = false }) {
  return (
    <Box
      sx={{
        textAlign: "center",
        py: compact ? 4 : 7,
        px: 3,
        border: `1px dashed ${tokens.border}`,
        borderRadius: 3,
        bgcolor: "#FBFCFE",
      }}
    >
      {icon && (
        <Box
          aria-hidden
          sx={{
            width: 48,
            height: 48,
            borderRadius: "14px",
            bgcolor: "#F0F3FB",
            color: "#8A97B5",
            display: "grid",
            placeItems: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          {icon}
        </Box>
      )}
      <Typography variant="subtitle1" sx={{ color: tokens.ink, mb: 0.5 }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" sx={{ color: tokens.textMuted, maxWidth: 380, mx: "auto" }}>
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Box>
  );
}
