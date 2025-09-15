export function saveToken(token: string) {
  localStorage.setItem('token', token);
}

export function clearToken() {
  localStorage.removeItem('token');
}

export function isAuthed(): boolean {
  return !!localStorage.getItem('token');
}

