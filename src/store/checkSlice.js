import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { lookup } from '../utils/dns';
import { domainKey, remove, update } from './domainSlice';

export const checkDomain = createAsyncThunk('checks/checkDomain', async ({ name, type }, { dispatch }) => {
  const cloudflare = await lookup(name, type)
  dispatch(update({ name, type, cloudflare }))
  return Date.now()
})

// State of DNS lookups by domain key. It's valid only for the current visit, so
// unlike the domains it is not saved to localStorage.
export const checkSlice = createSlice({
  name: 'checks',
  initialState: {},
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(checkDomain.pending, (state, { meta }) => {
        state[domainKey(meta.arg)] = { pending: true }
      })
      .addCase(checkDomain.fulfilled, (state, { meta, payload }) => {
        const key = domainKey(meta.arg)
        // The domain could be removed in the meantime
        if (state[key]) state[key] = { updatedAt: payload }
      })
      .addCase(checkDomain.rejected, (state, { meta, error }) => {
        const key = domainKey(meta.arg)
        if (state[key]) state[key] = { error: error.message }
      })
      .addCase(remove, (state, { payload }) => {
        payload.forEach(domain => delete state[domainKey(domain)])
      })
  },
});

export default checkSlice.reducer;
