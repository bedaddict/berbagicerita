// src/scripts/pages/about/about-page.js

export default class AboutPage {
  async render() {
    return `
      <section class="about-page">
        <div class="form-container" style="text-align: center;">
          
          <h2 style="font-size: 4rem; margin-bottom: 1.5rem;">👋</h2>
          
          <h1>Halo, Kenalin!</h1>
          
          <p style="font-size: 1.2rem; margin-top: 1.5rem;">
            Aku <strong>Bila</strong>, seorang mahasiswi dari
            <br>
            <strong>Universitas Gunadarma</strong>.
          </p>
          
          <p style="margin-top: 2rem; color: #555; line-height: 1.6;">
            Senang banget kamu mampir ke aplikasi story sharing ini.
            <br>
            Salam kenal, ya!
          </p>

        </div>
      </section>
    `;
  }

  async afterRender() {
    // Tidak ada yang perlu dilakukan setelah render di halaman ini
  }
}