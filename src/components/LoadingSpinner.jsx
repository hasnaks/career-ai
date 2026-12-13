import { Box, CircularProgress, Skeleton, Stack, Typography } from "@mui/material";
import { tokens } from "../theme";

export default function LoadingSpinner({ label = "Loading", py = 6, size = 30 }) {
  return (
    <Stack alignItems="center" justifyContent="center" spacing={1.75} sx={{ py }}>
      <CircularProgress size={size} thickness={4} sx={{ color: tokens.primary }} />
      <Typography variant="body2" sx={{ color: tokens.textMuted }}>
        {label}
      </Typography>
    </Stack>
  );
}

export function CardSkeleton({ height = 150 }) {
  return (
    <Box sx={{ border: `1px solid ${tokens.border}`, borderRadius: 4, p: 2.5, bgcolor: "#fff" }}>
      <Skeleton variant="text" width="40%" height={22} />
      <Skeleton variant="text" width="70%" height={16} sx={{ mt: 0.5 }} />
      <Skeleton variant="rounded" height={height} sx={{ mt: 2, borderRadius: 3 }} />
    </Box>
  );
}

export function PageSkeleton() {
  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Skeleton variant="rounded" height={110} sx={{ borderRadius: 4 }} />
      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" } }}>
        <CardSkeleton height={220} />
        <CardSkeleton height={220} />
      </Box>
    </Box>
  );
}
