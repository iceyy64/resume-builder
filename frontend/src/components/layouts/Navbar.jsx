import React from 'react'
import ProfileInfoCard from "../Cards/ProfileInfoCard";
import { Link } from 'react-router-dom';

const Navbar = ({activeMenu}) => {
  return (
    <div className='h-16 bg-white border border-b border-gray-200/50 backdrop-blur-[2px] py2.5 px-4 md:px-0 sticky top-0 z-30'>
      <div className='container flex items-center justify-between'>
        <Link to='/dashboard'>
          <h2 className='text-lg px-4 md:text-xl font-medium text-black leading-5'>
            Resume Builder
          </h2>
        </Link>

        <ProfileInfoCard />
      </div>
    </div>
  )
}

export default Navbar
