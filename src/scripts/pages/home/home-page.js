import StoryAPI from '../../data/api';
import Auth from '../../utils/auth';
import L from 'leaflet';
import markerIconPng from '../../../public/images/marker-icon.png';
import FavoriteStoryDB from '../../utils/idb-helper'; // Import IDB

class Home {
  async render() {
    return `
      <section class="home-page">
        <h1>Jelajahi Cerita</h1> 
        <div id="story-list" class="story-list">
          <p>Memuat cerita...</p>
        </div>
        <h2>Peta Lokasi Cerita</h2>
        <div id="story-map" class="story-map"></div>
      </section>
    `;
  }

  async afterRender() {
    if (!Auth.isLoggedIn()) {
      alert('Anda harus login untuk melihat halaman ini!');
      window.location.hash = '#/login';
      return;
    }

    const storyListElement = document.getElementById('story-list');
    let stories = []; 

    // 1. Ambil daftar favorit dari IndexedDB DULU
    const favoriteStories = await FavoriteStoryDB.getAllStories();
    // 2. Buat daftar ID favorit untuk pengecekan cepat
    const favoriteIds = new Set(favoriteStories.map(s => s.id));

    try {
      const token = Auth.getUserToken();
      stories = await StoryAPI.getAllStories(token); 

      if (stories.length > 0) {
        storyListElement.innerHTML = '';
        stories.forEach(story => {
          // 3. Cek apakah story ini ada di daftar favorit
          const isFavorited = favoriteIds.has(story.id);
          // 4. Kirim status "isFavorited" ke _createStoryCard
          storyListElement.innerHTML += this._createStoryCard(story, isFavorited); 
        });
        
        // Panggil fungsi peta (yang sekarang sudah diisi)
        this._initMap(stories); 
      } else {
        storyListElement.innerHTML = '<p>Belum ada cerita untuk ditampilkan.</p>';
      }
      
    } catch (error) {
      storyListElement.innerHTML = `<p>Error: ${error.message}</p>`;
    }

    // Event listener untuk klik tombol favorit
    storyListElement.addEventListener('click', async (event) => {
      if (event.target.classList.contains('favorite-button')) {
        const storyId = event.target.dataset.id;
        const storyToFavorite = stories.find(story => story.id === storyId);
        
        if (storyToFavorite) {
          await FavoriteStoryDB.putStory(storyToFavorite); 
          alert('Cerita berhasil difavoritkan!');
          event.target.innerText = '✅ Difavoritkan'; 
          event.target.disabled = true;
        }
      }
    });
  }

  // 5. Ini adalah fungsi _createStoryCard yang BENAR
  _createStoryCard(story, isFavorited) {
    return `
      <article class="story-card">
        <img src="${story.photoUrl}" alt="Foto cerita oleh ${story.name}" class="story-image">
        
        <div class="story-info">
          <h3 class="story-author">${story.name}</h3>
          <p class="story-description">${story.description}</p>
          <p class="story-date">${new Date(story.createdAt).toLocaleDateString()}</p>
          
          ${isFavorited 
            ? `
            <button class="btn btn-outline" disabled>
              ✅ Difavoritkan
            </button>
            ` : `
            <button class="btn btn-outline favorite-button" data-id="${story.id}">
              ❤️ Favoritkan
            </button>
            `
          }
        </div>
      </article>
    `;
  }

  // 6. Ini adalah fungsi _initMap LENGKAP yang tadi kosong
  _initMap(stories) {
    const centerLat = stories.length > 0 ? stories[0].lat : -6.2088;
    const centerLon = stories.length > 0 ? stories[0].lon : 106.8456;

    const mapElement = document.getElementById('story-map');
    if (mapElement.hasAttribute('_leaflet_id')) {
      mapElement.innerHTML = '';
      delete mapElement._leaflet_id;
    }

    const map = L.map('story-map').setView([centerLat, centerLon], 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const customMarkerIcon = L.icon({
      iconUrl: markerIconPng,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });

    stories.forEach(story => {
      if (story.lat && story.lon) {
        L.marker([story.lat, story.lon], {
          icon: customMarkerIcon, 
        })
          .addTo(map)
          .bindPopup(`
            <div style="width: 150px;">
              <img src="${story.photoUrl}" alt="Foto oleh ${story.name}" style="width: 100%; height: auto; object-fit: cover;">
              <b>${story.name}</b><br>
              ${story.description.substring(0, 50)}...
            </div>
          `);
      }
    });
  }
}

export default Home;