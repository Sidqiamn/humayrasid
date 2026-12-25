import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import LompatKeLangit from './LompatKeLangit.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LompatKeLangit />
  </StrictMode>,
)
