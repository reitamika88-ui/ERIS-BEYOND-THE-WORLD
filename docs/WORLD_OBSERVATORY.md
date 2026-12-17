# ERIS World Observatory

## Product intent

Add a unified **World Observatory** experience to ERIS — BEYOND THE WORLD. It brings Earth observation, global conditions, breaking events, orbital objects, and the visible night sky into one map/globe-first workspace.

This is an implementation plan and source-truth contract, not a claim that every feed is already connected or that every object can be viewed as live video.

## Existing capabilities found in the repository

The current `eris/live-cctv-traffic` branch already contains substantial building blocks:

- Weather: `server/providers/weather.js`, `src/layers/weather/`, and weather UI panels. Current NOAA nowCOAST products have product-specific coverage and latency; for example, the global infrared mosaic is hourly with approximately 2–3 hours of source latency, while radar is CONUS-only. Do not describe all weather imagery as global or instantaneous.
- News: `server/providers/news.js`, `src/layers/news/`, and `src/ui/news/`. Built-in GDELT event data is available without a key; some local/news providers require credentials.
- Earthquakes: `src/layers/earthquakes/` currently includes a USGS all-day GeoJSON source. It is a live-updating event feed, not a complete global disaster feed.
- Satellites: `server/providers/space.js`, `server/providers/space/celestrak.js`, `src/layers/satellites/`, and satellite TLE/OMM data sources. Orbital positions are propagated from published element sets; position freshness depends on the element-set epoch and refresh schedule.
- Stars: `src/sky/stars.js`, `src/data/local_data/sky/bright_stars.json`, and `src/render/cesium/starrySky.js` render a star field from a catalogue. The catalogue is not a live telescope feed.
- Earth imagery: the recent-imagery layer and Cesium globe support exploring Earth imagery, but imagery timestamps and resolution vary by provider.

Do not duplicate these systems. Integrate and expose them consistently, then close the missing coverage and presentation gaps.

## World Observatory sections

### 1. Earth Live

- Keep the existing 3D Cesium globe as the primary surface.
- Allow users to zoom from whole-Earth view down to available street/terrain/imagery detail.
- Provide imagery layers with source, acquisition time, resolution, geographic coverage, and cloud/quality limitations.
- Clearly distinguish live sensor feeds, near-real-time satellite products, periodically refreshed basemaps, and historical imagery.
- Never imply that every square metre of Earth has continuous live video or live high-resolution satellite imagery.

### 2. Weather

- Consolidate current conditions, forecasts, precipitation/radar, cloud imagery, wind, lightning, severe-weather alerts, and air-quality overlays.
- Prefer public/global sources where their coverage and terms permit; use regional products where they are materially better.
- Every layer must expose provider, geographic coverage, observation/forecast time, update cadence, and stale/unavailable state.
- A forecast is not an observation. A satellite infrared image is not a cloud-only mask.

### 3. World News

- Extend the existing news layer into a worldwide feed with map-linked reports, event categories, publisher/source attribution, publication time, and geolocation confidence.
- Separate confirmed reports, event-detection signals, and unverified reports. Do not turn an event cluster into a confirmed incident.
- Keep provider keys server-side. Do not scrape or republish content beyond provider terms.

### 4. Disaster Watch

- Unify earthquakes, volcano activity, tsunami warnings, floods, tropical cyclones, severe weather, wildfires, and humanitarian alerts.
- Initial source candidates: USGS earthquake feeds, GDACS alerts, NASA FIRMS fire detections, official meteorological/hazard agencies, and official tsunami/volcano monitoring agencies.
- Each alert must show source, event time, last update, severity as defined by its source, geometry/uncertainty, and official advisory link.
- Avoid presenting satellite detections as confirmed ground reports. A lack of an alert is not proof of safety.

### 5. Orbit & Satellites

- Show public satellite catalogue objects and calculated ground tracks using current CelesTrak/other permitted element sets.
- Show TLE/OMM epoch, last successful refresh, estimated position age, and uncertainty/freshness warnings.
- Distinguish predicted orbital positions from telemetry. Only label an object LIVE when a source actually provides timely live telemetry.
- Add filters for active satellites, weather, communications, navigation, Earth observation, science, crewed stations, and launches where the catalogue supports them.

### 6. Sky & Solar System

- Keep the existing bright-star catalogue and Milky Way sky assets as a sky-rendering baseline.
- Add an observer mode that uses device location only with user permission, plus date/time controls and a clear UTC/local-time indicator.
- Add computed positions for the Sun, Moon, and visible planets using a documented ephemeris source/model. Their positions are calculated for the selected observation time; they are not live camera imagery.
- Add constellation lines/names, star search, magnitude/brightness, and object information.
- Deep-sky objects and stars should be represented from astronomical catalogues. Actual live telescope imagery is only available when a participating observatory publishes it.
- Planet surfaces should use real spacecraft/mission imagery and elevation/terrain datasets where available. Label source mission, capture date, resolution, and coverage. Do not present old mosaics as live.
- Offer a 3D solar-system navigation view with scale controls; explain when distances/sizes are not to scale.

## Truthful status vocabulary

Use a consistent status model in every panel and map legend:

- **LIVE** — source confirms a current streaming feed or telemetry with a documented refresh/freshness window.
- **NEAR REAL-TIME** — recently observed data with a known provider latency.
- **UPDATED** — periodically refreshed data; show the timestamp and cadence.
- **PREDICTED** — calculated position/forecast, not a direct observation.
- **HISTORICAL** — archived imagery or past observations.
- **STALE** — data exceeds its source freshness window.
- **UNAVAILABLE** — no usable source response; do not substitute synthetic content under a LIVE label.

Every data card/layer should include: source/provider, attribution, timestamp (with timezone), coverage, update interval or latency, and status.

## Delivery order

1. Audit and reuse the existing weather, news, earthquake, satellite, star, celestial, and recent-imagery modules.
2. Add a unified World Observatory navigation/panel and a common source/freshness metadata presentation.
3. Validate existing public feeds and correct labels/coverage/freshness in the UI.
4. Add missing global disaster providers and alert categories with tests and provider attribution.
5. Add Sun/Moon/planet ephemerides, sky observer controls, and solar-system navigation.
6. Add planet-surface imagery/terrain datasets with capture-date and resolution metadata.
7. Run unit, integration, browser, and Android build checks before considering the feature ready.

## Cost and access policy

Prefer public and openly licensed sources to keep the baseline usable at Rp0. Some feeds have quotas, attribution, non-commercial restrictions, API keys, or provider agreements. Do not silently switch to paid services, embed secrets in the client, or promise universal coverage. If a source requires a key or agreement, show the requirement and keep the rest of ERIS functional.

## Acceptance criteria

- All requested sections are discoverable from one World Observatory entry point.
- The Earth globe remains navigable and existing layers continue to work.
- Weather, news, disasters, satellite, sky, and planetary objects show truthful source/status/time metadata.
- No static catalogue, cached image, predicted position, or synthetic placeholder is labelled LIVE.
- Planet and star exploration supports searching/selecting objects and opening available data/imagery, with explicit limitations where no live imagery exists.
- No existing working APK branch is overwritten; ship through a reviewed feature branch and a successful CI/build.
