import React from 'react'

const ContactInfo = ({ icon, iconBG, value }) => {
  return (
    <div className=''>
      <div 
        className=''
        style={{ backgroundColor: iconBG }}
      >
        {icon}
      </div>

      <p className='flex-1 text-[12px] font-medium break-all'>{value}</p>
    </div>
  )
}

export default ContactInfo
