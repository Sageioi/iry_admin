import React, { useEffect, useState } from 'react';
import api from '../src/client/api.js';
import iry from '../src/assets/iry.png'
const App = () => {
  const [metrics, setMetrics] = useState(null)
  const [activity, setActivity] = useState(null)
  const [health, setHealth] = useState(null)
  const [users,setUsers] = useState(0)
  const [cards,setCards] = useState(0)
  const [mem,setMem] = useState(0)
  const metrics_body = {
    users: true,
    memory: true,
    card: true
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
    }, []
  )
  useEffect(() => {
    const sockets = [
      api.metrics(setMetrics, metrics_body),
      api.activity(setActivity, activity_body),
    ];
    if (metrics != null){
    setUsers(metrics.users)
    setCards(metrics.card)
    setMem(metrics.memory)
    }
    return () => sockets.forEach((ws) => ws.close());
  }, [metrics, activity]);
  useEffect(() => {
    console.log(cards)
    console.log(mem)
    console.log(users)
    console.log(activity)
    console.log(health)
  },[metrics, activity]
  )


  return ( health ? (
    <div className='w-full h-screen  bg-white flex justify-center align-middle'>
      <div className='w-400 h-100 grid grid-cols-1 text-6xl '>
        <div className=' flex justify-center items-center bg-orange-400 m-2 p-4'><span className='tracking-wide font-medium text-white'>The Aftermath</span></div>
        
       <div className=' flex justify-center items-center '><span className='font-medium text-orange-400'>{users} users have signed up and started using the app.</span></div>
        <div className=' flex justify-center items-center '><span className='font-medium text-orange-400'>{mem} memories created in total.</span></div>
        <div className=' flex justify-center items-center '><span className='font-medium text-orange-400'>{cards} cards created in total.</span></div>
        <div className=' flex justify-center align-middle'><img src={iry} className='transform-content  delay-100 hover:-translate-y-2.5 transition-all shadow-2xl leading-2 ring-1 ring-orange-400 m-2 object-fill  rounded-full h-40 w-40' /></div>
        
      </div>
    </div> ): (
      <>
      <div className='justify-center grid grid-cols-1 items-center min-h-screen space-y-4'>
      <div className=' flex justify-center items-center '><span className='font-medium text-6xl text-orange-400'>Something is wrong.</span></div>
      <div className=' flex justify-center align-middle'><img src={iry} className='transform-content  delay-100 hover:-translate-y-2.5 transition-all shadow-2xl leading-2 ring-1 ring-orange-400 m-2 object-fill  rounded-full h-40 w-40' /></div>
       </div> </>
    ))
}

export default App
