export const saveAuth = (token, username) => {
  localStorage.setItem('token', token)
  localStorage.setItem('username', username)
}

export const clearAuth = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
}

export const getUsername = () => localStorage.getItem('username')

export const isLoggedIn = () => !!localStorage.getItem('token')