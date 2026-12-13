import { Box, Typography } from "@mui/material";
import { RadialBar, RadialBarChart, PolarAngleAxis } from "recharts";
import { tokens } from "../theme";

export default function ScoreRing({ value = 0, size = 168, label, caption, color = tokens.primary }) {
  const data = [{ name: "score", value: Math.max(0, Math.min(100, value)) }];

  return (
    <Box sx={{ position: "relative", width: size, height: size, mx: "auto", flexShrink: 0 }}>
      <RadialBarChart
        width={size}
        height={size}
        innerRadius="76%"
        outerRadius="100%"
        data={data}
        startAngle={90}
        endAngle={-270}
        barSize={10}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
        <RadialBar
          dataKey="value"
          cornerRadius={8}
          fill={color}
          background={{ fill: "#EDF0F7" }}
          isAnimationActive
          animationDuration={800}
        />
      </RadialBarChart>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <Typography
          sx={{
            fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
            fontSize: size * 0.23,
            fontWeight: 800,
            lineHeight: 1,
            color: tokens.ink,
            letterSpacing: "-0.04em",
          }}
        >
          {Math.round(value)}
          <Typography component="span" sx={{ fontSize: size * 0.1, fontWeight: 600, color: tokens.textMuted }}>
            /100
          </Typography>
        </Typography>
        {label && (
          <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: tokens.textMuted, mt: 0.75 }}>
            {label}
          </Typography>
        )}
        {caption && (
          <Typography sx={{ fontSize: 11, color: tokens.textMuted, opacity: 0.85, mt: 0.25 }}>
            {caption}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
