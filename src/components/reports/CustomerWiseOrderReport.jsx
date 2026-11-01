import React, { useEffect, useState } from "react";
import { fetchCustomerWiseOrders } from "../../api/reports.api";
import { downloadCsv } from "../../lib/exportCsv";
import Pagination from "../../common/Pagination";
import {
  FiSearch,
  FiRefreshCw,
  FiDownload,
  FiUser,
  FiPhone,
  FiChevronDown,
  FiChevronUp,
  FiShoppingBag,
  FiCalendar,
  FiX,
} from "react-icons/fi";

// Local-time YYYY-MM-DD (avoids the UTC shift you get with toISOString)
const toInputDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const EXPORT_HEADERS = [
  "Order Number",
  "Customer Name",
  "Customer Phone",
  "Shipping Address",
  "Status",
  "Total Amount (৳)",
  "Actual Amount (৳)",
  "Items Count",
  "Items Breakdown",
  "Order Date",
];

export default function CustomerWiseOrderReport() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const buildParams = (extra = {}) => ({
    search: searchQuery,
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
    ...extra,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchCustomerWiseOrders(buildParams({ page, limit }));
      if (res.success) {
        setOrders(res.data || []);
        setMeta(res.meta || null);
      }
    } catch (err) {
      console.error("Failed to load customer order report:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, searchQuery, startDate, endDate]);

  const toggleExpand = (id) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  //   console.log(orders);
  // ---------- Date filter handlers ----------
  const handleStartChange = (value) => {
    setStartDate(value);
    // keep the range valid: if start moves past end, pull end along
    if (endDate && value && value > endDate) setEndDate(value);
    setPage(1);
  };

  const handleEndChange = (value) => {
    setEndDate(value);
    if (startDate && value && value < startDate) setStartDate(value);
    setPage(1);
  };

  const applyPreset = (preset) => {
    const today = new Date();
    let from = new Date(today);
    const to = new Date(today);

    if (preset === "today") {
      // from = to = today
    } else if (preset === "yesterday") {
      from.setDate(today.getDate() - 1);
      to.setDate(today.getDate() - 1);
    } else if (preset === "7d") {
      from.setDate(today.getDate() - 6);
    } else if (preset === "30d") {
      from.setDate(today.getDate() - 29);
    } else if (preset === "month") {
      from = new Date(today.getFullYear(), today.getMonth(), 1);
    }

    setStartDate(toInputDate(from));
    setEndDate(toInputDate(to));
    setPage(1);
  };

  const clearDates = () => {
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const hasDateFilter = Boolean(startDate || endDate);

  // ---------- Export ----------
  const mapOrdersToRows = (list) =>
    list.map((o) => ({
      "Order Number": o.orderNumber,
      "Order Date": new Date(o.createdAt).toLocaleDateString(),
      "Customer Name": o.customerName,
      "Customer Phone": o.customerPhone,
      "Shipping Address": o.shippingAddress || "N/A",
      Status: o.status,
      "Total Amount (৳)": o.totalAmount,
      "Actual Amount (৳)": o.actualReceivedAmount,
      "Items Count": o.items?.length || 0,
      "Items Breakdown":
        o.items?.map((i) => `${i.title} (x${i.quantity})`).join("; ") || "",
    }));

  const buildFileName = () => {
    const range = hasDateFilter
      ? `_${startDate || "start"}_to_${endDate || "today"}`
      : "";
    return `Customer_Order_Report${range}.csv`;
  };

  // Exports ALL records matching the current search + date range
  // (not just the visible page).
  const handleExportCsv = async () => {
    try {
      setExporting(true);

      const total = meta?.total ?? meta?.totalItems ?? 0;
      const res = await fetchCustomerWiseOrders(
        buildParams({ page: 1, limit: Math.max(total, 10000) }),
      );

      const data = res?.success ? res.data || [] : orders; // fall back to current page
      if (!data.length) return;

      downloadCsv(mapOrdersToRows(data), EXPORT_HEADERS, buildFileName());
    } catch (err) {
      console.error("Failed to export customer order report:", err);
      // fall back to the rows currently on screen
      if (orders.length) {
        downloadCsv(mapOrdersToRows(orders), EXPORT_HEADERS, buildFileName());
      }
    } finally {
      setExporting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "CANCELLED":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "SHIPPED":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "PROCESSING":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const presetBtn =
    "px-2.5 py-1 text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors";

  const dateInput =
    "bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300";

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative max-w-xs w-full">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by customer name or phone..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              disabled={!orders.length || exporting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50"
            >
              <FiDownload
                className={`w-3.5 h-3.5 ${exporting ? "animate-pulse" : ""}`}
              />
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
            <button
              onClick={loadData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              <FiRefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />{" "}
              Refresh
            </button>
          </div>
        </div>

        {/* Date range filter */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <FiCalendar className="w-3.5 h-3.5 text-slate-400" />
            <label className="flex items-center gap-1.5 text-[11px] text-slate-500">
              From
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(e) => handleStartChange(e.target.value)}
                className={dateInput}
              />
            </label>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-500">
              To
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => handleEndChange(e.target.value)}
                className={dateInput}
              />
            </label>
            {hasDateFilter && (
              <button
                onClick={clearDates}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <FiX className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button onClick={() => applyPreset("today")} className={presetBtn}>
              Today
            </button>
            <button
              onClick={() => applyPreset("yesterday")}
              className={presetBtn}
            >
              Yesterday
            </button>
            <button onClick={() => applyPreset("7d")} className={presetBtn}>
              Last 7 days
            </button>
            <button onClick={() => applyPreset("30d")} className={presetBtn}>
              Last 30 days
            </button>
            <button onClick={() => applyPreset("month")} className={presetBtn}>
              This month
            </button>
          </div>
        </div>
      </div>

      {/* Customer Orders Table */}
      <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider text-[10px] font-semibold">
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4 text-center">Date</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right font-bold text-slate-900">
                  Total (৳)
                </th>
                <th className="py-3 px-4 text-center font-bold text-slate-900">
                  Actual Amount (৳)
                </th>
                <th className="py-3 px-4 text-center">Items</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    <span className="loading loading-spinner loading-sm"></span>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    No customer orders found matching criteria.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  return (
                    <React.Fragment key={order.id}>
                      <tr className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-mono font-semibold text-blue-600">
                          #{order.orderNumber}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <FiUser className="w-3.5 h-3.5 text-slate-400" />
                            {order.customerName}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 font-mono">
                            <FiPhone className="w-3 h-3 text-slate-400" />
                            {order.customerPhone}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadge(
                              order.status,
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          ৳{Number(order.totalAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                          ৳
                          {Number(
                            order.actualReceivedAmount || 0,
                          ).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => toggleExpand(order.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            <FiShoppingBag className="w-3 h-3 text-slate-500" />
                            {order.items?.length || 0} items
                            {isExpanded ? (
                              <FiChevronUp className="w-3 h-3" />
                            ) : (
                              <FiChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Order Items Row */}
                      {isExpanded && (
                        <tr className="bg-slate-50/80">
                          <td
                            colSpan="6"
                            className="p-4 border-t border-b border-slate-200/60"
                          >
                            <div className="bg-white rounded-xl p-3 border border-slate-200 text-xs space-y-2 max-w-2xl">
                              <p className="font-semibold text-slate-700 border-b border-slate-100 pb-1.5">
                                📦 Item Breakdown for #{order.orderNumber}
                              </p>
                              <div className="divide-y divide-slate-100">
                                {order.items?.map((item, idx) => (
                                  <div
                                    key={idx}
                                    className="flex justify-between items-center py-1.5 text-slate-600"
                                  >
                                    <span>
                                      {item.title}{" "}
                                      <strong className="text-slate-900">
                                        x{item.quantity}
                                      </strong>
                                    </span>
                                    <span className="font-mono text-slate-800 font-medium">
                                      ৳
                                      {Number(
                                        item.unitPrice || 0,
                                      ).toLocaleString()}{" "}
                                      / unit
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {order.shippingAddress && (
                                <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                                  <strong>Shipping Address:</strong>{" "}
                                  {order.shippingAddress}
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 pb-4">
          <Pagination
            meta={meta}
            onPageChange={setPage}
            onLimitChange={(l) => {
              setLimit(l);
              setPage(1);
            }}
          />
        </div>
      </div>
    </div>
  );
}
