// Lokal geliştirmede .env.development.local içinde REACT_APP_API_ROOT ile değiştirilebilir.
export default function getApiRoot() {
  return process.env.REACT_APP_API_ROOT || "https://qrandevu.com/service/api/"
}
