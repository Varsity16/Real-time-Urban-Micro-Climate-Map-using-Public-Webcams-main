import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";
import L from "leaflet";

// Default Leaflet marker icons
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
// Google Maps–style Blue Pin
const DefaultIcon = L.divIcon({
  className: "gmap-pin gmap-pin-blue",
  iconSize: [32, 48],
  iconAnchor: [16, 48],
});

// Yellow Pin (Sun)
const YellowIcon = L.divIcon({
  className: "gmap-pin gmap-pin-yellow",
  iconSize: [32, 48],
  iconAnchor: [16, 48],
});

// Black Pin (Shadow)
const BlackIcon = L.divIcon({
  className: "gmap-pin gmap-pin-black",
  iconSize: [32, 48],
  iconAnchor: [16, 48],
});



// Initial Data
const INITIAL_WEBCAMS = [
  {
    id: "cam_01",
    name: "City Center Plaza",
    lat: 40.7128,
    lng: -74.006,
    url: "https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg"
  },
  {
    id: "cam_02",
    name: "Central Park West",
    lat: 40.785091,
    lng: -73.968285,
    url: "https://images.pexels.com/photos/258447/pexels-photo-258447.jpeg"
  }
];

function App() {
  const [webcams, setWebcams] = useState(INITIAL_WEBCAMS);
  const [status, setStatus] = useState("Connecting...");
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8000/ws");

    ws.current.onopen = () => setStatus("Connected");

    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "update") {
        setWebcams((prev) => {
          const updated = [...prev];
          message.data.forEach((cam) => {
            const index = updated.findIndex((x) => x.id === cam.id);
            if (index !== -1) updated[index] = { ...updated[index], ...cam };
            else updated.push(cam);
          });
          return updated;
        });
      }
    };

    ws.current.onclose = () => setStatus("Disconnected");

    return () => ws.current && ws.current.close();
  }, []);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Urban Micro-Climate Map</h1>
        <p>
          Real-time analysis of public webcams |{" "}
          <span
            className={
              status === "Connected" ? "status-connected" : "status-disconnected"
            }
          >
            {status}
          </span>
        </p>
      </header>

      <div className="map-container">
        <MapContainer
          center={[40.75, -73.98]}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution="© OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {webcams.map((cam) => (
            <Marker
              key={cam.id}
              position={[cam.lat, cam.lng]}
              icon={
                cam.id === "cam_01"
                  ? YellowIcon // City Center Plaza → Yellow
                  : cam.id === "cam_02"
                  ? BlackIcon // Central Park West → Black
                  : DefaultIcon
              }
            >
             <Popup>
  <div className="popup-content">
    <h3>{cam.name}</h3>

    {/* Image */}
    <img
      src={cam.url}
      alt={cam.name}
      style={{ width: "100%", borderRadius: "4px" }}
    />

    {/* Custom label under image */}
    <p className="popup-label">
      {cam.id === "cam_01" ? "Sun" : cam.id === "cam_02" ? "Shadow" : ""}
    </p>

    {/* Stats */}
    <div className="stats">
      {cam.sun_exposure !== undefined && (
        <p><strong>Sun Exposure:</strong> {Math.round(cam.sun_exposure * 100)}%</p>
      )}
      {cam.shadow_exposure !== undefined && (
        <p><strong>Shadow:</strong> {Math.round(cam.shadow_exposure * 100)}%</p>
      )}
      {cam.wetness_probability !== undefined && (
        <p><strong>Wetness Prob:</strong> {Math.round(cam.wetness_probability * 100)}%</p>
      )}
    </div>
  </div>
</Popup>

             
            </Marker>
          ))}
        </MapContainer>

        <Legend />
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="legend">
      <h4>Legend</h4>
      <div className="legend-item">
        <span className="dot sun"></span> Sun
      </div>
      <div className="legend-item">
        <span className="dot shadow"></span> Shadow
      </div>
      <div className="legend-item">
        <span className="dot wet"></span> Wet
      </div>
    </div>
  );
}

export default App;
