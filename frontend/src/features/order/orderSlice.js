import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchUserOrders = createAsyncThunk("order/fetchUserOrders", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/order");
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchOrderById = createAsyncThunk("order/fetchOrderById", async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/order/${id}`);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const createOrder = createAsyncThunk("order/createOrder", async (deliveryAddress, { rejectWithValue }) => {
  try {
    const res = await api.post("/order/create-order", { deliveryAddress });
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const cancelOrder = createAsyncThunk("order/cancelOrder", async (orderId, { rejectWithValue }) => {
  try {
    const res = await api.put(`/order/${orderId}/cancel`);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const orderSlice = createSlice({
  name: "order",
  initialState: { orders: [], currentOrder: null, loading: false, error: null },
  reducers: {
    setCurrentOrder: (state, action) => { state.currentOrder = action.payload; },
    updateOrderStatusLocal: (state, action) => {
      const { orderId, status } = action.payload;
      if (state.currentOrder?._id === orderId) state.currentOrder.status = status;
      const idx = state.orders.findIndex(o => o._id === orderId);
      if (idx !== -1) state.orders[idx].status = status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchUserOrders.fulfilled, (state, action) => { state.loading = false; state.orders = action.payload; })
      .addCase(fetchUserOrders.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchOrderById.fulfilled, (state, action) => { state.currentOrder = action.payload; })
      .addCase(createOrder.pending, (state) => { state.loading = true; })
      .addCase(createOrder.fulfilled, (state, action) => { state.loading = false; state.currentOrder = action.payload; })
      .addCase(createOrder.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(o => o._id === action.payload._id);
        if (idx !== -1) state.orders[idx] = action.payload;
      });
  },
});

export const { setCurrentOrder, updateOrderStatusLocal } = orderSlice.actions;
export default orderSlice.reducer;
