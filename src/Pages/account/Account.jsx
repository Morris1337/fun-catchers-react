import React, {useState, useEffect} from 'react'
import Profile from './profile/Profile'

export default function Account() {
    const [content, setContent] = useState(<Profile />)

    const showProfile = () => setContent(<Profile />);
  return (
    <div>
        <div className='block-profile-menu'>
            <ul>
                <li><button onClick={showProfile}>Profile</button></li>
                <li>Manie activitates</li>
                <li></li>
                <li></li>
                <li></li>
            </ul>
        </div>
        <div className='block-profile-content'>
            {content}
        </div>
    </div>
  )
}
