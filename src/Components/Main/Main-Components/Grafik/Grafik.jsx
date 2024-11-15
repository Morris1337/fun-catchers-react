import React from 'react'
import './grafik.scss'

export default function Grafik() {
  return (
    <>
        <h2>
            Grafik
        </h2>
        <div className='grafik-table-block'>
            <iframe src="https://docs.google.com/spreadsheets/d/e/2PACX-1vTDTTrxVZAIkJEsEhqn_A0zYnvdu-gVTTQkY8Y3f6_nNat52lp8e493Nm5saWFc-73CUNaklHPJ23wt/pubhtml?gid=0&amp;single=true&amp;widget=true&amp;headers=false"
                className='grafik-table'
            >   
            </iframe>
        </div>
    </>
)
}
