const Auth = {
  isLoggedIn() {
    return !!this.getUserToken();
  },

  saveUserToken(token) {
    localStorage.setItem('userToken', token);
  },

  getUserToken() {
    return localStorage.getItem('userToken');
  },

  removeUserToken() {
    localStorage.removeItem('userToken');
  },
};

export default Auth;