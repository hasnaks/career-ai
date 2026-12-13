import { useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AlertTriangle, MessageSquareText, Search, Star, ThumbsUp, Timer } from "lucide-react";
import { tokens } from "../../theme";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminTable from "../components/AdminTable";
import StatCard from "../components/StatCard";
import useAdminData from "../hooks/useAdminData";
import useAdminToast from "../components/AdminToast";
import { getFeedback, updateFeedbackStatus } from "../services/adminService";
import { formatDate } from "../../utils/matching";

const STATUS_STYLES = {
  Open: { bg: "#FFF7ED", color: "#9A5B12" },
  "In review": { bg: "#EEF1FE", color: "#1B36C4" },
  Resolved: { bg: "#ECFDF5", color: "#0B7252" },
};

const TYPE_STYLES = {
  Feedback: { bg: "#F2EFFE", color: "#5B3FD6" },
  Rating: { bg: "#EEF1FE", color: "#1B36C4" },
  Issue: { bg: "#FDF2F2", color: "#B33A3A" },
};

function StatusChip({ status }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Open;
  return (
    <Chip
      label={status}
      size="small"
      sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: style.bg, color: style.color }}
    />
  );
}

function TypeChip({ type }) {
  const style = TYPE_STYLES[type] ?? TYPE_STYLES.Feedback;
  return (
    <Chip
      label={type}
      size="small"
      sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: style.bg, color: style.color }}
    />
  );
}

function Stars({ rating, size = 13 }) {
  return (
    <Stack direction="row" spacing={0.25} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          color={value <= rating ? "#E0A458" : "#D8DEEB"}
          fill={value <= rating ? "#E0A458" : "none"}
        />
      ))}
    </Stack>
  );
}

export default function FeedbackReports() {
  const { data, loading, error, reload } = useAdminData(getFeedback, []);
  const { notify, toastElement } = useAdminToast();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [overrides, setOverrides] = useState({});
  const [selected, setSelected] = useState(null);

  const items = useMemo(
    () => (data?.items ?? []).map((item) => ({ ...item, status: overrides[item.id] ?? item.status })),
    [data, overrides]
  );
  const summary = data?.summary;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = type === "all" || item.type === type;
      const matchesStatus = status === "all" || item.status === status;
      const matchesTerm =
        !term || [item.student, item.message, item.category].join(" ").toLowerCase().includes(term);
      return matchesType && matchesStatus && matchesTerm;
    });
  }, [items, search, type, status]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const ratingCounts = useMemo(() => {
    const base = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    items.forEach((item) => {
      if (item.rating) base[item.rating] += 1;
    });
    return base;
  }, [items]);
  const maxRating = Math.max(1, ...Object.values(ratingCounts));

  const setItemStatus = async (item, nextStatus) => {
    try {
      await updateFeedbackStatus(item.id, { status: nextStatus });
      setOverrides((current) => ({ ...current, [item.id]: nextStatus }));
      setSelected((current) => (current?.id === item.id ? { ...current, status: nextStatus } : current));
      notify(`Report marked ${nextStatus.toLowerCase()}`, nextStatus === "Resolved" ? "success" : "info");
    } catch (error) {
      notify(error.message || "Could not update the report", "error");
    }
  };

  const columns = [
    {
      key: "student",
      label: "Student",
      skeletonWidth: "70%",
      render: (row) => (
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Avatar sx={{ width: 30, height: 30, bgcolor: "#EEF1FE", color: tokens.primary, fontSize: 11, fontWeight: 700 }}>
            {row.student
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#2C3A57" }} noWrap>
              {row.student}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }} noWrap>
              {row.category}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    { key: "type", label: "Type", render: (row) => <TypeChip type={row.type} /> },
    { key: "rating", label: "Rating", render: (row) => <Stars rating={row.rating} /> },
    {
      key: "message",
      label: "Message",
      render: (row) => (
        <Typography
          sx={{
            fontSize: 12.5,
            color: "#3E4C69",
            maxWidth: 320,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          title={row.message}
        >
          {row.message}
        </Typography>
      ),
    },
    {
      key: "date",
      label: "Date",
      render: (row) => (
        <Typography sx={{ fontSize: 12.5, whiteSpace: "nowrap" }}>{formatDate(row.date)}</Typography>
      ),
    },
    { key: "status", label: "Status", render: (row) => <StatusChip status={row.status} /> },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => (
        <Button size="small" sx={{ fontSize: 12.5 }} onClick={() => setSelected(row)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Feedback & reports"
        subtitle="Review student feedback, platform ratings and reported issues. Status changes update the real record."
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", xl: "repeat(4, minmax(0,1fr))" },
          gap: 2,
        }}
      >
        <StatCard
          label="Average rating"
          value={summary?.averageRating ?? "—"}
          helper="out of 5 stars"
          icon={Star}
          accent="#C2771E"
          loading={loading}
        />
        <StatCard
          label="Feedback received"
          value={summary?.totalFeedback ?? 0}
          helper="All-time entries"
          icon={MessageSquareText}
          loading={loading}
        />
        <StatCard
          label="Open issues"
          value={summary?.openIssues ?? 0}
          helper="Awaiting triage"
          icon={AlertTriangle}
          accent="#D64545"
          loading={loading}
        />
        <StatCard
          label="Resolved issues"
          value={summary?.resolvedIssues ?? 0}
          helper="Closed this quarter"
          icon={ThumbsUp}
          accent="#0F8A63"
          loading={loading}
        />
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) minmax(0, 1.9fr)" }, gap: 3 }}>
        <Box sx={{ bgcolor: "#fff", border: `1px solid ${tokens.border}`, borderRadius: 3.5, p: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <Timer size={16} color={tokens.violet} />
            <Typography sx={{ fontSize: 14.5, fontWeight: 600 }}>Rating breakdown</Typography>
          </Stack>
          <Stack spacing={1.25}>
            {[5, 4, 3, 2, 1].map((stars) => (
              <Stack key={stars} direction="row" spacing={1.25} alignItems="center">
                <Typography sx={{ fontSize: 12, width: 30, color: tokens.textMuted }}>{stars}★</Typography>
                <Box sx={{ flexGrow: 1, height: 7, borderRadius: 99, bgcolor: "#EDF0F7", overflow: "hidden" }}>
                  <Box
                    sx={{
                      height: "100%",
                      width: `${Math.round((ratingCounts[stars] / maxRating) * 100)}%`,
                      bgcolor: stars >= 4 ? tokens.success : stars === 3 ? "#E0A458" : "#D64545",
                      borderRadius: 99,
                      opacity: 0.85,
                    }}
                  />
                </Box>
                <Typography sx={{ fontSize: 11.5, color: tokens.textMuted, width: 22, textAlign: "right" }}>
                  {ratingCounts[stars]}
                </Typography>
              </Stack>
            ))}
          </Stack>
          <Typography sx={{ fontSize: 11.5, color: "#8A97B5", mt: 2.25 }}>
            Distribution of ratings shown in this page's sample set.
          </Typography>
        </Box>

        <Stack spacing={2}>
          <Box
            sx={{
              bgcolor: "#fff",
              border: `1px solid ${tokens.border}`,
              borderRadius: 3.5,
              p: { xs: 2, sm: 2.5 },
            }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
              <TextField
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(0);
                }}
                placeholder="Search student, message or category"
                size="small"
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={16} color="#8A97B5" />
                    </InputAdornment>
                  ),
                }}
                inputProps={{ "aria-label": "Search feedback" }}
              />
              <TextField
                select
                size="small"
                label="Type"
                value={type}
                onChange={(event) => {
                  setType(event.target.value);
                  setPage(0);
                }}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="all">All types</MenuItem>
                <MenuItem value="Feedback">Feedback</MenuItem>
                <MenuItem value="Rating">Rating</MenuItem>
                <MenuItem value="Issue">Issue</MenuItem>
              </TextField>
              <TextField
                select
                size="small"
                label="Status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(0);
                }}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="all">All statuses</MenuItem>
                <MenuItem value="Open">Open</MenuItem>
                <MenuItem value="In review">In review</MenuItem>
                <MenuItem value="Resolved">Resolved</MenuItem>
              </TextField>
            </Stack>
          </Box>

          <AdminTable
            columns={columns}
            rows={paged}
            total={filtered.length}
            loading={loading}
            error={error}
            onRetry={reload}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={(value) => {
              setRowsPerPage(value);
              setPage(0);
            }}
            emptyTitle="No feedback matches your filters"
            emptyDescription="Try another search term, type or status."
            emptyIcon={<MessageSquareText size={20} />}
            minWidth={880}
          />
        </Stack>
      </Box>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        {selected && (
          <>
            <DialogTitle sx={{ pb: 1.5 }}>
              <Stack direction="row" spacing={1.25} alignItems="center">
                <Typography sx={{ fontSize: 17, fontWeight: 700, flexGrow: 1 }}>
                  {selected.type} from {selected.student}
                </Typography>
                <StatusChip status={selected.status} />
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <Stars rating={selected.rating} size={16} />
                <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
                  {selected.rating}/5 · {selected.category} · {formatDate(selected.date)}
                </Typography>
              </Stack>
              <Typography sx={{ fontSize: 14, color: "#3E4C69", lineHeight: 1.8 }}>{selected.message}</Typography>
              <Box
                sx={{
                  mt: 2.5,
                  p: 1.75,
                  borderRadius: 2.5,
                  bgcolor: "#FBFCFE",
                  border: `1px solid ${tokens.border}`,
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: tokens.textMuted, lineHeight: 1.65 }}>
Status changes are saved to the database. Replying to a student is not supported yet.
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setSelected(null)}>Close</Button>
              {selected.status !== "Resolved" ? (
                <>
                  <Button onClick={() => setItemStatus(selected, "In review")} sx={{ color: tokens.primary }}>
                    Mark in review
                  </Button>
                  <Button variant="contained" onClick={() => setItemStatus(selected, "Resolved")}>
                    Mark resolved
                  </Button>
                </>
              ) : (
                <Button variant="outlined" onClick={() => setItemStatus(selected, "Open")}>
                  Reopen
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {toastElement}
    </Stack>
  );
}
