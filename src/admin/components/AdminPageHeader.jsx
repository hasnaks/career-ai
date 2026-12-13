import { Box, Chip, Stack, Typography } from "@mui/material";
import { tokens } from "../../theme";

export default function AdminPageHeader({ title, subtitle, note = "Sample data", actions }) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      alignItems={{ xs: "flex-start", sm: "center" }}
      justifyContent="space-between"
      spacing={2}
    >
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap" useFlexGap>
          <Typography variant="h4" sx={{ fontSize: { xs: 23, sm: 26 }, color: tokens.ink }}>
            {title}
          </Typography>
          {note && (
            <Chip
              label={note}
              size="small"
              sx={{
                height: 21,
                fontSize: 10.5,
                fontWeight: 700,
                bgcolor: tokens.violetSoft,
                color: "#5B3FD6",
                letterSpacing: "0.02em",
              }}
            />
          )}
        </Stack>
        {subtitle && (
          <Typography sx={{ fontSize: 14, color: tokens.textMuted, mt: 0.75, maxWidth: 760 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && (
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: "wrap" }} useFlexGap>
          {actions}
        </Stack>
      )}
    </Stack>
  );
}
