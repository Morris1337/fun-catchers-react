import React, { useRef, useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import './map.scss';

export default function Map() {
    const position = [56.922278, 24.377951];
    const [isMounted, setIsMounted] = useState(false);
    const mapRef = useRef(null);

    useEffect(() => {
        // Помечаем, что карта уже смонтирована
        if (!isMounted) {
            setIsMounted(true);
        }
    }, []);

    return (
        <div id="map" className="map-container">
            {/* Проверяем, чтобы карта рендерилась только один раз
            {!mapRef.current && isMounted && (
                <MapContainer
                    className="map-size"
                    center={position}
                    zoom={12.4}
                    ref={mapRef}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <Marker position={position}>
                        <Popup>
                            Sporta zale "Fun Gym"
                            <br />Fun Catchers
                            <br /> Zahārija Stopija iela 10, Ropažu novads, Stopiņu pagasts, Upeslejas
                        </Popup>
                    </Marker>
                </MapContainer>
            )} */}
        </div>
    );
}
