import Image from 'next/image';

interface HumanAnatomyPlaceholderProps {
  bodyPart: string;
}

const HumanAnatomyPlaceholder: React.FC<HumanAnatomyPlaceholderProps> = ({ bodyPart }) => {
  let imageUrl = "https://placehold.co/300x500.png"; // Default placeholder
  let altText = "Human anatomy placeholder";

  switch (bodyPart.toLowerCase()) {
    case "left-knee":
      imageUrl = "https://placehold.co/300x500/007bff/ffffff?text=Left+Knee";
      altText = "Placeholder for left knee anatomy";
      break;
    case "right-knee":
      imageUrl = "https://placehold.co/300x500/007bff/ffffff?text=Right+Knee";
      altText = "Placeholder for right knee anatomy";
      break;
    case "left-shoulder":
      imageUrl = "https://placehold.co/300x500/28a745/ffffff?text=Left+Shoulder";
      altText = "Placeholder for left shoulder anatomy";
      break;
    case "right-shoulder":
      imageUrl = "https://placehold.co/300x500/28a745/ffffff?text=Right+Shoulder";
      altText = "Placeholder for right shoulder anatomy";
      break;
    case "left-ankle":
      imageUrl = "https://placehold.co/300x500/ffc107/000000?text=Left+Ankle";
      altText = "Placeholder for left ankle anatomy";
      break;
    case "right-ankle":
      imageUrl = "https://placehold.co/300x500/ffc107/000000?text=Right+Ankle";
      altText = "Placeholder for right ankle anatomy";
      break;
    case "left-hip":
      imageUrl = "https://placehold.co/300x500/dc3545/ffffff?text=Left+Hip";
      altText = "Placeholder for left hip anatomy";
      break;
    case "right-hip":
      imageUrl = "https://placehold.co/300x500/dc3545/ffffff?text=Right+Hip";
      altText = "Placeholder for right hip anatomy";
      break;
    case "left-hand":
      imageUrl = "https://placehold.co/300x500/6610f2/ffffff?text=Left+Hand";
      altText = "Placeholder for left hand anatomy";
      break;
    case "right-hand":
      imageUrl = "https://placehold.co/300x500/6610f2/ffffff?text=Right+Hand";
      altText = "Placeholder for right hand anatomy";
      break;
    case "left-elbow":
      imageUrl = "https://placehold.co/300x500/fd7e14/000000?text=Left+Elbow";
      altText = "Placeholder for left elbow anatomy";
      break;
    case "right-elbow":
      imageUrl = "https://placehold.co/300x500/fd7e14/000000?text=Right+Elbow";
      altText = "Placeholder for right elbow anatomy";
      break;
      case "left-foot":
      imageUrl = "https://placehold.co/300x500/20c997/000000?text=Left+Foot";
      altText = "Placeholder for left foot anatomy";
      break;
      case "right-foot":
      imageUrl = "https://placehold.co/300x500/20c997/000000?text=Right+Foot";
      altText = "Placeholder for right foot anatomy";
      break;
    case "spine":
      imageUrl = "https://placehold.co/300x500/6f42c1/ffffff?text=Spine";
      altText = "Placeholder for spine anatomy";
      break;
    case "neck":
      imageUrl = "https://placehold.co/300x500/e83e8c/ffffff?text=Neck";
      altText = "Placeholder for neck anatomy";
      break;
    default:
      // Default image for unknown body parts
      imageUrl = "https://placehold.co/300x500/6c757d/ffffff?text=Unknown+Body+Part";
      altText = "Placeholder for unknown human anatomy";
  }

  return (
    <div className="flex flex-col items-center">
      <Image
        src={imageUrl}
        alt={altText}
        width={300}
        height={500}
      />
    </div>
  );
};

export default HumanAnatomyPlaceholder;