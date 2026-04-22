import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiFilter, FiX, FiMapPin } from "react-icons/fi";
import {
  GoogleMap,
  useJsApiLoader,
  Marker,
  InfoWindow,
} from "@react-google-maps/api";
import Navbar from "../../components/Navbar";
import api from "../../api/axios";
import "./Map.css";

interface Station {
  stationId: number;
  stationName: string;
  stationAddress: string;
  latitude: number;
  longitude: number;
  openTime: string;
  closeTime: string;
}

const Map = () => {
  const navigate = useNavigate();
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: "AIzaSyCjTUvcqyq9KT41jeD5KWwjXtCTYRcmK0E",
  });

  const [mapCenter, setMapCenter] = useState({
    lat: 13.8367,
    lng: 100.6231,
  });
  const [mapZoom, setMapZoom] = useState(12);

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const res = await api.get("/stations");
        setStations(res.data.stations || []);
      } catch (err) {
        console.error("Failed to fetch stations:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStations();
  }, []);

  const filteredStations = stations.filter(
    (s) =>
      s.stationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.stationAddress.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="map-screen-container">
      <Navbar header="แผนที่สถานีชาร์จ" type="back" />

      <div className="map-search-wrapper">
        <div className="search-bar-container">
          <FiSearch className="search-icon" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="ค้นหาสถานี..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FiFilter className="filter-icon" size={20} />
        </div>
      </div>

      <div className="map-container">
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: "100%" }}
            center={mapCenter}
            zoom={mapZoom}
            options={{
              disableDefaultUI: true,
              zoomControl: true,
              styles: [
                { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                {
                  elementType: "labels.text.stroke",
                  stylers: [{ color: "#242f3e" }],
                },
                {
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#746855" }],
                },
                {
                  featureType: "administrative.locality",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#d59563" }],
                },
                {
                  featureType: "road",
                  elementType: "geometry",
                  stylers: [{ color: "#38414e" }],
                },
                {
                  featureType: "road",
                  elementType: "geometry.stroke",
                  stylers: [{ color: "#212a37" }],
                },
                {
                  featureType: "road.highway",
                  elementType: "geometry",
                  stylers: [{ color: "#746855" }],
                },
                {
                  featureType: "road.highway",
                  elementType: "geometry.stroke",
                  stylers: [{ color: "#1f2835" }],
                },
                {
                  featureType: "water",
                  elementType: "geometry",
                  stylers: [{ color: "#17263c" }],
                },
                {
                  featureType: "water",
                  elementType: "labels.text.fill",
                  stylers: [{ color: "#515c6d" }],
                },
                {
                  featureType: "water",
                  elementType: "labels.text.stroke",
                  stylers: [{ color: "#17263c" }],
                },
              ],
            }}
          >
            {filteredStations.map((station) => (
              <Marker
                key={station.stationId}
                position={{
                  lat: Number(station.latitude),
                  lng: Number(station.longitude),
                }}
                title={station.stationName}
                onClick={() => {
                  setSelectedStation(station);
                  setMapCenter({
                    lat: Number(station.latitude),
                    lng: Number(station.longitude),
                  });
                  setMapZoom(16);
                }}
              />
            ))}
            {selectedStation && (
              <InfoWindow
                position={{
                  lat: Number(selectedStation.latitude),
                  lng: Number(selectedStation.longitude),
                }}
                onCloseClick={() => setSelectedStation(null)}
              >
                <div
                  style={{
                    color: "#242f3e",
                    padding: "10px",
                    minWidth: "200px",
                  }}
                >
                  <h6
                    style={{
                      margin: "0 0 5px 0",
                      fontWeight: "bold",
                      fontSize: "15px",
                    }}
                  >
                    {selectedStation.stationName}
                  </h6>
                  <p
                    style={{
                      margin: "0 0 10px 0",
                      fontSize: "12px",
                      color: "#555",
                    }}
                  >
                    เวลาเปิด: {selectedStation.openTime} -{" "}
                    {selectedStation.closeTime}
                  </p>
                  <div style={{ display: "flex", gap: "5px" }}>
                    <button
                      onClick={() =>
                        window.open(
                          `https://www.google.com/maps/dir/?api=1&destination=${selectedStation.latitude},${selectedStation.longitude}`,
                          "_blank",
                        )
                      }
                      style={{
                        flex: 1,
                        background: "#e0e0e0",
                        color: "#333",
                        border: "none",
                        padding: "6px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        fontSize: "13px",
                      }}
                    >
                      ดูสถานที่จริง
                    </button>
                    <button
                      onClick={() =>
                        navigate("/booking", {
                          state: { station: selectedStation },
                        })
                      }
                      style={{
                        flex: 1,
                        background: "#198754",
                        color: "white",
                        border: "none",
                        padding: "6px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        fontSize: "13px",
                      }}
                    >
                      จองคิว
                    </button>
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        ) : (
          <div
            className="map-loading"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              color: "var(--text-secondary)",
            }}
          >
            กำลังโหลดแผนที่...
          </div>
        )}
      </div>

      <div className="bottom-panel">
        <div className="panel-header">
          <span className="panel-title">
            สถานีที่พบ ({filteredStations.length})
          </span>
          <FiX className="close-panel-icon" size={24} />
        </div>

        <div
          className="station-list"
          style={{ maxHeight: "300px", overflowY: "auto" }}
        >
          {loading && (
            <p style={{ textAlign: "center", padding: "20px" }}>กำลังโหลด...</p>
          )}

          {!loading &&
            filteredStations.map((station) => (
              <div key={station.stationId} className="station-item">
                <div className="station-logo">
                  <FiMapPin size={24} color="var(--primary-green)" />
                </div>

                <div className="station-details">
                  <div className="station-name">{station.stationName}</div>
                  <div className="station-time">
                    เปิด: {station.openTime} - {station.closeTime}
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "rgba(255,255,255,0.5)",
                      marginTop: "4px",
                    }}
                  >
                    {station.stationAddress}
                  </div>

                  <div
                    className="station-actions"
                    style={{ display: "flex", gap: "10px", marginTop: "5px" }}
                  >
                    <button
                      onClick={() =>
                        window.open(
                          `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`,
                          "_blank",
                        )
                      }
                      className="btn-mapping"
                    >
                      ดูสถานที่จริง
                    </button>
                    <button
                      className="btn-booking"
                      onClick={() =>
                        navigate("/booking", { state: { station } })
                      }
                    >
                      จองคิว
                    </button>
                  </div>
                </div>
              </div>
            ))}

          {!loading && filteredStations.length === 0 && (
            <p
              style={{
                textAlign: "center",
                padding: "20px",
                color: "rgba(255,255,255,0.4)",
              }}
            >
              ไม่พบสถานีที่ค้นหา
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Map;
