# Indonesia live CCTV and traffic feed integration

## Verified public starting point

- **ITS / ATCS Dishub Kota Medan:** https://atcsdishub.medan.go.id/
  - Public-facing portal describes live traffic CCTV, says playback is started by the visitor, and exposes a paginated list of 211 camera locations.
  - The portal is the authoritative starting point for Medan. Its public page does not expose a stable direct HLS/MJPEG URL in the information currently verified for this integration.
  - Do not register the portal page URL as a camera stream. It is an HTML application, not a media stream.

## Integration rules

1. Add a camera to the ERIS CCTV catalog only after its operator-published media endpoint has been identified and tested.
2. Use a supported moving-video type (`hls`, `mjpeg`, or another type explicitly supported by the player); never label a JPEG snapshot as LIVE.
3. Keep `sourceUrl`, operator attribution, location, terms/license, and last successful probe with each source.
4. Probe streams server-side with bounded timeouts. A failed probe must report OFFLINE/UNVERIFIED and must not fall back to a synthetic image while retaining a LIVE badge.
5. Respect the operator's terms, rate limits, access controls, and privacy restrictions. Do not bypass authentication or scrape private camera systems.
6. Traffic congestion overlays must come from a documented live traffic-flow feed. Road geometry or a simulated flow animation is not live traffic data.

## Medan camera locations confirmed on the official portal

The official portal page lists, among others:
- Simpang Lapangan Merdeka — Raden Saleh / Balai Kota
- Simpang Lonsum — Ahmad Yani / Pulau Pinang
- Simpang Kesawan — Kesawan / Palang Merah
- Simpang Waspada — Katamso / Ani Idrus
- Simpang Tirtanadi — Pandu / Cirebon
- Simpang Istana Maimun — Katamso / Masjid Raya

These are location records, not direct media URLs. Do not create fake stream URLs for them.

## Next technical gate

Before enabling the Medan pack in `server/providers/cctv/catalog.js`, obtain the official media endpoint/API contract from the Dishub portal/operator and verify that the stream plays in a browser using the ERIS player. Then add the tested records to a dedicated Indonesia provider module and include unit tests for feed-type normalization, offline state, and attribution.

## Traffic data

The CCTV stream and traffic-flow data are separate products. A live camera can show moving vehicles, but ERIS must not infer a numeric congestion/flow metric from a still image or simulated layer and call it official real-time traffic. Integrate a separately documented operator feed for traffic flow, or clearly label camera-based visual observation as an estimate.
