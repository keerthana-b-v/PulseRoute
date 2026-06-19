import React, { useEffect, useRef, useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { useAppStore } from '../../store/useAppStore';

interface LeafletMapProps {
  latitude: number;
  longitude: number;
}

// Static HTML for Leaflet Map using OpenStreetMap (No dynamic template variables to prevent reloads)
const ONLINE_MAP_HTML = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <style>
      body, html, #map {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background-color: #f8fafc;
      }
      .leaflet-marker-icon {
        filter: drop-shadow(0px 2px 4px rgba(0, 0, 0, 0.3));
      }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script>
      let map;
      let marker;

      function initMap(lat, lon) {
        try {
          map = L.map('map', {
            zoomControl: true,
            attributionControl: false
          }).setView([lat, lon], 16);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
          }).addTo(map);

          // Create a custom pulsing marker
          const pulseIcon = L.divIcon({
            className: 'custom-pin',
            html: \`
              <div style="
                width: 18px;
                height: 18px;
                border-radius: 50%;
                background: #6366f1;
                border: 3px solid white;
                box-shadow: 0 0 8px rgba(99, 102, 241, 0.8);
              "></div>
            \`,
            iconSize: [18, 18],
            iconAnchor: [9, 9]
          });

          marker = L.marker([lat, lon], { icon: pulseIcon }).addTo(map);
        } catch (e) {
          document.body.innerHTML = '<div style="padding:20px;color:red;">Error loading map: ' + e.message + '</div>';
        }
      }

      // Expose update method to window
      window.updateMarker = function(lat, lon) {
        if (!map) {
          initMap(lat, lon);
          return;
        }
        if (marker) {
          marker.setLatLng([lat, lon]);
        }
        map.panTo([lat, lon]);
      };
    </script>
  </body>
  </html>
`;

// Static local HTML for Offline Radar Screen (Requires ZERO internet calls)
const OFFLINE_RADAR_HTML = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <style>
      body, html {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background-color: #0f172a;
        overflow: hidden;
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: monospace;
      }
      #radar {
        position: absolute;
        width: 100%;
        height: 100%;
      }
      .info {
        position: absolute;
        color: #a78bfa;
        font-size: 11px;
        text-shadow: 0 0 5px rgba(139, 92, 246, 0.5);
        z-index: 10;
        bottom: 16px;
        text-align: center;
        width: 100%;
        line-height: 1.4;
      }
    </style>
  </head>
  <body>
    <canvas id="radar"></canvas>
    <div class="info">OFFLINE RADAR: BUFFERING COORDINATES LOCAL<br/>CONNECTING TO TELEMETRY...</div>
    <script>
      const canvas = document.getElementById('radar');
      const ctx = canvas.getContext('2d');
      
      let width = canvas.width = window.innerWidth;
      let height = canvas.height = window.innerHeight;
      
      window.onresize = function() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      };
      
      let angle = 0;
      let lastLat = null;
      let lastLon = null;
      
      window.updateMarker = function(lat, lon) {
        lastLat = lat;
        lastLon = lon;
        const infoDiv = document.querySelector('.info');
        if (infoDiv) {
          infoDiv.innerHTML = 'OFFLINE MODE: TELEMETRY INGESTION ACTIVE<br/>LAT: ' + lat.toFixed(5) + ' | LON: ' + lon.toFixed(5);
        }
      };
      
      function draw() {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.15)'; // Fading trail
        ctx.fillRect(0, 0, width, height);
        
        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(width, height) * 0.42;
        
        // Draw grid circles
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.15)';
        ctx.lineWidth = 1;
        for (let r = radius / 3; r <= radius; r += radius / 3) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        // Draw grid crosshairs
        ctx.beginPath();
        ctx.moveTo(cx - radius, cy);
        ctx.lineTo(cx + radius, cy);
        ctx.moveTo(cx, cy - radius);
        ctx.lineTo(cx, cy + radius);
        ctx.stroke();
        
        // Draw radar sweep line
        const sweepX = cx + Math.cos(angle) * radius;
        const sweepY = cy + Math.sin(angle) * radius;
        
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sweepX, sweepY);
        ctx.stroke();
        
        // Draw pulsing target dot representing courier if coordinate exists
        if (lastLat !== null) {
          ctx.fillStyle = '#ec4899'; // Pink color for offline active tracking dot
          ctx.shadowColor = '#ec4899';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(cx, cy, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }
        
        angle += 0.04;
        requestAnimationFrame(draw);
      }
      
      draw();
    </script>
  </body>
  </html>
`;

export const LeafletMap: React.FC<LeafletMapProps> = ({ latitude, longitude }) => {
  const webViewRef = useRef<WebView>(null);
  const isOffline = useAppStore((state) => state.isOffline);

  // Memoize the source object so its reference remains identical between renders.
  // This prevents the WebView from completely reloading and flashing when props change.
  const source = useMemo(() => {
    return isOffline ? { html: OFFLINE_RADAR_HTML } : { html: ONLINE_MAP_HTML };
  }, [isOffline]);

  // Inject coordinate updates when props change
  useEffect(() => {
    if (webViewRef.current) {
      const script = `
        if (typeof window.updateMarker === 'function') {
          window.updateMarker(${latitude}, ${longitude});
        }
        true;
      `;
      webViewRef.current.injectJavaScript(script);
    }
  }, [latitude, longitude, isOffline]);

  const handleWebViewLoad = () => {
    // Proactively send initial coordinates on load
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        if (typeof window.updateMarker === 'function') {
          window.updateMarker(${latitude}, ${longitude});
        }
        true;
      `);
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={source}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scalesPageToFit={true}
        scrollEnabled={false}
        onLoadEnd={handleWebViewLoad}
      />
      {isOffline && (
        <View style={styles.badgeContainer}>
          <View style={styles.offlineBadge}>
            <Text style={styles.badgeText}>OFFLINE MODE</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 220,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0f172a', // Matches offline background
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    position: 'relative',
  },
  webview: {
    flex: 1,
  },
  badgeContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 20,
  },
  offlineBadge: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#a78bfa',
  },
  badgeText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
