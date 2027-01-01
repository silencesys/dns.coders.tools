import { createSlice } from '@reduxjs/toolkit';

// Domains are identified by their name and record type
export const domainKey = ({ name, type }) => `${name}-${type}`

const findDomain = (state, payload) =>
  state.domains.findIndex(domain => domainKey(domain) === domainKey(payload))

export const domainSlice = createSlice({
  name: 'domain',
  initialState: {
    domains: [],
  },
  reducers: {
    add: (state, { payload }) => {
      // Redux Toolkit allows us to write "mutating" logic in reducers. It
      // doesn't actually mutate the state because it uses the Immer library,
      // which detects changes to a "draft state" and produces a brand new
      // immutable state based off those changes
      const index = findDomain(state, payload)
      if (index > -1) {
        state.domains[index] = payload
      } else {
        state.domains.unshift(payload)
      }
    },
    update: (state, { payload }) => {
      const index = findDomain(state, payload)
      if (index > -1) {
        state.domains[index].cloudflare = payload.cloudflare
      }
    },
    // Removes all domains in the given list
    remove: (state, { payload }) => {
      const removed = payload.map(domainKey)
      state.domains = state.domains.filter(domain => !removed.includes(domainKey(domain)))
    }
  },
});

export const { add, remove, update } = domainSlice.actions;

export default domainSlice.reducer;
