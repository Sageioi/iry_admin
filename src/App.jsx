import React, { useEffect, useState } from 'react';
import api from '../src/client/api.js';

const App = () => {
  const [metrics,setMetrics] = useState(null)
  const [activity,setActivity] = useState(null)
  const [health,setHealth] = useState(null)
  const [info,setInfo] = useState(null)
  const metrics_body = {
    users : true,
    memory : true,
    card : true
  }
  const activity_body = {
    cards: true,
    memories: true,
    image: true,
    video: true
  }
useEffect(
    () => {
      const get_health = async () => {
           await api.health(setHealth)
      }
      get_health()
    },[]
  )
useEffect(() => {
  const sockets = [
    api.get_user_info(setInfo),
    api.metrics(setMetrics, metrics_body),
    api.activity(setActivity, activity_body),
  ];
  return () => sockets.forEach((ws) => ws.close());
}, []);

return (
    <>
    </>
  )
}

export default App
