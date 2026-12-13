import { Box, Chip, IconButton, LinearProgress, Stack, Tooltip, Typography } from "@mui/material";
import { Check, Plus, X } from "lucide-react";
import { tokens } from "../theme";

const tone = {
  matched: { bg: "#ECFDF5", border: "#C7EFE0", text: "#0B7252" },
  missing: { bg: "#FFF7ED", border: "#F6E0C6", text: "#9A5B12" },
  neutral: { bg: tokens.primarySoft, border: "#DCE3FD", text: tokens.primaryDark },
};

export default function SkillCard({
  skill,
  variant = "neutral",
  onRemove,
  onAdd,
  showLevel = true,
  compact = false,
}) {
  const name = typeof skill === "string" ? skill : skill.name;
  const level = typeof skill === "string" ? null : skill.level;
  const palette = tone[variant] ?? tone.neutral;

  return (
    <Box
      sx={{
        border: `1px solid ${palette.border}`,
        bgcolor: palette.bg,
        borderRadius: 2.5,
        px: compact ? 1.25 : 1.75,
        py: compact ? 1 : 1.25,
        minWidth: 0,
        transition: "transform 140ms ease, box-shadow 140ms ease",
        "&:hover": { transform: "translateY(-1px)", boxShadow: "0 6px 16px -12px rgba(15,27,51,0.35)" },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.75}>
        {variant === "matched" && <Check size={14} color={palette.text} strokeWidth={2.5} />}
        <Typography
          sx={{
            fontSize: 13.5,
            fontWeight: 600,
            color: palette.text,
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
            flexGrow: 1,
          }}
        >
          {name}
        </Typography>
        {level != null && showLevel && (
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: palette.text, opacity: 0.85 }}>
            {level}%
          </Typography>
        )}
        {onRemove && (
          <Tooltip title={`Remove ${name}`}>
            <IconButton
              size="small"
              onClick={() => onRemove(name)}
              aria-label={`Remove ${name}`}
              sx={{ p: 0.25, color: palette.text, opacity: 0.7, "&:hover": { opacity: 1 } }}
            >
              <X size={13} />
            </IconButton>
          </Tooltip>
        )}
        {onAdd && (
          <Tooltip title={`Add ${name}`}>
            <IconButton
              size="small"
              onClick={() => onAdd(name)}
              aria-label={`Add ${name}`}
              sx={{ p: 0.25, color: palette.text }}
            >
              <Plus size={14} />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
      {level != null && showLevel && (
        <LinearProgress
          variant="determinate"
          value={level}
          sx={{
            mt: 0.9,
            height: 4,
            bgcolor: "rgba(15,27,51,0.07)",
            "& .MuiLinearProgress-bar": { bgcolor: palette.text, opacity: 0.7 },
          }}
        />
      )}
    </Box>
  );
}

export function SkillChip({ name, variant = "neutral" }) {
  const palette = tone[variant] ?? tone.neutral;
  return (
    <Chip
      label={name}
      size="small"
      sx={{
        bgcolor: palette.bg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
        fontWeight: 500,
        fontSize: 12,
        height: 26,
      }}
    />
  );
}
