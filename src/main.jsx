import React from 'react';
import ReactDOM from 'react-dom/client';
import 'impact-ui/dist/styles/style.css';
import './proto.css';
import './app.css';
import App from './App.jsx';
import { AppProvider } from './store.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
