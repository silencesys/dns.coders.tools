import { combineReducers } from '@reduxjs/toolkit';
import domainReducer from './domainSlice';
import checkReducer from './checkSlice';

const reducers = combineReducers({
    domains: domainReducer,
    checks: checkReducer,
})

export default reducers
