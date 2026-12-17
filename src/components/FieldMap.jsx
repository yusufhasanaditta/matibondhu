import { useState } from 'react'
import { MapContainer, Marker, Polygon, TileLayer, Tooltip, Circle } from 'react-leaflet'
import L from 'leaflet'
import { useLang } from '../context/AppContext'
import { fields as allFields } from '../data/mock'

const TILES = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Imagery © Esri',
  },
  map: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap',
  },
}

const pin = (color = '#17773F') =>
  L.divIcon({
    className: 'mb-pin',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: `<svg viewBox="0 0 34 42" width="34" height="42"><path d="M17 41s14-13.2 14-24A14 14 0 003 17c0 10.8 14 24 14 24z" fill="#fff"/><path d="M17 38s11.5-11 11.5-21a11.5 11.5 0 10-23 0c0 10 11.5 21 11.5 21z" fill="${color}"/><circle cx="17" cy="16.5" r="4.6" fill="#fff"/></svg>`,
  })

const center = (poly) => [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length]

/**
 * Real satellite map with field polygons.
 * `alertZone` draws a flood-risk circle (Alerts page).
 */
export default function FieldMap({ fields = allFields, height = 'h-64', selected, onSelect, alertZone, showToggle = true, zoom = 17, className = '' }) {
  const { t, n } = useLang()
  const [layer, setLayer] = useState('satellite')
  const bounds = L.latLngBounds(fields.flatMap((f) => f.polygon)).pad(0.15)

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-line ${height} ${className}`}>
      <MapContainer bounds={bounds} maxZoom={zoom + 1} scrollWheelZoom={false} className="w-full h-full" attributionControl>
        <TileLayer key={layer} url={TILES[layer].url} attribution={TILES[layer].attribution} maxZoom={19} />
        {fields.map((f) => {
          const active = selected ? selected === f.id : true
          return (
            <Polygon
              key={f.id}
              positions={f.polygon}
              eventHandlers={{ click: () => onSelect?.(f.id) }}
              pathOptions={{ color: active ? '#ffffff' : f.color, weight: active ? 3 : 2, fillColor: f.color, fillOpacity: active ? 0.35 : 0.18 }}
            >
              <Tooltip direction="top" sticky>
                <strong>{t(f.name)}</strong> · {t(f.crop)} · {n(f.area)} {t('বিঘা', 'bigha')}
              </Tooltip>
            </Polygon>
          )
        })}
        {fields.map((f) => (
          <Marker key={`m-${f.id}`} position={center(f.polygon)} icon={pin(f.status === 'watch' ? '#F59E0B' : '#17773F')} eventHandlers={{ click: () => onSelect?.(f.id) }}>
            <Tooltip direction="right" offset={[12, -22]} permanent={fields.length > 1} className="!rounded-lg !border-0 !shadow-md !px-2 !py-1 !text-[11px] !font-semibold">
              {t(f.name)} · {t(f.crop)}
            </Tooltip>
          </Marker>
        ))}
        {alertZone && (
          <Circle center={alertZone.center} radius={alertZone.radius} pathOptions={{ color: '#ef4444', weight: 2, fillColor: '#ef4444', fillOpacity: 0.22, dashArray: '6 6' }} />
        )}
      </MapContainer>
      {showToggle && (
        <div className="absolute left-3 bottom-3 z-[500] flex rounded-lg overflow-hidden shadow-md text-xs font-semibold">
          {[
            ['satellite', t('স্যাটেলাইট', 'Satellite')],
            ['map', t('মানচিত্র', 'Map')],
          ].map(([k, label]) => (
            <button key={k} onClick={() => setLayer(k)} className={`px-3 py-1.5 ${layer === k ? 'bg-slate-800 text-white' : 'bg-white/90 text-slate-700 hover:bg-white'}`}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
