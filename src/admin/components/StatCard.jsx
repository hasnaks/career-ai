import { Box, Skeleton, Stack, Typography } from "@mui/material";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Compass,
  FileText,
  Users,
} from "lucide-react";
import { tokens } from "../../theme";

const ICONS = {
  users: Users,
  activity: Activity,
  file: FileText,
  compass: Compass,
};

export default function StatCard({
  label,
  value,
  delta,
  helper,
  trend = "up",
  icon,
  accent = tokens.primary,
  loading = false,
}) {
  const Icon = typeof icon === "string" ? ICONS[icon] ?? Users : icon ?? Users;
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  const trendColor = trend === "down" ? tokens.danger : tokens.success;

  return (
    <Box
      sx={{
        bgcolor: "#fff",
        border: `1px solid ${tokens.border}`,
        borderRadius: 3.5,
        p: 2.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        minWidth: 0,
        transition: "border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease",
        "&:hover": {
          borderColor: "#D5DDF0",
          boxShadow: "0 16px 32px -28px rgba(15,27,51,0.55)",
          transform: "translateY(-1px)",
        },
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, fontWeight: 500 }} noWrap>
          {label}
        </Typography>
        <Box
          aria-hidden
          sx={{
            width: 32,
            height: 32,
            borderRadius: "10px",
            bgcolor: `${accent}12`,
            color: accent,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={16} />
        </Box>
      </Stack>

      {loading ? (
        <Skeleton variant="text" width="55%" height={38} />
      ) : (
        <Typography
          sx={{
            fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
            fontSize: { xs: 24, sm: 27 },
            fontWeight: 800,
            letterSpacing: "-0.035em",
            lineHeight: 1.05,
            color: tokens.ink,
          }}
        >
          {typeof value === "number" ? value.toLocaleString("en-IN") : value}
        </Typography>
      )}

      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minHeight: 18 }}>
        {delta && !loading && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.25}
            sx={{ color: trendColor, fontWeight: 600, fontSize: 11.5 }}
          >
            <TrendIcon size={13} />
            {delta}
          </Stack>
        )}
        {helper && (
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }} noWrap>
            {loading ? "" : helper}
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
