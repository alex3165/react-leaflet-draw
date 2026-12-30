import React from 'react'
import { createRoot } from 'react-dom/client'
import EditControlExample, { EditControlExampleType } from './edit-control'

const onChange: EditControlExampleType['onChange'] = (geojson) => {
  console.log('geojson changed', geojson)
}

const example = (
  <div>
    <h1>React-Leaflet-Draw example</h1>
    <EditControlExample onChange={onChange} />
  </div>
)

createRoot(document.getElementById('app')!).render(example)
