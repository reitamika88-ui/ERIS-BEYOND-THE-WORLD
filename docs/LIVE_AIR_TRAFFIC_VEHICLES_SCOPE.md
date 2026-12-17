# ERIS — live air, road traffic, and vehicle visibility scope

This extends the Indonesia live CCTV integration plan. It is a product/engineering requirement, not a claim that every road or vehicle is currently observable.

## 1. Aircraft: global live flight tracking

The repository already documents and implements an OpenSky Network worldwide aircraft snapshot, with adsb.lol as a bounded fallback. Keep these sources distinct and retain their attribution and terms.

- Plot aircraft with valid current positions; refresh according to provider limits and show each record's source timestamp/age.
- Display callsign/flight number when available, aircraft type/registration when legitimately resolved, altitude, ground speed, heading, and origin/destination only when the provider actually supplies reliable values.
- Show source coverage and data age. Missing aircraft must not be interpreted as proof that no aircraft is present.
- OpenSky has rate limits and a non-commercial research/education licensing condition. Do not use it as an unrestricted commercial production feed.
- adsb.lol is a useful fallback, but coverage is receiver-dependent and ODbL attribution/share-alike obligations must be respected.
- A commercial-grade global feed such as ADS-B Exchange streaming is a separate paid/contracted option; do not silently wire it in or claim it is free.

## 2. Road traffic: real observed congestion

The repository already documents TomTom Traffic Flow vector tiles as an optional, bring-your-own-key integration. The provider's free evaluation allowance is limited and may change; the user must supply and authorize their own key if that integration requires it.

- Use observed current speed versus free-flow speed, traffic incidents, and source timestamps.
- Render congestion by road segment and severity only where fresh provider data exists.
- Show LIVE, STALE, or UNAVAILABLE based on the actual provider response and age.
- Do not paint every road red/green using a simulation and call it real traffic.
- For Indonesia, prioritize official operator feeds where publicly available (for example, Kemenhub/ATMS feeds) and test their API/data license before production use. A public dashboard is not automatically permission to scrape or redistribute its underlying feed.

## 3. All vehicles: realistic and privacy-safe interpretation

There is no lawful, globally complete public feed that reveals the live position of every private car, motorcycle, bus, and truck. ERIS must not promise universal individual-vehicle tracking.

Use the following layers:
- **Public road cameras:** actual moving video only where the operator publishes a compatible stream and permits embedding.
- **Aggregate traffic:** observed road speed, congestion, incidents, and vehicle counts from official/open/provider feeds.
- **Public fleet/transit vehicles:** live buses, trains, taxis, or fleet vehicles only where the operator publishes an authorized live feed.
- **User-owned fleet:** optional opt-in tracking from devices/vehicles the owner explicitly connects, with visible consent and access controls.

Never identify or follow private individuals/vehicles, infer personal identity from CCTV, bypass access controls, or present aggregate estimates as exact individual positions.

## 4. UI and quality gates

Every layer must expose:
- provider/source attribution and terms;
- last update time and freshness;
- geographic coverage;
- LIVE / STALE / OFFLINE / UNAVAILABLE state;
- whether data is an individual transponder position, public-fleet position, aggregate traffic measurement, or camera video.

No synthetic animation, static image, or last-known coordinate may be presented as current live data. Historical/replay mode must be labeled REPLAY.

## 5. Delivery order

1. Audit and test the existing OpenSky + adsb.lol aircraft layer and current TomTom traffic integration; preserve working code.
2. Verify live data freshness, refresh cadence, error/offline states, attribution, and licensing.
3. Add official Indonesian road/traffic sources only after validating their direct data endpoints and reuse terms.
4. Add official public CCTV streams only after identifying and testing the actual HLS/MJPEG/WebRTC endpoint.
5. Build web and Android APK, then verify actual moving aircraft markers, changing traffic segments, and video playback. Do not call the build complete merely because CI passes.
