# ERIS Provider Access & Permission Audit

Audit date: 2026-12-17

This document records provider access paths and restrictions for ERIS. It is not a blanket legal opinion or a substitute for provider approval. Publicly viewable data is not automatically licensed for proxying, republishing, caching, or embedding in another product.

## Decision summary

- Prefer no-key public feeds and open datasets for the baseline.
- Keep every provider's key on the server; never put secrets in browser bundles, APK assets, Git history, or public issue comments.
- Show provider, attribution, data timestamp, coverage, refresh cadence, and freshness state for every layer.
- Do not label snapshots, predicted positions, catalogue records, cached frames, or synthetic placeholders as LIVE.
- Recheck provider terms before launch and whenever the provider changes its terms or quotas.
- ERIS's commercial status is not assumed here. A free app with no ads is not automatically equivalent to a provider-approved operational integration; ask providers when terms are unclear.

## Provider matrix

| ERIS capability | Provider / access | Key and free allowance | Permission / restrictions | ERIS decision |
| --- | --- | --- | --- | --- |
| Global weather | Open-Meteo | No key for its free endpoint | Free endpoint is for non-commercial use; CC BY 4.0 attribution required; contact provider for commercial use. | Keep as no-key baseline only while ERIS use fits the provider's non-commercial terms. Add visible attribution and usage monitoring. |
| Weather alternative | OpenWeather One Call | Account/API key | Official guide lists 1,000 free calls/day; standard self-service API subscriptions use ODbL and permit commercial and non-commercial use subject to ODbL and attribution/database-sharing obligations. | Candidate for public/operational ERIS after key registration and ODbL compliance review. Do not assume all OpenWeather products have identical free quotas. |
| Traffic flow / incidents | TomTom Traffic API / Orbis | Register developer account and create key | Official pricing lists free monthly allowances: 200K traffic vector tiles, 2.5K traffic incidents, and 20K traffic segment-data requests. New integrations are directed to Orbis APIs. Detailed product terms and quotas apply. | Preferred traffic provider candidate. Keep key server-side, enforce per-month budget/circuit breaker, show when quota is exhausted. |
| Aircraft positions | adsb.lol | No key: 500 requests/day/IP. Free adhoc key request: 1,000/day. Free feeder key: 7,200/day and 2 GB/day for eligible feeders. | API and archive are ODbL 1.0. Free adhoc keys are best-effort and carry no commercial guarantees; commercial use requires sponsorship according to the provider's sponsor page. Derived databases must meet ODbL share-alike requirements. Volunteer receiver coverage is incomplete and accuracy/availability are not guaranteed. | Existing ERIS code already contains adsb.lol fallback/proxy paths. Keep keyless fallback within limits for evaluation; do not represent a free adhoc key as commercial permission. Ask provider about sponsorship/permission before a commercial or public operational launch. |
| Aircraft positions | OpenSky Network | Account and OAuth2 API client (client_id/client_secret) | Current terms require written license for commercial use and for operational REST API use in a live product/service, including non-profit operational use. | Do not enable in production until written approval is obtained. Existing credentials alone are not permission. |
| Satellite imagery | NASA GIBS | Public WMTS/WMS/TWMS/TMS services; generally no API key | Offers standard and near-real-time visualization layers. NRT is not live video; each product has its own observation time and latency. Respect product metadata and NASA attribution/usage guidance. | Integrate eligible layers with acquisition/observation timestamp, product name, and latency. Never label as live video. |
| Fire / hotspot detections | NASA FIRMS | Earthdata Login; API access key/token required for download services | Near-real-time products are available; NASA defines RT as within 60 minutes of satellite overpass and URT is quicker for many US/Canada overpasses. Coverage and latency vary by sensor/product. | Candidate for disaster layer after registering ERIS credentials and checking product-specific terms. Display observation time and sensor. |
| Earthquakes | USGS GeoJSON feeds | Public feed; no key for summary feeds | Publicly accessible official earthquake feed. It reports detected earthquakes, not every disaster or confirmed ground impact. | Keep as keyless baseline; show event time, magnitude, source, and update time. |
| Natural events | NASA EONET | Public API; no key for standard endpoint | Event catalogue/metadata, not a complete emergency-warning authority. | Keep as keyless event catalogue; link official local warnings for response. |
| Global news discovery | GDELT | Public API; no API key for standard endpoints | News-index/search metadata. Do not assume the index grants republication rights to article text, photos, or publisher media. Link to original publisher and show title/source/time. | Keep headlines/links only; do not mirror full article bodies or images without rights. |
| Orbital elements | CelesTrak | Public GP/TLE/OMM catalogue endpoints | Published orbital elements are catalogue data; derived positions are predictions whose accuracy depends on element-set epoch and refresh. Not live telemetry or satellite camera video. | Keep with element-set epoch, fetch time, and predicted status. |
| Planetary positions | NASA JPL Horizons | Public ephemeris service | Computed ephemerides for requested time/location; not a camera feed. Follow service usage guidance and cite JPL/NASA. | Use for computed Sun/Moon/planet positions; label PREDICTED/CALCULATED. |
| Earth observation | Copernicus Data Space / Sentinel Hub | Free public quota after account registration; higher volumes may be paid | Access is quota-limited; product licensing and attribution depend on dataset/service. Imagery is captured at acquisition times, not continuous live video. | Candidate for satellite image/time-series layers; store source/product/acquisition time and respect quotas. |
| Indonesia toll-road CCTV | BPJT public CCTV directory | Public viewing via official BPJT CCTV service; no public integration API identified in this audit | BPJT says the public can access real-time CCTV on its public-information menu. It also says historical CCTV access is restricted and parties seeking access must follow official legal procedures. Public viewing does not establish permission to extract/proxy/re-embed streams. | Link to official viewing page until BUJT/BPJT provides written embedding/API permission and direct stream documentation. |
| Medan traffic CCTV | ITS Kota Medan / Dishub Medan portal | Public-facing portal advertises live streams and camera directory | The portal lists Dishub Medan contact details and public live-monitoring access. This audit did not verify a documented public API, stable direct HLS/MJPEG URLs, or explicit third-party re-use/embedding permission. | Contact Dishub/ITS for written permission and technical stream/API specification before proxying or embedding. Do not scrape portal internals or guess stream URLs. |
| Indonesian open data | DataHub Komdigi | Account/request flow may apply by dataset | Published terms state use for research, education, and non-commercial purposes with attribution; commercial use requires written ministry permission. | Check each dataset's own license; submit formal request where relevant. |

## Key registration and permission links

- TomTom developer portal: https://developer.tomtom.com/
- OpenWeather API guide: https://openweathermap.org/guide
- adsb.lol key manager: https://www.adsb.lol/mmb
- adsb.lol free API and limits: https://www.adsb.lol/docs/open-data/free-adsb-api
- adsb.lol adhoc key request: https://www.adsb.lol/request
- adsb.lol sponsor terms: https://www.adsb.lol/sponsor
- OpenSky terms and written-license contact: https://opensky-network.org/about/terms-of-use (contact@opensky-network.org)
- NASA Earthdata / FIRMS: https://firms.modaps.eosdis.nasa.gov/
- NASA GIBS access docs: https://nasa-gibs.github.io/gibs-api-docs/access-basics/
- Copernicus Data Space: https://dataspace.copernicus.eu/
- BPJT official CCTV directory: https://bpjt.pu.go.id/cctv/
- BPJT CCTV access FAQ: https://bpjt.pu.go.id/faq/apakah-data-cctv-tersedia-di-bpjt/
- ITS Kota Medan public portal: https://atcsdishub.medan.go.id/
- Dishub Medan public contact listed on ITS portal: dishub@pemkomedan.go.id, +62 61 8450542
- DataHub Komdigi terms: https://datahub.komdigi.go.id/public/syarat-dan-ketentuan

## Required provider outreach

### 1. Dishub Kota Medan / ITS

Request:
- Written permission to display selected public traffic camera feeds inside ERIS Android and web apps.
- Whether embedding or server-side proxying is allowed, and whether attribution is required.
- Official API/stream documentation (HLS, DASH, MJPEG, WebRTC, or another supported format).
- Camera identifiers, locations, stream availability/status endpoint, refresh/rate limits, and any restrictions on recording or caching.
- Whether permission covers public free distribution and worldwide viewers.

Suggested recipient: dishub@pemkomedan.go.id. The address is published on the ITS Kota Medan portal; this repository has not sent the request.

### 2. BPJT / toll-road operators (BUJT)

Request:
- Written permission for third-party display of selected public CCTV feeds.
- Official stream/API endpoints and technical conditions.
- Attribution, caching, recording, geographic, and user-volume restrictions.
- Whether permission is granted by BPJT, the relevant BUJT, or both.

Use BPJT's public CCTV directory as a discovery/link-out source until permission is granted.

### 3. OpenSky Network

Request written license for an operational aircraft-tracking feature in ERIS, describing:
- ERIS as a public Android/web application.
- Whether it will remain free and ad-free or include monetization later.
- Expected requests/day, polling cadence, geographic coverage, caching, and redistribution/display design.
- Whether their REST API may be used as a live operational data source.

Do not deploy OpenSky credentials before approval.

### 4. adsb.lol

Before public launch, ask whether the planned ERIS use qualifies for a commercial sponsorship or other written authorization. State expected request volume and whether the app will have ads/subscriptions. Free adhoc key requests are subject to review and do not provide commercial guarantees.

### 5. TomTom

Register the developer account and create a key under the ERIS owner's account. Configure the key as a server-side environment variable (for example, TOMTOM_API_KEY) and apply a hard usage budget. Never commit the key to this repository.

## Secret handling and implementation checklist

- Store provider credentials only in server environment variables or a secret manager.
- Do not ask users to paste API secrets into chat, GitHub issues, source files, or APK configuration.
- Do not place provider keys in Vite client-side variables (for example, VITE_*).
- Add a provider status endpoint that reports configured/unconfigured, upstream health, quota/cooldown, and last successful update without exposing credentials.
- Add bounded caching, request coalescing, timeouts, rate limiting, and a hard daily/monthly budget.
- On quota exhaustion, show STALE/UNAVAILABLE and the last successful timestamp; do not silently fall back to fabricated live data.
- Keep a per-source record of terms URL, review date, permitted use, attribution text, and approval evidence.
- Re-audit terms before enabling ads, subscriptions, commercial partnerships, or other monetization.

## Important limitations

- No provider identified here grants access to every private CCTV camera, every private vehicle, or continuous live video of all places on Earth.
- ADS-B aircraft coverage depends on receiver density and radio visibility; aircraft can be absent.
- Satellite imagery and astronomy services provide observations, catalogues, or calculated ephemerides, not real-time video of every satellite, star, or planet.
- A provider key is authentication, not a license. Written permission may still be required.
