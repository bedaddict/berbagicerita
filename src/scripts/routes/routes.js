import HomePage from '../pages/home/home-page';
import AboutPage from '../pages/about/about-page';
import Login from '../pages/login/login-page';
import Register from '../pages/register/register-page';
import AddStory from '../pages/add-story/add-story-page';
import Favorites from '../pages/favorites/favorites-page';

const routes = {
  '/': new HomePage(),
  '/about': new AboutPage(),
  '/favorites': new Favorites(),
  '/login': new Login(),
  '/register': new Register(),
  '/add-story': new AddStory(),
};

export default routes;