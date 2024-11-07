import React from 'react'
import './main.scss'
import StartSection from './Main-Components/Start-Section/Start-Section'
import MainTop from './Main-Components/Main-Top/Main-Top'

export default function Main() {
  return (
    <div className='main'>
        <MainTop></MainTop>
        <StartSection></StartSection>
    </div>
  )
}
