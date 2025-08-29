import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, useParams} from 'react-router-dom'
import {
  LuArrowLeft,
  LuCircleAlert,
  LuDownload,
  LuPalette,
  LuSave,
  LuTrash2
} from "react-icons/lu"
import toast from "react-hot-toast"
import DashboardLayout from '../../components/layouts/DashboardLayout'
import TitleInput from '../../components/inputs/TitleInput'
import { useReactToPrint } from "react-to-print"
import axiosInstance from '../../utils/axiosInstance'
import Modal from "../../components/Modal"
import ThemeSelector from './ThemeSelector'

import ProfileInfoForm from './Forms/ProfileInfoForm'
import ContactInfoForm from './Forms/ContactInfoForm'
import WorkExperienceForm from './Forms/WorkExperienceForm'
import SkillsInfoForm from './Forms/SkillsInfoForm'
import EducationDetailsForm from './Forms/EducationDetailsForm'
import ProjectDetailForm from './Forms/ProjectDetailForm'
import CertificationInfoForm from './Forms/CertificationInfoForm'
import AdditionalInfoForm from './Forms/AdditionalInfoForm'
import RenderResume from '../../components/ResumeTemplates/RenderResume'

import StepProgress from '../../components/StepProgress'
import { API_PATHS } from '../../utils/apiPaths'
import { fixTailwindColors } from '../../utils/helper'
import { captureElementAsImage } from '../../utils/helper'
import { dataURLtoFile } from '../../utils/helper'

const EditResume = () => {
  const { resumeId } = useParams();
  const navigate = useNavigate();

  const resumeRef = useRef(null);
  const resumeDownloadRef = useRef(null);

  const [baseWidth, setBaseWidth] = useState(800);

  const [ openThemeSelector, setOpenThemeSelector ] = useState(false);

  const [openPreviewModal, setOpenPreviewModal ] = useState(false);

  const [currentPage, setCurrentPage] = useState("profile-info");
  const [ progress, setProgress ] = useState(0);
  const [ resumeData, setResumeData ] = useState({
    title: "",
    thumbnailLink: "",
    profileInfo: {
      profileImg: null,
      profilePreviewUrl: "",
      fullName: "",
      designation: "",
      summary: ""
    },
    template: {
      theme: "",
      colorPallete: "",
    },
    contactInfo: {
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      website: ""
    },
    workExperience: [
      {
        company: "",
        role: "",
        startDate: "",
        endDate: "",
        descritption: "", 
      },
    ],
    education: [
      {
        degree: "",
        institution: "",
        startDate: "",
        endDate: ""
      }
    ],
    skills: [
      {
        name: "",
        progress: 0
      }
    ],
    projects: [
      {
        title: "",
        descritption: "",
        github: "",
        liveDemo: "",
      }
    ],
    certifications: [
      {
        title: "",
        issuer: "",
        year: ""
      }
    ],
    languages: [ 
      {
        name: "",
        progress: 0
      }
    ],
    interests: [""],
  });

  const [error, setError ] = useState("");
  const [isLoading, setisLoading] = useState(false);

  const validateAndNext = (e) => {
    const errors = [];

    switch(currentPage) {
      case "profile-info":
        const { fullName, designation, summary } = resumeData.profileInfo;
        if(!fullName.trim()) errors.push("Full Name is required");
        if(!designation.trim()) errors.push("Designation is required");
        if(!summary.trim()) errors.push("Summary is required");
        break;

      case "contact-info":
        const { email, phone } = resumeData.contactInfo

        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errors.push("Valid email is required.");
        }

        if (!phone.trim() || !/^\d{10}$/.test(phone)) {
          errors.push("Valid 10-digit phone number is required.");
        }
        break;
      
      case "work-experience":
        resumeData.workExperience.forEach(
          ({ company, role, startDate, endDate }, index) => {
            if(!company.trim())
              errors.push(`Company is required in experience ${index + 1}`)
            if(!role.trim())
                errors.push(`Role is required in experience ${index + 1}`)
            if(!startDate || !endDate)
                errors.push(`Start and End dates are required in experience ${index + 1}`)
          }
        );
        break;
      
      case "education-info":
        resumeData.education.forEach(
          ({ degree, institution, startDate, endDate }, index) => {
            if(!degree.trim())
              errors.push(`Degree is required in education ${index + 1}`)
            if(!institution.trim())
              errors.push(`Institution is required in education ${index + 1}`)
            if(!startDate || !endDate)
              errors.push(
                `Start and End dates are required in education ${index 
                + 1}`
              );
          }
        );
        break;

      case "skills":
        resumeData.skills.forEach(({ name, progress }, index) => {
          if(!name.trim()) errors.push(`Skill name is required in skill ${index + 1}`);
          if(progress < 1 || progress > 100)
            errors.push(
              `Skill progress must be between 1 and 100 in skill ${index + 1}`
            );
        });
        break;

      case "projects":
        resumeData.projects.forEach(({ title, descritption }, index) => {
          if(!title.trim())
            errors.push(`Project title is required in project ${index + 1}`)
          if(!descritption.trim())
            errors.push(
              `Project description is required in project ${index + 1}`
            )
        });
        break;

      case "certifications":
        resumeData.certifications.forEach(({ title, issuer }) => {
          if(!title.trim())
            errors.push(
              `Certifications title is required in certifications ${index + 1}`
            )
          
          if(!issuer.trim())
              errors.push(`Issuer is required in certifications ${index + 1}`)
        });
        break;

      case "additionalInfo":
        if(resumeData.languages.length === 0 || !resumeData.languages[0].name?.trim())
          errors.push("At least one language is required")
        if(resumeData.interests.length === 0 || !resumeData.interests[0].name?.trim())
          errors.push("At least one interest is required")
        break;

      default:
        break;
    }

    if(errors.length > 0) {
      setError(errors.join(", "));
      return;
    }

    setError("");
    goToNextStep();
  }

  const goToNextStep = () => {
    const pages = [
      "profile-info",
      "contact-info",
      "work-experience",
      "education-info",
      "skills",
      "projects",
      "certifications",
      "additionalInfo"
    ]

    if(currentPage === "additionalInfo") setOpenPreviewModal(true);

    const currentIndex = pages.indexOf(currentPage);
    if (currentIndex !== -1 && currentIndex < pages.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentPage(pages[nextIndex])

      const percent = Math.round((nextIndex/ (pages.length - 1)) * 100);
      setProgress(percent);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const goBack = () => {
    const pages = [
      "profile-info",
      "contact-info",
      "work-experience",
      "education-info",
      "skills",
      "projects",
      "certifications",
      "additionalInfo"
    ];

    if(currentPage === "profile-info") navigate("/dashboard");

    const currentIndex = pages.indexOf(currentPage);
    if(currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentPage(pages[prevIndex]);

      const percent = Math.round((prevIndex / (pages.length - 1)) * 100);
      setProgress(percent);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const renderForm = () => {
    switch (currentPage) {
      case "profile-info":
        return (
          <ProfileInfoForm 
            profileData={resumeData?.profileInfo}
            updateSection={(key, value) => {
              updateSection("profileInfo", key, value);
            }}
            onNext={validateAndNext}
          />
        )
      
      case "contact-info":
        return (
          <ContactInfoForm 
            contactInfo={resumeData?.contactInfo}
            updateSection={(key, value) => {
              updateSection("contactInfo", key, value);
            }}
          />
        )

      case "work-experience":
        return (
          <WorkExperienceForm
            workExperience={resumeData?.workExperience}
            updateArrayItem={(index, key, value) => {
              updateArrayItem("workExperience", index, key, value)
            }}
            addArrayItem={(newItem) => addArrayItem("workExperience", newItem)}
            removeArrayItem={(index) => 
              removeArrayItem("workExperience", index)
            }
          />
        )

        case "skills":
          return (
            <SkillsInfoForm
              skillsInfo={resumeData?.skills}
              updateArrayItem={(index, key, value) => {
                updateArrayItem("skills", index, key, value);
              }}
              addArrayItem={(newItem) => addArrayItem("skills", newItem)}
              removeArrayItem={(index) => removeArrayItem("skills", index)}
            />
          )

      case "education-info":
        return (
          <EducationDetailsForm
            educationInfo={resumeData?.education}
            updateArrayItem={(index, key, value) => {
              updateArrayItem("education", index, key, value)
            }}
            addArrayItem={(newItem) => addArrayItem("education", newItem)}
            removeArrayItem={(index) => removeArrayItem("education", index)}
          />
        )

      case "projects":
        return (
          <ProjectDetailForm 
            projectInfo={resumeData?.projects}
            updateArrayItem={(index, key, value) => {
              updateArrayItem("projects", index, key, value)
            }}
            addArrayItem={(newItem) => addArrayItem("projects", newItem)}
            removeArrayItem={(index) => removeArrayItem("projects", index)}
          />
        )

      case "certifications":
        return (
          <CertificationInfoForm 
            certifications={resumeData?.certifications}
            updateArrayItem={(index, key, value) => {
              updateArrayItem("certifications", index, key, value)
            }}
            addArrayItem={(newItem) => addArrayItem("certifications", newItem)}
            removeArrayItem={(index) => 
              removeArrayItem("certifications", index)
            }
          />
        )

      case "additionalInfo":
        return (
          <AdditionalInfoForm 
            languages={resumeData.languages}
            interests={resumeData.interests}
            updateArrayItem={(section, index, key, value) => 
              updateArrayItem(section, index, key, value)
            }
            addArrayItem={(section, newItem) => addArrayItem(section, newItem)}
            removeArrayItem={(section, index) =>
              removeArrayItem(section, index)
            }
          />
        )
      default:
        return null
    }
  }

  const updateSection = (section, key, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section] : {
        ...prev[section],
        [key]: value,
      }
    }))
  }

  const updateArrayItem = (section, index, key, value) => {
    setResumeData((prev) => {
      const updatedArray = [...prev[section]];

      if(key === null) {
        updatedArray[index] = value
      } else {
        updatedArray[index] = {
          ...updatedArray[index],
          [key]: value
        }
      }

      return {
        ...prev,
        [section]: updatedArray
      }
    })
  }

  const addArrayItem = (section, newItem) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: [...prev[section], newItem]
    }))
  }

  const removeArrayItem = (section, index) => {
    setResumeData((prev) => {
      const updatedArray = [...prev[section]];
      updatedArray.splice(index, 1)
      return {
        ...prev,
        [section]: updatedArray
      }
    })
  }

  const fetchResumeDetailsById = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.RESUME.GET_BY_ID(resumeId)
      )

      if(response.data && response.data.profileInfo) {
        const resumeInfo = response.data;

        setResumeData((prevState) => ({
          ...prevState,
          title: resumeInfo?.title || 'Untitled',
          template: resumeInfo?.template || prevState?.template,
          profileInfo: resumeInfo?.profileInfo || prevState?.profileInfo,
          contactInfo: resumeInfo?.contactInfo || prevState?.contactInfo,
          workExperience: resumeInfo?.workExperience || prevState?.workExperience,
          education: resumeInfo?.education || prevState?.education,
          skills: resumeInfo?.skills || prevState?.skills,
          projects: resumeInfo?.projects || prevState?.projects,
          certifications: resumeInfo?.certifications || prevState?.certifications,
          languages: resumeInfo?.languages || prevState?.languages,
          interests: resumeInfo?.interets || prevState?.interests
        }));
      }
    } catch (error) {
      console.error("Error fetching resume", error);
    }
  }

  const uploadResumeImages = async () => {
    try {
      setisLoading(true)

      fixTailwindColors(resumeRef.current)
      const imageDataUrl = await captureElementAsImage(resumeRef.current)

      const thumbnailfile = dataURLtoFile(
        imageDataUrl,
        `resume-${resumeId}.png`
      )

      const profileImageFile = resumeData?.profileInfo?.profileImg || null

      const formData = new FormData();
      if(profileImageFile) formData.append("profileImage", profileImageFile);
      if(thumbnailfile) formData.append("thumbnail", thumbnailfile)

      const uploadResponse = await axiosInstance.put(
        API_PATHS.RESUME.UPLOAD_IMAGE(resumeId),
        formData,
        { headers: { "Content-Type": "multipart/form-data" }}
      )

      const { thumbnailLink, profilePreviewUrl } = uploadResponse.data;

      console.log("RESUME_DATA__", resumeData);

      await updateResumeDetails(thumbnailLink, profilePreviewUrl);

      toast.success("Resume Updated Successfully")
      navigate("/dashbpard")
    } catch (error) {
      console.error("Error uploading images: ", error);
      toast.error("Failed to upload images")
    } finally {
      setisLoading(false);
    }
  }

  const updateResumeDetails = async (thumbnailLink, profilePreviewUrl) => {
    try {
      setisLoading(true);

      const response = await axiosInstance.put(
        API_PATHS.RESUME.UPDATE(resumeId),
        {
          ...resumeData,
          thumbnailLink: thumbnailLink || "",
          profileInfo: {
            ...resumeData.profileInfo,
            profilePreviewUrl: profilePreviewUrl || "",
          }
        }
      )
    } catch (error) {
      console.error("Error capturing image:", error)
    } finally {
      setisLoading(false)
    }
  }

  const handleDeleteResume = async () => {}

  const reactToPrintFn = useReactToPrint({ contentRef: resumeDownloadRef});

  const updateBaseWidth = () => {
    if(resumeRef.current) {
      setBaseWidth(resumeRef.current.offsetWidth);
    }
  }

  useEffect(() => {
    updateBaseWidth();
    window.addEventListener("resize", updateBaseWidth);

    if(resumeId) {
      fetchResumeDetailsById();
    }

    return () => {
      window.removeEventListener("resize", updateBaseWidth);
    }
  }, [])

  return (
    <DashboardLayout>
      <div className='container mx-auto'>
        <div className='flex items-center justify-between gap-5 bg-white rounded-lg border border-purple-100 py-3 px-4 mb-4'>
          <TitleInput
            title={resumeData.title}
            setTitle={(value) => 
              setResumeData((prevState) => ({
                ...prevState,
                title: value,
              }))
            }
          />

          <div className='flex items-center gap-4'>
            <button
             className='btn-small-light'
             onClick={() => setOpenThemeSelector(true)}
            >
              <LuPalette className="text-[16px]" />
              <span className='hidden md:block'>Change Theme</span>
            </button>

            <button className='btn-small-light' onClick={handleDeleteResume}>
              <LuTrash2 className='text-[16px]' />
              <span className='hidden md:block'>Delete</span>
            </button>

            <button
              className='btn-small-light'
              onClick={() => setOpenPreviewModal(true)}
            >
              <LuDownload className='text-[16px]' />
              <span className='hidden md:block'>Preview & Download</span>
            </button>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div className='bg-white rounded-lg border border-purple-100 overflow-hidden'>

            <StepProgress progress={progress} />

            {renderForm()}

            <div className='mx-5'>
              {error && (
                <div className='flex items-center gap-2 text-[11px] font-medium text-amber-600 bg-amber-100 px-2 py-0.5 my-1 rounded'>
                  <LuCircleAlert className='text-md' /> {error}
                </div>
              )}

              <div className='flex items-end justify-end gap-3 mt-3 mb-5'>
                <button
                 className='btn-small-light'
                 onClick={goBack}
                 disabled={isLoading}
                >
                  <LuArrowLeft className='text-[16px]' />
                  Back
                </button>
                <button
                  className='btn-small-light'
                  onClick={uploadResumeImages}
                  disabled={isLoading}
                >
                  <LuSave className='text-[16px]' />
                  {isLoading ? "Updating..." : "Save & Exit"}
                </button>
                <button
                  className='btn-small'
                  onClick={validateAndNext}
                  disabled={isLoading}
                >
                  {currentPage === 'additionalInfo' && (
                    <LuDownload className='text-[16px]' />
                  )}

                  {currentPage === 'additionalInfo'
                    ? "Preview & Download"
                    : "Next"}
                  
                  {currentPage !== 'additionalInfo' && (
                    <LuArrowLeft className='text-[16px] rotate-180' />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div ref={resumeRef} className='h-[100vh]'>
            <RenderResume 
              templateId={resumeData?.template?.theme || ""}
              resumeData={resumeData}
              colorPallete={resumeData?.template?.colorPallete || []}
              containerWidth={baseWidth}
            />
          </div>
        </div>
      </div>

      <Modal
        isOpen={openThemeSelector}
        onClose={() => setOpenThemeSelector(false)}
        title="Change Theme"
      >
        <div className='w-[90vw] h-[80vh]'>
          <ThemeSelector 
            selectedTheme={resumeData?.template}
            setSelectedTheme={(value) => ({
              ...prevState,
              template: value || prevState.template
            })}
            resumeData={null}
            onClose={() => setOpenThemeSelector(false)}
          />
        </div>
      </Modal>
    </DashboardLayout>
  )
}

export default EditResume
