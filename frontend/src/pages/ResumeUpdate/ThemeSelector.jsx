import React, { useRef, useState } from 'react'
import {
  DUMMY_RESUME_DATA,
  resumeTemplates,
  themeColorPalette
} from "../../utils/data"
import { LuCircleCheckBig } from 'react-icons/lu'

const TAB_DATA = [{ label: "Templates"}, { label: "Color Palette" }];

const ThemeSelector = ({
  selectedTheme,
  setSelectedTheme,
  resumeData,
  onClose
}) => {
  const resumeRef = useRef(null);
  const [baseWidth, setBaseWidth] = useState(800)

  const [tabValue, setTabValue] = useState("Templates")
  const [selectedColorPalette, setSelectedColorPalette] = useState({
    colors: selectedTheme?.colorPalette,
    index: -1
  })
 
  const handleThemeSelection = () => {
    setSelectedTheme({
      colorPalette: selectedColorPalette?.colors,
    })
    onClose()
  }

  const updateBaseWidth = () => {
    if(resumeRef.current) {
      setBaseWidth(resumeRef.current.offsetWidth);
    }
  }

  useEffect(() => {
    updateBaseWidth();
    window.addEventListener("resize", updateBaseWidth);

    return () => {
      window.removeEventListener("resize", updateBaseWidth)
    }
  }, [])
  return (
    <div>
      
    </div>
  )
}

export default ThemeSelector
