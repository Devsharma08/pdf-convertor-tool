import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// import App from './App.jsx'
// import App from './pages/latestPdf.jsx'
// import App2 from './anotherWay.jsx'
// import GeneratePdfBlob from './pages/latestPdf.jsx'
// import App3 from './App3.jsx'
import App4 from './App4.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* <App /> */}
    {/* <App2 /> */}
    {/* <App3/> */}
    <App4/>
  </StrictMode>,
)
