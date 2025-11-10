import { ServicePathPrefix } from 'types/config';

const API = {
  STATIC_CONTENT_UPLOAD: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/media-content/signed-url`,
    method: 'POST'
  }
};
export default API;
