import StoryAPI from '../../data/api'; // <-- IMPORT API KITA

class Register {
  async render() {
    // ... (Bagian render() biarkan saja, jangan diubah) ...
    return `
      <section class="register-page">
        <div class="form-container">
          <h1>Buat Akun Baru</h1>
          <p>Daftar untuk mulai berbagi cerita lokasimu.</p>
          
          <form id="register-form">
            <div id="error-message" class="alert" style="display: none;"></div>

            <div class="form-group">
              <label for="name">Nama</label>
              <input type="text" id="name" name="name" required>
            </div>
            <div class="form-group">
              <label for="email">Email</label>
              <input type="email" id="email" name="email" required>
            </div>
            <div class="form-group">
              <label for="password">Password</label>
              <input type="password" id="password" name="password" minlength="8" required>
            </div>
            <button type="submit" class="btn btn-primary">Daftar</button>
          </form>
          
          <p class="auth-link">Sudah punya akun? <a href="#/login">Login di sini</a></p>
        </div>
      </section>
    `;
  }

  async afterRender() {
    // --- INI BAGIAN BARU ---
    const registerForm = document.getElementById('register-form');
    const errorMessageElement = document.getElementById('error-message');

    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault(); // Mencegah form reload halaman

      // Ambil nilai dari input
      const name = event.target.name.value;
      const email = event.target.email.value;
      const password = event.target.password.value;

      // Validasi minimal
      if (!name || !email || !password) {
        alert('Semua field wajib diisi!');
        return;
      }
      if (password.length < 8) {
        alert('Password minimal harus 8 karakter');
        return;
      }

      // Kirim data ke API
      try {
        const response = await StoryAPI.register({ name, email, password });
        
        // Jika berhasil
        alert(response.message); // "User Created"
        
        // Arahkan user ke halaman login
        window.location.hash = '#/login';

      } catch (error) {
        // Jika gagal (ditangani oleh StoryAPI.register)
        errorMessageElement.innerText = error.message;
        errorMessageElement.style.display = 'block';
      }
    });
  }
}

export default Register;