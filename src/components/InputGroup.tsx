import React from "react"

interface InputGroupProps {
  type?: string
  value: string
  setValue: (data: string) => void
  placeholder: string
  icon: any
  className?: string
}

const InputGroup: React.FC<InputGroupProps> = ({
  type = "text",
  value,
  setValue,
  placeholder,
  icon,
  className,
}) => {
  return (
    <div className={`relative w-full ${className ?? ""}`}>
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="border rounded-xl py-2 pr-2.5 pl-12 text-sm bg-[#23323c] placeholder:text-[#3a4956] border-[#3a4956] transition-all w-full outline-none"
      />
      <div className="absolute flex items-center justify-center left-0 top-0 bottom-0 px-3 my-auto rounded-ss-xl rounded-es-xl bg-[#3a4956]">
        {icon}
      </div>
    </div>
  )
}

export default InputGroup
