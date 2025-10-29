// src/scripts/pages/add-story/add-story-page.js

import StoryAPI from '../../data/api';
import Auth from '../../utils/auth';
import FavoriteStoryDB from '../../utils/idb-helper'; // Perlu untuk menyimpan ke outbox
import L from 'leaflet';
import markerIconPng from '../../../public/images/marker-icon.png';

// Pastikan nama Class-nya benar
class AddStory {
  async render() {
    // Ini adalah HTML untuk form Tambah Cerita
    return `
      <section class="add-story-page">
        <div class="form-container" style="text-align: center;">
          <h1>Buat Cerita Baru</h1> 
          <p>Bagikan lokasi dan ceritamu!</p>
          
          <form id="add-story-form" style="text-align: left;">
            <div id="error-message" class="alert" style="display: none;"></div>

            <div class="form-group">
              <label for="description">Deskripsi</label>
              <textarea id="description" name="description" rows="5" required></textarea>
            </div>
            
            <div class="form-group">
              <label for="photo">Upload Foto (Max 1MB)</label>
              <input type="file" id="photo" name="photo" accept="image/*" required>
            </div>

            <div class="form-group">
              <label>Pilih Lokasi dari Peta</label>
              <p><small>Klik di peta untuk menentukan lokasi ceritamu.</small></p>
              <div id="add-story-map" class="story-map"></div>
            </div>

            <input type="hidden" id="lat" name="lat">
            <input type="hidden" id="lon" name="lon">

            <button type="submit" class="btn btn-primary">Submit Cerita</button>
          </form>
        </div>
      </section>
    `;
  }

  // Ini adalah afterRender() KHUSUS untuk Tambah Cerita
  async afterRender() {
    if (!Auth.isLoggedIn()) {
      alert('Anda harus login untuk menambah cerita!');
      window.location.hash = '#/login';
      return;
    }

    // Panggil fungsi peta (ini benar)
    this._initAddStoryMap(); 

    // Logic form submit (ini benar)
    const addStoryForm = document.getElementById('add-story-form');
    const errorMessageElement = document.getElementById('error-message');

    addStoryForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      
      const description = event.target.description.value;
      const photo = event.target.photo.files[0]; 
      const lat = event.target.lat.value;
      const lon = event.target.lon.value;
      
      // Validasi
      if (!description || !photo || !lat || !lon) { 
         errorMessageElement.innerText = 'Semua field wajib diisi (termasuk pilih lokasi di peta).';
         errorMessageElement.style.display = 'block';
         return; 
      }
      if (photo.size > 1000000) { 
        errorMessageElement.innerText = 'Ukuran foto tidak boleh lebih dari 1MB.';
        errorMessageElement.style.display = 'block';
        return; 
      }
      errorMessageElement.style.display = 'none';

      // Logic Online/Offline (ini benar)
      if (navigator.onLine) { 
        console.log('Online: Mengirim cerita ke API...');
        try {
          const formData = new FormData();
          formData.append('description', description);
          formData.append('photo', photo);
          formData.append('lat', lat);
          formData.append('lon', lon);

          const token = Auth.getUserToken();
          await StoryAPI.addNewStory(formData, token);
          alert('Cerita baru berhasil ditambahkan!');
          window.location.hash = '#/'; 
        } catch (error) {
          errorMessageElement.innerText = `Gagal mengirim: ${error.message}`;
          errorMessageElement.style.display = 'block';
        }
      } else {
        console.log('Offline: Menyimpan cerita ke Outbox...');
        try {
          // Simpan foto sebagai Blob ke IndexedDB
          await FavoriteStoryDB.putStoryToOutbox({ description, photo, lat, lon });
          alert('Anda sedang offline. Cerita disimpan dan akan dikirim saat kembali online.');
          addStoryForm.reset();
          this._initAddStoryMap(); // Reset peta
        } catch (dbError) {
           errorMessageElement.innerText = `Gagal menyimpan offline: ${dbError.message}`;
           errorMessageElement.style.display = 'block';
        }
      }
    });
  } // <-- Akhir afterRender()

  // Fungsi peta (ini benar)
  _initAddStoryMap() {
    const defaultLat = -6.2088;
    const defaultLon = 106.8456;

    const mapElement = document.getElementById('add-story-map');
    if (mapElement.hasAttribute('_leaflet_id')) {
      mapElement.innerHTML = '';
      delete mapElement._leaflet_id;
    }

    const map = L.map('add-story-map').setView([defaultLat, defaultLon], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const customMarkerIcon = L.icon({
      iconUrl: markerIconPng,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });

    const marker = L.marker([defaultLat, defaultLon], {
      draggable: true,
      icon: customMarkerIcon,
    }).addTo(map);

    const latInput = document.getElementById('lat');
    const lonInput = document.getElementById('lon');
    latInput.value = defaultLat;
    lonInput.value = defaultLon;

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng(e.latlng); 
      latInput.value = lat;       
      lonInput.value = lng;      
    });

    marker.on('dragend', (e) => {
      const { lat, lng } = e.target.getLatLng();
      latInput.value = lat;       
      lonInput.value = lng;      
    });
  }
} // <-- Penutup Class AddStory

export default AddStory; // <-- Export AddStory