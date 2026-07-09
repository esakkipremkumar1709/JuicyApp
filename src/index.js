import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Polyfill for process and global objects (required by socket.io and simple-peer)
if (typeof window !== 'undefined') {
  if (!window.process) {
    window.process = {
      env: {
        NODE_ENV: 'development'
      }
    };
  }
  if (!window.global) {
    window.global = window;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
