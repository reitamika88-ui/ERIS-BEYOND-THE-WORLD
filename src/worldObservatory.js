/**
 * ERIS World Observatory — public-data console.
 * Distinguishes current provider data from catalogues and calculated positions.
 */
const SOURCES = {
  weather: 'Open-Meteo · global forecast model',
  news: 'GDELT · global news index',
  earthquakes: 'USGS · all-day earthquake feed',
  events: 'NASA EONET · natural-event catalogue',
  satellites: 'CelesTrak · orbital element sets via ERIS proxy',
};

const el = (tag, attrs = {}, text = '', ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else if (
      ['type', 'aria-label', 'role', 'href', 'target', 'rel'].includes(key)
    )
      node.setAttribute(key, value);
    else if (key.startsWith('on') && typeof value === 'function')
      node.addEventListener(key.slice(2).toLowerCase(), value);
  }
  if (text instanceof Node) node.append(text);
  else if (text) node.textContent = text;
  for (const child of children) {
    if (child instanceof Node) node.append(child);
  }
  return node;
};

function card(title, source, body, status = 'UPDATED') {
  const article = el('article', { class: 'eris-wo-card' });
  const head = el('div', { class: 'eris-wo-card-head' });
  head.append(
    el('strong', {}, title),
    el('span', { class: 'eris-wo-status' }, status),
  );
  article.append(head, el('p', { class: 'eris-wo-source' }, source), body);
  return article;
}

function list(items, render) {
  const ul = el('ul', { class: 'eris-wo-list' });
  for (const item of items) ul.append(el('li', {}, render(item)));
  return ul;
}

async function json(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

// prettier-ignore
export function mountWorldObservatory() {
  if (document.getElementById('eris-world-observatory-launcher')) return;

  const launcher = el(
    'button',
    {
      class: 'eris-wo-launcher',
      type: 'button',
      'aria-label': 'Open ERIS World Observatory',
    },
    '◉ WORLD OBSERVATORY',
  );
  launcher.id = 'eris-world-observatory-launcher';

  const panel = el('section', {
    class: 'eris-wo-panel',
    role: 'dialog',
    'aria-label': 'ERIS World Observatory',
  });
  panel.hidden = true;

  const top = el('header', { class: 'eris-wo-top' });
  const heading = el('div');
  heading.append(
    el('strong', {}, 'ERIS WORLD OBSERVATORY'),
    el('small', {}, 'EARTH · WEATHER · EVENTS · ORBIT · SKY'),
  );
  const close = el(
    'button',
    { type: 'button', class: 'eris-wo-close', 'aria-label': 'Close' },
    '×',
  );
  close.addEventListener('click', () => {
    panel.hidden = true;
  });
  top.append(heading, close);

  const tabs = el('nav', {
    class: 'eris-wo-tabs',
    'aria-label': 'Observatory sections',
  });
  const content = el('div', {
    class: 'eris-wo-content',
    role: 'region',
    'aria-live': 'polite',
  });
  const names = ['EARTH', 'WEATHER', 'NEWS', 'DISASTERS', 'ORBIT & SKY'];
  const renderers = [
    renderEarth,
    renderWeather,
    renderNews,
    renderDisasters,
    renderOrbitSky,
  ];
  let active = 0;

  const buttons = names.map((name, index) => {
    const button = el('button', { type: 'button' }, name);
    button.addEventListener('click', () => select(index));
    tabs.append(button);
    return button;
  });

  function select(index) {
    active = index;
    buttons.forEach((button, i) =>
      button.classList.toggle('active', i === index),
    );
    content.replaceChildren();
    renderers[index](content);
  }

  panel.append(top, tabs, content);
  document.body.append(launcher, panel);
  launcher.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) select(active);
  });
  select(0);

  function renderEarth(host) {
    host.append(
      card(
        'PETA BUMI 3D',
        'ERIS · Cesium globe',
        el(
          'p',
          {},
          'Globe utama ERIS tetap menjadi ruang eksplorasi. Gunakan kontrol zoom dan layer yang tersedia untuk berpindah dari tampilan global ke wilayah yang memiliki data citra.',
        ),
      ),
      card(
        'CITRA SATELIT',
        'Sumber citra berbeda-beda menurut wilayah',
        el(
          'p',
          {},
          'Citra satelit bukan video langsung seluruh permukaan Bumi. Setiap citra harus menampilkan tanggal akuisisi, resolusi, cakupan, dan keterlambatan sumber.',
        ),
      ),
    );
  }

  function renderWeather(host) {
    const info = el(
      'p',
      {},
      'Izinkan lokasi perangkat hanya jika ingin melihat cuaca di posisi Anda. Tidak ada lokasi yang dikirim sebelum Anda menekan tombol.',
    );
    const result = el(
      'div',
      { class: 'eris-wo-result' },
      'Belum mengambil data cuaca.',
    );
    const locate = el(
      'button',
      { type: 'button', class: 'eris-wo-action' },
      'Gunakan lokasi saya',
    );

    locate.addEventListener('click', () => {
      if (!navigator.geolocation) {
        // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
        result.textContent = 'Geolokasi tidak didukung perangkat.';
        return;
      }
      locate.disabled = true;
      // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
      result.textContent = 'Meminta izin lokasi…';
      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          try {
            const url =
              'https://api.open-meteo.com/v1/forecast' +
              `?latitude=${coords.latitude}&longitude=${coords.longitude}` +
              '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m&timezone=auto';
            const data = await json(url);
            const current = data.current;
            // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
            result.textContent =
              `${current.temperature_2m}°C · terasa ${current.apparent_temperature}°C · ` +
              `kelembapan ${current.relative_humidity_2m}% · angin ${current.wind_speed_10m} km/jam · ` +
              `hujan ${current.precipitation} mm. Waktu observasi: ${current.time} (${data.timezone}).`;
          } catch (error) {
            // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
            result.textContent = `Cuaca tidak tersedia: ${error.message}`;
          } finally {
            locate.disabled = false;
          }
        },
        (error) => {
          // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
          result.textContent = `Lokasi tidak diizinkan/tersedia: ${error.message}`;
          locate.disabled = false;
        },
        { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
      );
    });

    host.append(
      card(
        'CUACA SAAT INI',
        SOURCES.weather,
        el('div', {}, info, locate, result),
        'ON DEMAND',
      ),
      card(
        'CATATAN DATA',
        'Open-Meteo',
        el(
          'p',
          {},
          'Kondisi saat ini berasal dari model cuaca dan observasi yang tersedia pada penyedia; bukan jaminan sensor langsung di setiap titik. Prakiraan dan pengamatan harus dibedakan.',
        ),
      ),
    );
  }

  function renderNews(host) {
    const result = el(
      'div',
      { class: 'eris-wo-result' },
      'Memuat indeks berita dunia…',
    );
    host.append(card('BERITA DUNIA', SOURCES.news, result, 'MEMUAT'));
    json(
      'https://api.gdeltproject.org/api/v2/doc/doc?query=world&mode=ArtList&format=json&maxrecords=12&sort=DateDesc',
    )
      .then((data) => {
        const rows = (data.articles || []).slice(0, 12);
        result.replaceChildren(
          rows.length
            ? list(rows, (item) =>
                el(
                  'a',
                  {
                    href: item.url,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  },
                  item.title || item.domain || 'Buka berita',
                ),
              )
            : el('p', {}, 'Belum ada artikel yang dapat ditampilkan.'),
        );
        result.append(
          el(
            'small',
            {},
            `Diambil: ${new Date().toISOString()} · Waktu terbit mengikuti masing-masing penerbit.`,
          ),
        );
      })
      .catch((error) => {
        // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
        result.textContent = `Berita belum tersedia: ${error.message}`;
      });
  }

  function renderDisasters(host) {
    const quake = el(
      'div',
      { class: 'eris-wo-result' },
      'Memuat gempa…',
    );
    const events = el(
      'div',
      { class: 'eris-wo-result' },
      'Memuat kejadian alam…',
    );
    host.append(
      card('GEMPA BUMI', SOURCES.earthquakes, quake, 'MEMUAT'),
      card('KEJADIAN ALAM', SOURCES.events, events, 'MEMUAT'),
    );

    json(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
    )
      .then((data) => {
        const rows = (data.features || []).slice(0, 12);
        quake.replaceChildren(
          rows.length
            ? list(rows, (item) => {
                const properties = item.properties || {};
                return (
                  `M${properties.mag ?? '?'} · ${properties.place || 'Lokasi tidak diketahui'} · ` +
                  `${properties.time ? new Date(properties.time).toLocaleString() : 'waktu tidak tersedia'}`
                );
              })
            : el('p', {}, 'Tidak ada data gempa pada feed ini.'),
        );
        quake.append(
          el(
            'small',
            {},
            `USGS diperbarui: ${data.metadata?.generated ? new Date(data.metadata.generated).toISOString() : 'tidak diketahui'}`,
          ),
        );
      })
      .catch((error) => {
        // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
        quake.textContent = `Feed gempa tidak tersedia: ${error.message}`;
      });

    json('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=15')
      .then((data) => {
        const rows = data.events || [];
        events.replaceChildren(
          rows.length
            ? list(
                rows,
                (item) =>
                  `${item.title} · ${item.categories?.map((entry) => entry.title).join(', ') || 'kejadian'}`,
              )
            : el('p', {}, 'Tidak ada kejadian aktif pada feed ini.'),
        );
      })
      .catch((error) => {
        // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
        events.textContent = `Feed kejadian alam tidak tersedia: ${error.message}`;
      });
  }

  function renderOrbitSky(host) {
    const satellites = el(
      'div',
      { class: 'eris-wo-result' },
      'Menghubungkan katalog orbit ERIS…',
    );
    host.append(
      card(
        'SATELIT & ORBIT',
        SOURCES.satellites,
        satellites,
        'KATALOG / PREDIKSI',
      ),
      card(
        'BINTANG & GALAKSI',
        'Katalog astronomi ERIS · sky renderer',
        el(
          'p',
          {},
          'ERIS memiliki katalog bintang terang dan latar Bima Sakti. Posisi langit dapat dihitung untuk waktu pengamatan; katalog bukan siaran langsung teleskop.',
        ),
      ),
      card(
        'MATAHARI, BULAN & PLANET',
        'Posisi astronomi vs citra permukaan',
        el(
          'p',
          {},
          'Posisi benda langit harus dihitung untuk waktu dan lokasi pengamat. Citra permukaan planet berasal dari misi/arsip dengan tanggal akuisisi, bukan video real-time dari seluruh planet.',
        ),
      ),
    );

    json('/api/celestrak/stations')
      .then((data) => {
        const count = Array.isArray(data)
          ? data.length
          : Array.isArray(data?.records)
            ? data.records.length
            : null;
        // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
        satellites.textContent =
          count === null
            ? 'Katalog merespons, tetapi format jumlah objek tidak dikenali. Lihat layer Satelit di ERIS untuk visualisasi orbit.'
            : `${count} objek pada grup stasiun tersedia dari katalog orbit. Posisi diturunkan dari elemen orbit dan bukan telemetri langsung.`;
      })
      .catch((error) => {
        // i18n-ignore: Indonesian-first World Observatory copy; locale translations are a separate task.
        satellites.textContent =
          `Katalog orbit belum dapat dimuat: ${error.message}. Layer satelit utama ERIS tetap menjadi tempat visualisasi orbit.`;
      });
  }

  return {
    destroy() {
      launcher.remove();
      panel.remove();
    },
  };
}
