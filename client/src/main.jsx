import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from "react-router-dom"
import Header from './components/Header.jsx'
import { store, persistor } from './redux/store.js'   // make sure persistor is exported
import { Provider } from "react-redux"
import { PersistGate } from 'redux-persist/integration/react'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <BrowserRouter>
        <Header />
        <App />
      </BrowserRouter>
    </PersistGate>
  </Provider>,
)
