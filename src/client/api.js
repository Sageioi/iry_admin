
const BASE_URL = import.meta.env.VITE_API_URL || 'ws://localhost:8000'
const HTTP_URL = 'http://localhost:8000'

const https_request = async (PATH, {onResponse}) => {
     if (typeof onResponse !== "function") {
    throw new Error("ws_request: onResponse must be a function");
  }
    try {
    const res = await fetch(`${HTTP_URL}/${PATH}`,
        {
           headers : { 'Content-Type': 'application/json' },
           method : "GET",
        }
        )
    const data = await res.json()
    onResponse(data.status)
    }
    catch (error) {
        console.log(error)
    }
}
const ws_request = (path, { body, onResponse, onError } = {}) => {
  if (typeof onResponse !== "function") {
    throw new Error("ws_request: onResponse must be a function");
  }
  const ws = new WebSocket(`${BASE_URL}/${path}`);

  ws.onopen = () => {
    if (body != null) ws.send(JSON.stringify(body));
  };
  ws.onmessage = (e) => {
    try {
      onResponse(JSON.parse(e.data));
    } catch (err) {
      console.error("Bad WS message:", err);
    }
  };
  ws.onerror = (err) => onError?.(err) ?? console.error(err);
  ws.onclose = () => console.log("Connection closed.");

  return ws;
};


const api = { 
health : (onResponse) =>
  https_request("status", {onResponse} ),

get_user_info : (onResponse) =>
  ws_request("users_info/get_user_info", { onResponse }),

metrics : (onResponse, body) =>
  ws_request("metrics/model_metrics", { body, onResponse }),

 activity : (onResponse, body) =>
  ws_request("metrics/activity_metrics", { body, onResponse }),
}
export default api;