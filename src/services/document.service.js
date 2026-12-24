import axios from "axios";
import authHeader from "./auth-header";
import getApiRoot from "./api-root";
import tokenControl from "./axios-401-response-interceptor";

tokenControl();

const API_URL = getApiRoot() + "Document/";

const getFiles = (clientId) => {
  return axios.get(API_URL + 'GetFiles?clientId=' + clientId, { headers: authHeader() });
}

const deleteDocument = (publicId) => {
  return axios.get(API_URL + 'DeleteDocument?publicId=' + encodeURIComponent(publicId), { headers: authHeader() });
}

const downloadAll = (clientId) => {
  return axios.get(API_URL + 'Download?clientId=' + clientId, { headers: authHeader() });
}

const upload = (formData) => {
  return axios.post(API_URL + 'Upload', formData, { headers: authHeader() });
}

export default {
  getFiles,
  deleteDocument,
  downloadAll,
  upload,
};
