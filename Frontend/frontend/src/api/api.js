import { IS_DEMO, demoAdapter } from "../demo/demoMode";

import axios from "axios";

const api = axios.create({
  ...(IS_DEMO ? { adapter: demoAdapter } : {}),
  baseURL: "http://localhost:3000/api",
});

export default api;

