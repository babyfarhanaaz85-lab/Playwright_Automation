import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { loadConfig } from './config';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);

loadConfig()
  .then(() =>
    root.render(
      <React.StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </React.StrictMode>,
    ),
  )
  .catch(() =>
    root.render(
      <p role="alert" className="page-error">
        The app is not configured. Add a config.json file (see config.example.json).
      </p>,
    ),
  );
