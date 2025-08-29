import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../utils/axiosInstance'
import DashboardLayout from '../../components/layouts/DashboardLayout'
import ResumeSummaryCard from '../../components/Cards/ResumeSummaryCard'
import CreateResumeForm from './CreateResumeForm'
import Modal from "../../components/Modal"
import { API_PATHS } from '../../utils/apiPaths'
import {LuCirclePlus} from 'react-icons/lu'
import moment from 'moment'

const Dashboard = () => {
  const navigate = useNavigate();

  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [allResumes, setAllResumes] = useState(null);

  const fetchAllResumes = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.RESUME.GET_ALL);
      setAllResumes(response.data);
      console.log("API data: ", response.data);
    } catch (error) {
      console.error('Error fetching resumes', error);
    }
  }

  useEffect(() => {
    fetchAllResumes();
  }, []);
  return <DashboardLayout>
    <div className='grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-7 pt-1 pb-6 px-4 md:px-0' >
      <div 
        className='flex flex-col items-center justify-center gap-4 p-6 h-[300px] bg-white rounded-xl border border-purple-200 hover:border-purple-400 hover:shadow-lg hover:bg-purple-50 cursor-pointer transition-all duration-200 ease-in-out'
        onClick={() => setOpenCreateModal(true)}
      >
        <div className='w-14 h-14 flex items-center justify-center bg-purple-100 rounded-2xl'>
          <LuCirclePlus className='text-3xl text-purple-500' />
        </div>

        <h3 className='text-lg font-medium text-gray-800 text-center'>Add New Resume</h3>
      </div>

      {allResumes?.map((resume) => (
        <ResumeSummaryCard 
          key={resume?._id}
          imgUrl={resume?.thumbnailLink || null}
          title={resume.title}
          lastUpdated={
            resume?.updatedAt
              ? moment(resume.updatedAt).format("Do MMM YYYY")
              : ""
          }
          onSelect={() => navigate(`/resume/${resume?._id}`)}
        />
      ))}
    </div>

    <Modal
      isOpen={openCreateModal}
      onClose={() => {
        setOpenCreateModal(false);
      }}
    >
      <div>
        <CreateResumeForm />
      </div>
    </Modal>
  </DashboardLayout>
  
}

export default Dashboard
