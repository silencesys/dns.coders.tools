import React from 'react'
import { createRoot } from 'react-dom/client'

// Store
import { Provider } from 'react-redux';
import store from './store/index';

// App
import App from './App'
import './assets/colors.css'
import './assets/main.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
)
