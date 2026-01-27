interface SigmaProps {
    className?: string
  }
  
  const Sigma: React.FC<SigmaProps> = ({ className }) => {
    return (
      <svg
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
        viewBox="0 0 24 24"
        strokeLinecap="round"
        strokeLinejoin="round"
        height="24px"
        width="24px"
        className={className ?? ""}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M18 16v2a1 1 0 0 1 -1 1h-11l6 -7l-6 -7h11a1 1 0 0 1 1 1v2"></path>
      </svg>
    )
  }
  
  export default Sigma
  