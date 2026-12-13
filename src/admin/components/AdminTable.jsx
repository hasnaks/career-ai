import {
  Alert,
  Box,
  Button,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import { AlertCircle, RefreshCw } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import { tokens } from "../../theme";

export default function AdminTable({
  columns,
  rows = [],
  rowKey = "id",
  loading = false,
  error = null,
  onRetry,
  emptyTitle = "No records found",
  emptyDescription,
  emptyIcon,
  page = 0,
  rowsPerPage = 8,
  total,
  onPageChange,
  onRowsPerPageChange,
  onRowClick,
  minWidth = 720,
}) {
  const count = total ?? rows.length;

  if (error) {
    return (
      <Alert
        severity="error"
        icon={<AlertCircle size={18} />}
        action={
          onRetry ? (
            <Button color="inherit" size="small" onClick={onRetry} startIcon={<RefreshCw size={14} />}>
              Retry
            </Button>
          ) : null
        }
        sx={{ borderRadius: 3 }}
      >
        {error}
      </Alert>
    );
  }

  return (
    <Box
      sx={{
        border: `1px solid ${tokens.border}`,
        borderRadius: 3.5,
        bgcolor: "#fff",
        overflow: "hidden",
      }}
    >
      <TableContainer sx={{ maxWidth: "100%" }}>
        <Table size="medium" sx={{ minWidth }}>
          <TableHead>
            <TableRow sx={{ bgcolor: "#FAFBFE" }}>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  align={column.align ?? "left"}
                  sx={{ py: 1.5, fontSize: 11, whiteSpace: "nowrap" }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading &&
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {columns.map((column) => (
                    <TableCell key={column.key} sx={{ py: 1.9 }}>
                      <Skeleton variant="text" width={column.skeletonWidth ?? "70%"} height={20} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!loading &&
              rows.map((row) => (
                <TableRow
                  key={row[rowKey]}
                  hover
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  sx={{
                    cursor: onRowClick ? "pointer" : "default",
                    "&:last-child td": { borderBottom: 0 },
                  }}
                >
                  {columns.map((column) => (
                    <TableCell key={column.key} align={column.align ?? "left"} sx={{ py: 1.6 }}>
                      {column.render ? column.render(row) : row[column.key]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      {!loading && rows.length === 0 && (
        <Box sx={{ p: 2 }}>
          <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} compact />
        </Box>
      )}

      {!loading && count > 0 && onPageChange && (
        <TablePagination
          component="div"
          count={count}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, next) => onPageChange(next)}
          onRowsPerPageChange={(event) => {
            onRowsPerPageChange?.(Number(event.target.value));
            onPageChange(0);
          }}
          rowsPerPageOptions={[8, 16, 24]}
          sx={{
            borderTop: `1px solid ${tokens.border}`,
            "& .MuiTablePagination-toolbar": { minHeight: 52 },
            "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": { fontSize: 12.5 },
          }}
        />
      )}

      {!onPageChange && !loading && rows.length > 0 && (
        <Box sx={{ px: 2, py: 1.25, borderTop: `1px solid ${tokens.border}`, bgcolor: "#FAFBFE" }}>
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
            Showing {rows.length} of {count} records · sample data
          </Typography>
        </Box>
      )}
    </Box>
  );
}
