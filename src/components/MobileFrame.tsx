import { ReactNode } from 'react'

interface MobileFrameProps {
	children: ReactNode;
}

const MobileFrame = ({ children }: MobileFrameProps) => {
	return (
	<div className="flex min-h-dvh justify-center bg-[#0c0c23]">
		<div className="relative min-h-dvh w-full max-w-md overflow-hidden md:shadow-[0_0_60px_rgba(0,0,0,0.6)]">
		{children}
		</div>
	</div>
	)
}

export default MobileFrame