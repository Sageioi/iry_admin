import React, { useEffect, useState } from 'react';
import api from '../src/client/api.js';

const App = () => {
  const [metrics,setMetrics] = useState(null)
  const [activity,setActivity] = useState(null)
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
      const get_user_info = async () => {
        await Promise.all([await api.get_user_info(setInfo),
        await api.metrics(setMetrics,metrics_body),
        await api.activity(setActivity,activity_body)])
        console.log(activity)
      }
      get_user_info()
      const id = setInterval(get_user_info,5000)
      return () => clearInterval(id)
    },[info,metrics,activity]
  )
  
  return (
    <>
    </>
  )
}

export default App
