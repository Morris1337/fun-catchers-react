import React from 'react'
import './price.scss'

export default function Price() {
  return (
    <>
    <div className='price-list'>
        <div className='price-block'>
            <h2>Pakalpojuma komplekts 1</h2>
            <h4>25 Eur</h4>
            <h6>Tika zale</h6>
            <p>Neierobežota pieeja trenažieru zālei un boksa zālei patstāvīgam darbam.</p>
        </div>
        <div className='price-block'>
            <h2>Pakalpojuma komplekts 2</h2>
            <h4>20 - 35 EUR</h4>
            <h6>Boks</h6>
            <p>20 EUR tikai boksa nodarbibas</p>
            <p>35 Eur Boks + trenažieru zale</p>
        </div>
        <div className='price-block'>
            <h2>Pakalpojuma komplekts 3</h2>
            <h4>20 - 35 EUR</h4>
            <h6>Taekwondo</h6>
            <p>20 EUR tikai Taekwondo nodarbibas</p>
            <p>35 Eur Taekwondo + trenažieru zale</p>
        </div>
        <div className='price-block'>
            <h2>Pakalpojuma komplekts 4</h2>
            <h4>35 - 45 Eur</h4>
            <h6>Fitnes</h6>
            <p>Fitnesa treniņš</p>
            <p>35 Ja bērns iet uz nodarbībām <br />
            45 Ja neviens no ģimenes locekļiem neapmeklē nodarbības</p>
        </div>
        <div className='price-block'>
            <h2>Pakalpojuma komplekts 5</h2>
            <h4>55 Eur</h4>
            <h6>Pilns abonements</h6>
            <p>Neierobežots apmeklējums jebkurā nodarbībā</p>
        </div>
    </div>
    <div className='price-list-second'>    
        <div className='price-block'>
            <h2>Bērnu komplekts 1</h2>
            <h4>35 Eur</h4>
            <p>Nodarbības bērniem no 3 līdz 5 gadiem</p>
        </div>
        <div className='price-block'>
            <h2>Bērnu komplekts 2</h2>
            <h4>45 Eur</h4>
            <p>Nodarbības bērniem no 6 līdz 10 gadiem</p>
        </div>
        <div className='price-block'>
            <h2>1 Apmeklejuma</h2>
            <h4>5 - 10 EUR</h4>
            <p>5 EUR Vienreizējs boksa vai sporta zāles apmeklējums</p>
            <p>10 EUR Vienreizējs grupu treniņu apmeklējums</p>
        </div>
        {/* <div className='price-block'>
            <h2></h2>
            <h4></h4>
            <p></p>
        </div> */}
        {/* <div className='price-block'>
            <h2></h2>
            <h4></h4>
            <p></p>
        </div> */}
    </div>
    </>
  )
}
