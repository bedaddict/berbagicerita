import FavoriteStoryDB from '../../utils/idb-helper';

class Favorites {
  async render() {
    return `
      <section class="home-page favorites-page">
        <h1>Cerita Favoritku</h1>
        
        <div class="search-container">
          <input type="text" id="search-favorite" placeholder="Cari cerita favorit...">
        </div>

        <div id="favorite-story-list" class="story-list">
          <p>Memuat cerita favorit...</p>
        </div>
      </section>
    `;
  }

  async afterRender() {
    // Panggil render list pertama kali (tanpa filter)
    await this._renderFavoriteList(); 

    // Event listener untuk tombol Hapus
    const storyListElement = document.getElementById('favorite-story-list');
    storyListElement.addEventListener('click', async (event) => {
      if (event.target.classList.contains('delete-button')) {
        const storyId = event.target.dataset.id;
        
        if (confirm('Yakin ingin menghapus cerita ini dari favorit?')) {
          await FavoriteStoryDB.deleteStory(storyId); 
          alert('Cerita dihapus dari favorit.');
          // Render ulang list SETELAH menghapus
          // Ambil query saat ini dari input search agar filter tetap aktif
          const currentQuery = document.getElementById('search-favorite').value.toLowerCase();
          await this._renderFavoriteList(currentQuery); 
        }
      }
    });

    // Event listener untuk Search Input
    const searchInput = document.getElementById('search-favorite');
    searchInput.addEventListener('input', async (event) => {
      const query = event.target.value.toLowerCase(); 
      await this._renderFavoriteList(query); // Panggil render list DENGAN filter
    });
  }

  // --- HANYA SATU FUNGSI INI (SUDAH BISA FILTER) ---
  async _renderFavoriteList(query = '') { 
    const storyListElement = document.getElementById('favorite-story-list');
    storyListElement.innerHTML = '<p>Memuat cerita favorit...</p>'; 
    
    try {
      let stories = await FavoriteStoryDB.getAllStories(); 

      // Filter jika ada query
      if (query) {
        stories = stories.filter(story => 
          story.name.toLowerCase().includes(query) || 
          story.description.toLowerCase().includes(query)
        );
      }

      // Render hasil
      if (stories.length > 0) {
        storyListElement.innerHTML = '';
        stories.forEach(story => {
          storyListElement.innerHTML += this._createStoryCard(story);
        });
      } else {
        storyListElement.innerHTML = `<p>Tidak ada cerita favorit ${query ? `yang cocok dengan "${query}"` : 'untuk ditampilkan.'}</p>`;
      }
    } catch (error) {
      storyListElement.innerHTML = `<p>Error: ${error.message}</p>`;
    }
  }

  // --- HANYA SATU FUNGSI INI (SUDAH ADA TOMBOL HAPUS) ---
  _createStoryCard(story) {
    return `
      <article class="story-card">
        <img src="${story.photoUrl}" alt="Foto cerita oleh ${story.name}" class="story-image">
        <div class="story-info">
          <h3 class="story-author">${story.name}</h3>
          <p class="story-description">${story.description}</p>
          <p class="story-date">${new Date(story.createdAt).toLocaleDateString()}</p>
          
          <button class="btn btn-danger delete-button" data-id="${story.id}">
            ❌ Hapus Favorit
          </button>
        </div>
      </article>
    `;
  }
} // <-- Penutup Class Favorites

export default Favorites;