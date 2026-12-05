
const BASE_URL = 'ws://localhost:8000'

const https_request = () => {

}
const ws_request = (PATH,BODY, onResponse) => {
    const ws = new WebSocket(`${BASE_URL}/${PATH}`)
    ws.onopen = ()=> {
        console.log("Connection open !!!")
        if (BODY != null) ws.send(JSON.stringify(BODY))
    }
    ws.onmessage=(e)=>{onResponse(e.data);}
    ws.onerror=(err) => console.log(err)
    ws.onclose=()=>console.log("Connection closed.")
    }

const api = { 
    get_user_info : (onResponse) => ws_request("users_info/get_user_info",onResponse),
    metrics : (onResponse,body) => ws_request("metrics/model_metrics",body,onResponse),
    activity : (onResponse,body) => ws_request("metrics/activity_metrics",body,onResponse),
}
export default api;