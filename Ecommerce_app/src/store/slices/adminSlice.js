import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { analyticsAPI } from "../../Services/adminAPI"; // ✅ Correct import

// ======================
// 🎯 Async Thunks
// ======================

// 📊 Fetch dashboard summary
export const fetchDashboardData = createAsyncThunk(
  "admin/fetchDashboardData",
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getDashboardData();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch dashboard data"
      );
    }
  }
);

// 📈 Fetch analytics (charts, metrics, top products, etc.)
export const fetchAnalytics = createAsyncThunk(
  "admin/fetchAnalytics",
  async (dateRange, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.getAnalytics(dateRange);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch analytics"
      );
    }
  }
);

// 🔄 Reset revenue stats
export const resetRevenue = createAsyncThunk(
  "admin/resetRevenue",
  async (_, { rejectWithValue }) => {
    try {
      const response = await analyticsAPI.resetRevenueData();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Could not reset revenue"
      );
    }
  }
);

// ======================
// ⚙️ Slice
// ======================
const adminSlice = createSlice({
  name: "admin",
  initialState: {
    dashboardData: null,
    analytics: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearDashboardData: (state) => {
      state.dashboardData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // 📊 Dashboard
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.dashboardData = action.payload.data;
        state.loading = false;
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 📈 Analytics
      .addCase(fetchAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.analytics = action.payload.data;
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 🔄 Reset Revenue
      .addCase(resetRevenue.pending, (state) => {
        state.loading = true;
      })
      .addCase(resetRevenue.fulfilled, (state) => {
        state.loading = false;
        if (state.dashboardData) {
          state.dashboardData.totalRevenue = 0;
          state.dashboardData.totalOrders = 0;
          state.dashboardData.recentOrders = [];
        }
      })
      .addCase(resetRevenue.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// ======================
// 🚀 Export
// ======================
export const { clearError, clearDashboardData } = adminSlice.actions;
export default adminSlice.reducer;
