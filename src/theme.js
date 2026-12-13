import { createTheme } from "@mui/material/styles";

export const tokens = {
  navy: "#0B1930",
  navySoft: "#132542",
  ink: "#0F1B33",
  textMuted: "#5A6685",
  primary: "#2447F0",
  primaryDark: "#1B36C4",
  primarySoft: "#EEF1FE",
  violet: "#7A5AF8",
  violetSoft: "#F2EFFE",
  background: "#F6F7FB",
  surface: "#FFFFFF",
  border: "#E7EAF3",
  success: "#0F8A63",
  warning: "#B7791F",
  danger: "#D64545",
};

const display = '"Plus Jakarta Sans", "Inter", system-ui, sans-serif';
const body = '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: tokens.primary,
      dark: tokens.primaryDark,
      light: "#5B76F5",
      contrastText: "#FFFFFF",
    },
    secondary: { main: tokens.violet, contrastText: "#FFFFFF" },
    background: { default: tokens.background, paper: tokens.surface },
    text: { primary: tokens.ink, secondary: tokens.textMuted },
    divider: tokens.border,
    success: { main: tokens.success },
    warning: { main: tokens.warning },
    error: { main: tokens.danger },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: body,
    h1: { fontFamily: display, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.08 },
    h2: { fontFamily: display, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.15 },
    h3: { fontFamily: display, fontWeight: 700, letterSpacing: "-0.025em" },
    h4: { fontFamily: display, fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontFamily: display, fontWeight: 700, letterSpacing: "-0.015em" },
    h6: { fontFamily: display, fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600, letterSpacing: "0.01em" },
    button: { fontWeight: 600, textTransform: "none", letterSpacing: 0 },
    body1: { lineHeight: 1.65 },
    body2: { lineHeight: 1.6 },
    overline: { fontWeight: 700, letterSpacing: "0.14em", fontSize: 11 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: tokens.background },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 18, paddingBlock: 9, fontSize: 14 },
        containedPrimary: {
          boxShadow: "0 6px 16px -8px rgba(36, 71, 240, 0.55)",
          "&:hover": { boxShadow: "0 8px 22px -8px rgba(36, 71, 240, 0.6)" },
        },
        sizeLarge: { paddingInline: 24, paddingBlock: 13, fontSize: 15 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: 16 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { border: `1px solid ${tokens.border}`, boxShadow: "0 1px 2px rgba(15, 27, 51, 0.04)" },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "#FFFFFF",
          "& fieldset": { borderColor: tokens.border },
          "&:hover fieldset": { borderColor: "#C8D1E5" },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { fontSize: 12, borderRadius: 8, padding: "8px 10px" },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 99, height: 8, backgroundColor: "#EDF0F7" },
        bar: { borderRadius: 99 },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: tokens.border } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: tokens.border },
        head: { color: tokens.textMuted, fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.06em" },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 20 } },
    },
  },
});

export default theme;
