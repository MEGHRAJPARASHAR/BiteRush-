import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchCart = createAsyncThunk("cart/fetchCart", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/cart");
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const addToCart = createAsyncThunk("cart/addToCart", async ({ itemId, quantity = 1 }, { rejectWithValue }) => {
  try {
    const res = await api.post("/cart/create-cart", { itemId, quantity });
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateCartItem = createAsyncThunk("cart/updateCartItem", async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const res = await api.put("/cart/update-cart", { itemId, quantity });
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const removeCartItem = createAsyncThunk("cart/removeCartItem", async (itemId, { rejectWithValue }) => {
  try {
    const res = await api.delete(`/cart/delete-item/${itemId}`);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const clearCart = createAsyncThunk("cart/clearCart", async (_, { rejectWithValue }) => {
  try {
    await api.delete("/cart/delete-cart");
    return null;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const cartSlice = createSlice({
  name: "cart",
  initialState: { cart: null, loading: false, error: null },
  reducers: {
    clearCartLocal: (state) => { state.cart = null; },
  },
  extraReducers: (builder) => {
    const setLoading = (state) => { state.loading = true; state.error = null; };
    const setError = (state, action) => { state.loading = false; state.error = action.payload; };
    const setCart = (state, action) => { state.loading = false; state.cart = action.payload; };

    builder
      .addCase(fetchCart.pending, setLoading).addCase(fetchCart.fulfilled, setCart).addCase(fetchCart.rejected, setError)
      .addCase(addToCart.pending, setLoading).addCase(addToCart.fulfilled, setCart).addCase(addToCart.rejected, setError)
      .addCase(updateCartItem.pending, setLoading).addCase(updateCartItem.fulfilled, setCart).addCase(updateCartItem.rejected, setError)
      .addCase(removeCartItem.pending, setLoading).addCase(removeCartItem.fulfilled, setCart).addCase(removeCartItem.rejected, setError)
      .addCase(clearCart.fulfilled, (state) => { state.cart = null; state.loading = false; });
  },
});

export const { clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;
