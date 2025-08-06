import React from 'react'
import Price from './Price/Price.jsx'
import UpcomingActivities from '../../Components/Main/Main-Components/UpcomingActivities/UpcomingActivities.jsx'
import Grafik from './Grafik/Grafik.jsx'

export default function Pakalpojumi() {
  return (
    <div>
        <UpcomingActivities></UpcomingActivities>
        <Price></Price>
        <Grafik></Grafik>
    </div>
  )
}
