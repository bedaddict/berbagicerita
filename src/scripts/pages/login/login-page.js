import StoryAPI from '../../data/api';
import Auth from '../../utils/auth';

class Login {
  async render() {
    return `
      <section class="login-page">
        <div class="form-container">
          <h1>Login</h1>
          <p>Selamat datang kembali! Silakan login.</p>
          
          <form id="login-form">
            <div id="error-message" class="alert" style="display: none;"></div>

            <div class="form-group">
              <label for="email">Email</label>
              <input type="email" id="email" name="email" required>
            </div>
            <div class="form-group">
              <label for="password">Password</label>
              <input type="password" id="password" name="password" required>
            </div>
            <button type="submit" class="btn btn-primary">Login</button>
          </form>
          
          <p class="auth-link">Belum punya akun? <a href="#/register">Daftar di sini</a></p>
        </div>
      </section>
    `;
  }

  async afterRender() {
    const loginForm = document.getElementById('login-form');
    const errorMessageElement = document.getElementById('error-message');

    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Ambil nilai dari input
      const email = event.target.email.value;
      const password = event.target.password.value;

      if (!email || !password) {
        alert('Email dan Password wajib diisi!');
        return;
      }

      // Kirim data ke API
      try {
        const loginResult = await StoryAPI.login({ email, password });
        
        // Jika berhasil, SIMPAN TOKEN
        Auth.saveUserToken(loginResult.token);
        
        alert('Login berhasil!');
        
        // Arahkan user ke halaman utama (Home)
        window.location.hash = '#/';

      } catch (error) {
        // Jika gagal (ditangani oleh StoryAPI.login)
        errorMessageElement.innerText = error.message;
        errorMessageElement.style.display = 'block';
      }
    });
  }
}

export default Login;