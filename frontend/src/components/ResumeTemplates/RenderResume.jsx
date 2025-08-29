import React from 'react'
import TemplateOne from './TemplateOne';

const RenderResume = ({ templateId, resumeData, colorPallete, containerWidth }) => {
  console.log("Template Id: ", templateId);
  console.log("resumeData: ", resumeData);
  switch (templateId) {
    case "01":
      return (
        <TemplateOne 
          resumeData={resumeData}
          colorPallete={colorPallete}
          containerWidth={containerWidth}
        />
      );

    default:
      return (
        <TemplateOne 
          resumeData={resumeData}
          colorPallete={colorPallete}
          containerWidth={containerWidth}
        />
      );
  }
}

export default RenderResume
