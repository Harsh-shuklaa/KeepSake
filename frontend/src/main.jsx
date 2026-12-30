import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { FeedbackProvider } from './context/FeedbackContext.jsx'
import { PlansProvider } from './context/PlansContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FeedbackProvider>
      <PlansProvider>
        <App />
      </PlansProvider>
    </FeedbackProvider>
  </React.StrictMode>,
)
