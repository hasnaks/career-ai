import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import { tokens } from "../theme";

export default function DashboardCard({
  title,
  subtitle,
  action,
  icon,
  children,
  sx,
  contentSx,
  noPadding = false,
}) {
  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 4,
        transition: "border-color 160ms ease, box-shadow 160ms ease",
        "&:hover": { borderColor: "#DCE2F0" },
        ...sx,
      }}
    >
      {(title || action) && (
        <Box
          sx={{
            px: { xs: 2.5, sm: 3 },
            pt: 2.5,
            pb: 1.5,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
            {icon && (
              <Box
                aria-hidden
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "10px",
                  bgcolor: tokens.primarySoft,
                  color: tokens.primary,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {icon}
              </Box>
            )}
            <Box sx={{ minWidth: 0 }}>
              {title && (
                <Typography variant="subtitle1" sx={{ fontSize: 15.5, color: tokens.ink }} noWrap>
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography variant="body2" sx={{ color: tokens.textMuted, fontSize: 13 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>
          {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Box>
      )}
      <CardContent
        sx={{
          px: { xs: 2.5, sm: 3 },
          pt: title ? 0.5 : 3,
          pb: noPadding ? "0 !important" : 3,
          flexGrow: 1,
          "&:last-child": { pb: noPadding ? 0 : 3 },
          ...contentSx,
        }}
      >
        {children}
      </CardContent>
    </Card>
  );
}
