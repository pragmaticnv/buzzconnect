import React, { useEffect, useRef } from 'react';
import mapboxgl from '../../lib/mapbox';

export function BusinessMap({ businesses, onMarkerClick, onBoundsChange, center = [76.7794, 30.7333], zoom = 12 }) {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markers = useRef({});

  useEffect(() => {
    if (map.current) return; // initialize map only once
    
    if (!mapboxgl.accessToken) {
      console.warn("Mapbox token missing");
      return;
    }

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11', // A clean, warm-compatible style
      center: center,
      zoom: zoom
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.current.on('moveend', () => {
      if (onBoundsChange) {
        const bounds = map.current.getBounds();
        onBoundsChange(bounds);
      }
    });

    return () => map.current?.remove();
  }, [center, zoom, onBoundsChange]);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers that are not in new list
    const newIds = businesses.map(b => b.id);
    Object.keys(markers.current).forEach(id => {
      if (!newIds.includes(id)) {
        markers.current[id].remove();
        delete markers.current[id];
      }
    });

    // Add new markers
    businesses.forEach(business => {
      if (!markers.current[business.id]) {
        // Create custom DOM element for marker
        const el = document.createElement('div');
        el.className = 'w-8 h-8 rounded-full bg-primary border-2 border-white shadow-md flex items-center justify-center text-white font-bold cursor-pointer hover:scale-110 transition-transform';
        // A simple initial letter or small icon
        el.innerText = business.name.charAt(0);
        
        // Add click listener
        el.addEventListener('click', () => {
          if (onMarkerClick) onMarkerClick(business);
        });

        const marker = new mapboxgl.Marker(el)
          .setLngLat([business.lng, business.lat])
          .addTo(map.current);
          
        markers.current[business.id] = marker;
      }
    });
  }, [businesses, onMarkerClick]);

  return <div ref={mapContainer} className="w-full h-full rounded-2xl overflow-hidden shadow-soft border border-border" />;
}
